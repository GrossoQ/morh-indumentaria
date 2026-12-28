// app/api/webhooks/mercadopago/route.ts
import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { MercadoPagoConfig, Payment } from "mercadopago";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { sendOrderConfirmation } from "@/lib/server/email";

const client = new MercadoPagoConfig({
  accessToken: process.env.MP_ACCESS_TOKEN || "",
});

/** Valida el header x-signature según la documentación de Mercado Pago. */
function isValidSignature(req: NextRequest, dataId: string): boolean {
  const secret = process.env.MP_WEBHOOK_SECRET;
  if (!secret) return process.env.NODE_ENV !== "production"; // solo permitido en desarrollo

  const signature = req.headers.get("x-signature");
  const requestId = req.headers.get("x-request-id");
  if (!signature || !requestId) return false;

  const parts = Object.fromEntries(
    signature.split(",").map((p) => p.trim().split("=") as [string, string])
  );
  if (!parts.ts || !parts.v1) return false;

  const manifest = `id:${dataId.toLowerCase()};request-id:${requestId};ts:${parts.ts};`;
  const expected = crypto.createHmac("sha256", secret).update(manifest).digest("hex");

  const a = Buffer.from(expected);
  const b = Buffer.from(parts.v1);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function newOrderNumber() {
  const rand = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `MORH-${Date.now().toString(36).toUpperCase()}-${rand}`;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const { searchParams } = new URL(req.url);

    const type = body.type || searchParams.get("type") || searchParams.get("topic");
    const paymentId = String(
      searchParams.get("data.id") || body.data?.id || searchParams.get("id") || ""
    );

    if (type !== "payment" || !paymentId) {
      return NextResponse.json({ received: true });
    }

    if (!isValidSignature(req, paymentId)) {
      return NextResponse.json({ error: "Firma inválida" }, { status: 401 });
    }

    // 1. Mercado Pago es la fuente de verdad: nunca confiamos en el body
    const paymentData = await new Payment(client).get({ id: paymentId });

    if (!paymentData || paymentData.status !== "approved") {
      console.log(`Pago ${paymentId} no aprobado: ${paymentData?.status}`);
      // TODO: manejar refunded / charged_back (devolver stock y marcar la orden)
      return NextResponse.json({ received: true });
    }

    const metadata = paymentData.metadata;
    if (!metadata) {
      // 200 para que Mercado Pago no reintente algo que nunca va a funcionar
      console.error(`Pago ${paymentId} aprobado pero sin metadata`);
      return NextResponse.json({ received: true });
    }

    // 2. Idempotencia rápida (la garantía real es el @unique en paymentId)
    const existing = await prisma.order.findFirst({ where: { paymentId } });
    if (existing) {
      return NextResponse.json({ received: true, message: "Ya procesado" });
    }

    const items: any[] = JSON.parse(metadata.items_json || "[]");

    // 3. Una línea por prenda: los conjuntos se separan en chaqueta, pantalón y cofia
    const lines: { variantId: string; quantity: number }[] = [];
    for (const item of items) {
      const quantity = Math.max(1, Number(item.quantity) || 1);
      for (const variantId of [item.jacketVariantId, item.pantsVariantId, item.capVariantId]) {
        if (variantId) lines.push({ variantId, quantity });
      }
    }

    let order: { orderNumber: string; total: number } | null = null;
    const stockIssues: string[] = [];

    try {
      order = await prisma.$transaction(async (tx) => {
        const variants = await tx.variant.findMany({
          where: { id: { in: lines.map((l) => l.variantId) } },
          include: { product: { select: { name: true, garmentType: true } } },
        });
        const byId = new Map(variants.map((v) => [v.id, v]));

        const orderItems: Prisma.OrderItemCreateWithoutOrderInput[] = [];

        for (const line of lines) {
          const v = byId.get(line.variantId);
          if (!v) {
            stockIssues.push(`Variante inexistente: ${line.variantId}`);
            continue;
          }

          // Descuento atómico: solo si alcanza el stock
          const { count } = await tx.variant.updateMany({
            where: { id: v.id, stock: { gte: line.quantity } },
            data: { stock: { decrement: line.quantity } },
          });

          if (count === 0) {
            // El pago ya está aprobado: se registra la orden igual y se avisa
            stockIssues.push(`Sin stock suficiente: ${v.sku} (x${line.quantity})`);
          } else {
            // Obtenemos el stock real después del descuento
            const updatedVariant = await tx.variant.findUnique({
              where: { id: v.id },
              select: { stock: true },
            });

            await tx.stockMovement.create({
              data: {
                variantId: v.id,
                quantity: line.quantity,
                type: "SALE",
                reason: `Venta MP ${paymentId}`,
                stockAfter: updatedVariant?.stock ?? 0,
              },
            });
          }

          orderItems.push({
            productName: v.product.name,
            sku: v.sku,
            size: v.size,
            color: v.color,
            garmentType: v.product.garmentType,
            quantity: line.quantity,
            unitPrice: v.price,
            subtotal: v.price * line.quantity,
          });
        }

        // TODO: si /api/checkout reserva stock, acá también hay que
        // decrementar `reserved` y cerrar la reserva.

        const created = await tx.order.create({
          data: {
            orderNumber: newOrderNumber(),
            userId: metadata.user_id || null,
            guestName: metadata.customer_name,
            guestEmail: metadata.customer_email,
            guestPhone: metadata.customer_phone,
            status: "PAID",
            paymentMethod: "MERCADO_PAGO",
            paymentStatus: "APPROVED",
            paymentId,
            // Lo que realmente cobró Mercado Pago es la referencia del total
            total: paymentData.transaction_amount!,
            subtotal: paymentData.transaction_amount!,
            shippingMethod: metadata.shipping_method || "PICKUP",
            items: { create: orderItems },
          },
        });

        return { orderNumber: created.orderNumber, total: created.total };
      });
    } catch (e) {
      // Otro webhook ganó la carrera: paymentId @unique
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") {
        return NextResponse.json({ received: true, message: "Ya procesado" });
      }
      throw e;
    }

    if (stockIssues.length) {
      console.error(`⚠️ Orden ${order.orderNumber} con problemas de stock:`, stockIssues);
      // TODO: avisar al admin (email / WhatsApp) para devolver o reponer
    }

    // 4. Email aparte: si falla, no hace reintentar el webhook
    try {
      await sendOrderConfirmation({
        to: metadata.customer_email,
        orderNumber: order.orderNumber,
        customerName: metadata.customer_name,
        total: order.total,
        items: items.map((item) => ({
          productName: item.title || item.productName,
          size:
            [
              item.jacketSize && `Chaq. ${item.jacketSize}`,
              item.pantsSize && `Pant. ${item.pantsSize}`,
              item.capSize && `Cofia ${item.capSize}`,
            ]
              .filter(Boolean)
              .join(" · ") || item.size || "Único",
          color: item.color || "-",
          quantity: Number(item.quantity) || 1,
          unitPrice: Number(item.price ?? item.unitPrice) || 0,
        })),
      });
    } catch (e) {
      console.error(`No se pudo enviar el email de ${order.orderNumber}:`, e);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Error en webhook:", error);
    return NextResponse.json({ error: "Webhook error" }, { status: 500 });
  }
}