// app/api/admin/returns/route.ts
import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { ReturnReason, ReturnStatus } from "@prisma/client";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ok, bad, handleError } from "@/lib/server/http";

const READ_ROLES = ["ADMIN", "SELLER", "READONLY"];
const WRITE_ROLES = ["ADMIN", "SELLER"];

const createReturnSchema = z.object({
  orderId: z.string().min(1, "Seleccioná un pedido"),
  itemSummary: z.string().trim().min(2, "Indicá la prenda o detalle del cambio"),
  reason: z.nativeEnum(ReturnReason).default("WRONG_SIZE"),
  trackingCode: z.string().trim().max(100).optional(),
  notes: z.string().trim().max(500).optional(),
});

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return bad("No autorizado", 401);
    const role = (session.user as { role?: string })?.role;
    if (!role || !READ_ROLES.includes(role)) {
      return bad("No tenés permisos para acceder a este recurso", 403);
    }

    const { searchParams } = new URL(req.url);
    const statusParam = searchParams.get("status");

    const returns = await prisma.returnRequest.findMany({
      where:
        statusParam && Object.values(ReturnStatus).includes(statusParam as ReturnStatus)
          ? { status: statusParam as ReturnStatus }
          : undefined,
      orderBy: { createdAt: "desc" },
    });

    return ok(returns);
  } catch (err) {
    return handleError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return bad("No autorizado", 401);
    const role = (session.user as { role?: string })?.role;
    if (!role || !WRITE_ROLES.includes(role)) {
      return bad("No tenés permisos para realizar esta acción", 403);
    }

    const body = await req.json();
    const input = createReturnSchema.parse(body);

    const order = await prisma.order.findUnique({
      where: { id: input.orderId },
      include: { user: { select: { name: true, email: true } } },
    });
    if (!order) return bad("Pedido no encontrado", 404);

    const count = await prisma.returnRequest.count();
    const code = `DEV-${1001 + count}`;
    const snap = order.shippingSnapshot as { city?: string; province?: string } | null;
    const customerLocation =
      [snap?.city, snap?.province].filter(Boolean).join(", ") || null;

    const created = await prisma.returnRequest.create({
      data: {
        code,
        orderId: order.id,
        orderNumber: order.orderNumber,
        customerName: order.guestName || order.user?.name || "Cliente",
        customerEmail: order.guestEmail || order.user?.email || "",
        customerLocation,
        itemSummary: input.itemSummary,
        reason: input.reason,
        status: input.trackingCode ? "IN_TRANSIT" : "REQUESTED",
        carrier: "Correo Argentino",
        trackingCode: input.trackingCode || null,
        notes: input.notes || null,
        labelSentAt: input.trackingCode ? new Date() : null,
        inTransitAt: input.trackingCode ? new Date() : null,
      },
    });

    return ok(created, { status: 201 });
  } catch (err) {
    return handleError(err);
  }
}
