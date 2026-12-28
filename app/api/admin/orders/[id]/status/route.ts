// app/api/admin/orders/[id]/status/route.ts
import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ok, bad, handleError } from "@/lib/server/http";
import { OrderStatus } from "@prisma/client";

const ALLOWED_ROLES = ["ADMIN", "SELLER"];

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return bad("No autorizado", 401);
    const role = (session.user as { role?: string })?.role;
    if (!role || !ALLOWED_ROLES.includes(role)) {
      return bad("No tenés permisos para realizar esta acción", 403);
    }

    const body = await req.json();
    const { status } = body;

    if (!Object.values(OrderStatus).includes(status)) {
      return bad("Estado inválido");
    }

    const updatedOrder = await prisma.order.update({
      where: { id: params.id },
      data: { 
        status,
        ...(status === "DELIVERED" ? { deliveredAt: new Date() } : {}),
        ...(status === "SHIPPED" ? { shippedAt: new Date() } : {}),
        ...(status === "CANCELLED" ? { cancelledAt: new Date() } : {}),
      },
    });

    return ok(updatedOrder);
  } catch (err) {
    return handleError(err);
  }
}