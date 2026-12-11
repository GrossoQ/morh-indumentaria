// app/api/admin/orders/[id]/status/route.ts
import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ok, bad, handleError } from "@/lib/server/http";
import { OrderStatus } from "@prisma/client";

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return bad("No autorizado", 401);

    const body = await req.json();
    const { status } = body;

    if (!Object.values(OrderStatus).includes(status)) {
      return bad("Estado inválido");
    }

    const updatedOrder = await prisma.order.update({
      where: { id: params.id },
      data: { 
        status,
        // Si es entregado, registramos la fecha
        ...(status === "DELIVERED" ? { deliveredAt: new Date() } : {}),
        // Si es enviado, registramos la fecha
        ...(status === "SHIPPED" ? { shippedAt: new Date() } : {}),
        // Si es cancelado, registramos la fecha
        ...(status === "CANCELLED" ? { cancelledAt: new Date() } : {}),
      },
    });

    return ok(updatedOrder);
  } catch (err) {
    return handleError(err);
  }
}