// app/api/arrepentimiento/route.ts
import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { ok, bad, handleError } from "@/lib/server/http";
import { z } from "zod";
import { sendArrepentimientoEmail } from "@/lib/server/email";

const arrepentimientoSchema = z.object({
  orderNumber: z.string().min(3),
  email: z.string().email(),
  reason: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const input = arrepentimientoSchema.parse(body);

    // Buscar el pedido
    const order = await prisma.order.findUnique({
      where: { orderNumber: input.orderNumber },
      include: { user: true, items: { take: 1 } },
    });

    if (!order) {
      return bad("No encontramos un pedido con ese número", 404);
    }

    // Verificar que el email coincida
    const orderEmail = order.guestEmail || order.user?.email;
    if (orderEmail?.toLowerCase() !== input.email.toLowerCase()) {
      return bad("El email no coincide con el del pedido", 400);
    }

    // Verificar que esté dentro del plazo de 10 días
    const daysSinceOrder = Math.floor(
      (Date.now() - order.createdAt.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (daysSinceOrder > 10) {
      return bad("El plazo de 10 días para arrepentirte ya venció", 400);
    }

    const totalReturns = await prisma.returnRequest.count();
    const code = `DEV-${1001 + totalReturns}`;
    const snap = order.shippingSnapshot as { city?: string; province?: string } | null;
    const customerLocation = [snap?.city, snap?.province].filter(Boolean).join(", ") || null;
    const firstItem = order.items[0];
    const itemSummary = firstItem
      ? `${firstItem.productName} · Talle ${firstItem.size}`
      : `Pedido ${order.orderNumber}`;

    await prisma.$transaction([
      prisma.order.update({
        where: { id: order.id },
        data: {
          status: "CANCELLED",
          cancelledAt: new Date(),
          notes: `${order.notes || ""}\n[ARREPENTIMIENTO] ${input.reason || "Sin motivo"}`.trim(),
        },
      }),
      prisma.returnRequest.create({
        data: {
          code,
          orderId: order.id,
          orderNumber: order.orderNumber,
          customerName: order.guestName || order.user?.name || "Cliente",
          customerEmail: input.email.toLowerCase(),
          customerLocation,
          itemSummary,
          reason: "REGRET",
          status: "REQUESTED",
          notes: input.reason || null,
        },
      }),
    ]);

    // Enviar email de notificación
    await sendArrepentimientoEmail({
      to: input.email,
      orderNumber: order.orderNumber,
      customerName: order.guestName || "Cliente",
    });

    return ok({ message: "Solicitud procesada" });
  } catch (err) {
    return handleError(err);
  }
}