// app/api/webhooks/mercadopago/route.ts
import { NextRequest, NextResponse } from "next/server";
import { MercadoPagoConfig, Payment } from "mercadopago";
import { prisma } from "@/lib/prisma";
import { sendOrderConfirmation } from "@/lib/server/email";

const client = new MercadoPagoConfig({ 
  accessToken: process.env.MP_ACCESS_TOKEN || "" 
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    
    // Mercado Pago manda el ID del pago en el body o en la URL
    const { searchParams } = new URL(req.url);
    const type = body.type || searchParams.get("type") || searchParams.get("topic");
    const paymentId = body.data?.id || searchParams.get("data.id") || searchParams.get("id");

    if (type !== "payment" || !paymentId) {
      return NextResponse.json({ received: true });
    }

    // 1. Preguntamos a Mercado Pago si el pago es real
    const payment = new Payment(client);
    console.log("Webhook recibido:", { type, paymentId });
    const paymentData = await payment.get({ id: paymentId });

    if (!paymentData || paymentData.status !== "approved") {
      console.log(`Pago ${paymentId} no aprobado, estado: ${paymentData?.status}`);
      return NextResponse.json({ received: true });
    }

    // 2. Extraemos los datos que guardamos en la preferencia
    const metadata = paymentData.metadata;
    if (!metadata) {
      return NextResponse.json({ error: "Sin metadata" }, { status: 400 });
    }

    // 3. Verificamos si ya procesamos este pago (Idempotencia)
    const existingOrder = await prisma.order.findFirst({
      where: { paymentId: paymentId.toString() }
    });
    
    if (existingOrder) {
      return NextResponse.json({ received: true, message: "Ya procesado" });
    }

    // 4. Creamos la orden y descontamos el stock en una transacción
    let orderCreated: any = null;

    await prisma.$transaction(async (tx) => {
      // Recuperamos los items del carrito desde la metadata
      const items = JSON.parse(metadata.items_json || "[]");

      // Creamos la orden
      const newOrder = await tx.order.create({
        data: {
          orderNumber: `AMB-${Date.now()}`,
          guestName: metadata.customer_name,
          guestEmail: metadata.customer_email,
          guestPhone: metadata.customer_phone,
          status: "PAID",
          paymentMethod: "MERCADO_PAGO",
          paymentStatus: "APPROVED",
          paymentId: paymentId.toString(),
          total: paymentData.transaction_amount!,
          subtotal: paymentData.transaction_amount!,
          shippingMethod: metadata.shipping_method || "PICKUP",
          
          items: {
            create: items.map((item: any) => {
              const skuGenerado = item.sku || `${item.title.replace(/\s+/g, '-').toUpperCase()}-${item.jacketSize || item.pantsSize || item.capSize || 'UNICO'}`;
              
              return {
                productName: item.title,
                sku: skuGenerado,
                size: item.jacketSize || item.pantsSize || item.capSize || "Único",
                color: item.color,
                garmentType: "JACKET",
                quantity: item.quantity,
                unitPrice: item.price,
                subtotal: item.price * item.quantity,
              };
            })
          }
        }
      });

      orderCreated = newOrder;
      console.log(`✅ Orden creada: ${newOrder.orderNumber}`);
    });

    // 5. Enviamos el email de confirmación al cliente (fuera de la transacción)
    if (orderCreated) {
      const rawItems = JSON.parse(metadata.items_json || "[]");

      const formattedItems = rawItems.map((item: any) => ({
        productName: item.title || item.productName,
        size: item.jacketSize || item.pantsSize || item.capSize || item.size || "Único",
        color: item.color || "-",
        quantity: Number(item.quantity) || 1,
        unitPrice: Number(item.price ?? item.unitPrice) || 0,
      }));

      await sendOrderConfirmation({
        to: metadata.customer_email,
        orderNumber: orderCreated.orderNumber,
        customerName: metadata.customer_name,
        total: orderCreated.total,
        items: formattedItems,
      });
    }

    return NextResponse.json({ received: true });

  } catch (error) {
    console.error("Error en webhook:", error);
    return NextResponse.json({ error: "Webhook error" }, { status: 500 });
  }
}