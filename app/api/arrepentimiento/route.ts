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
      include: { user: true }, // <-- AGREGAR ESTO
    });

    if (!order) {
      return bad("No encontramos un pedido con ese número", 404);
    }

    // Verificar que el email coincida
    const orderEmail = order.guestEmail || order.user?.email;
    if (orderEmail !== input.email) {
    return bad("El email no coincide con el del pedido", 400);
    }

    // Verificar que esté dentro del plazo de 10 días
    const daysSinceOrder = Math.floor(
      (Date.now() - order.createdAt.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (daysSinceOrder > 10) {
      return bad("El plazo de 10 días para arrepentirte ya venció", 400);
    }

    // Marcar el pedido como cancelado (o en un estado que indique arrepentimiento)
    await prisma.order.update({
      where: { id: order.id },
      data: {
        status: "CANCELLED",
        cancelledAt: new Date(),
        notes: `${order.notes || ""}\n[ARRREPENTIMIENTO] ${input.reason || "Sin motivo"}`.trim(),
      },
    });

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