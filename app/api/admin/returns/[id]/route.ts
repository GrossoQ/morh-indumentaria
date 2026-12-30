// app/api/admin/returns/[id]/route.ts
import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { ReturnReason, ReturnStatus, StockMovementType } from "@prisma/client";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ok, bad, handleError } from "@/lib/server/http";

const WRITE_ROLES = ["ADMIN", "SELLER"];

const updateReturnSchema = z.object({
  status: z.nativeEnum(ReturnStatus).optional(),
  reason: z.nativeEnum(ReturnReason).optional(),
  itemSummary: z.string().trim().min(2).max(200).optional(),
  trackingCode: z.string().trim().max(100).nullable().optional(),
  adminNotes: z.string().trim().max(1000).nullable().optional(),
});

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return bad("No autorizado", 401);
    const role = (session.user as { role?: string })?.role;
    if (!role || !WRITE_ROLES.includes(role)) {
      return bad("No tenés permisos para realizar esta acción", 403);
    }

    const existing = await prisma.returnRequest.findUnique({
      where: { id: params.id },
    });
    if (!existing) return bad("Solicitud no encontrada", 404);

    const body = await req.json();
    const input = updateReturnSchema.parse(body);
    const now = new Date();

    const data: Record<string, unknown> = {
      ...(input.status ? { status: input.status } : {}),
      ...(input.reason ? { reason: input.reason } : {}),
      ...(input.itemSummary ? { itemSummary: input.itemSummary } : {}),
      ...(input.trackingCode !== undefined
        ? { trackingCode: input.trackingCode || null }
        : {}),
      ...(input.adminNotes !== undefined
        ? { adminNotes: input.adminNotes || null }
        : {}),
    };

    if (input.trackingCode && !existing.labelSentAt) {
      data.labelSentAt = now;
    }
    if (input.status === "IN_TRANSIT") {
      if (!existing.labelSentAt) data.labelSentAt = now;
      if (!existing.inTransitAt) data.inTransitAt = now;
    }
    if (input.status === "RECEIVED") {
      if (!existing.labelSentAt) data.labelSentAt = now;
      if (!existing.inTransitAt) data.inTransitAt = now;
      if (!existing.receivedAt) data.receivedAt = now;
    }
    if (input.status === "RESOLVED") {
      if (!existing.labelSentAt) data.labelSentAt = now;
      if (!existing.inTransitAt) data.inTransitAt = now;
      if (!existing.receivedAt) data.receivedAt = now;
      if (!existing.resolvedAt) data.resolvedAt = now;
    }

    // ============================================================
    // RESTOCK: al pasar a RECEIVED, sumar stock una sola vez
    // ============================================================
    const shouldRestock =
      input.status === "RECEIVED" && !existing.restocked;

    if (shouldRestock) {
      const userId = (session.user as { id?: string })?.id;

      const updated = await prisma.$transaction(async (tx) => {
        // 1. Buscar items del pedido con variantId
        const orderItems = await tx.orderItem.findMany({
          where: { orderId: existing.orderId },
          select: {
            variantId: true,
            quantity: true,
            productName: true,
            sku: true,
          },
        });

        // 2. Agrupar por variantId (puede haber varios items con el mismo variantId)
        const qtyByVariant = new Map<string, number>();
        let skipped = 0;
        for (const item of orderItems) {
          if (!item.variantId) {
            skipped += 1;
            continue;
          }
          qtyByVariant.set(
            item.variantId,
            (qtyByVariant.get(item.variantId) ?? 0) + item.quantity
          );
        }

        // 3. Para cada variante, sumar stock + crear StockMovement
        for (const [variantId, quantity] of qtyByVariant.entries()) {
          const variant = await tx.variant.findUnique({
            where: { id: variantId },
            select: { id: true, stock: true, sku: true },
          });
          if (!variant) {
            skipped += 1;
            continue;
          }

          const updatedVariant = await tx.variant.update({
            where: { id: variantId },
            data: { stock: { increment: quantity } },
            select: { stock: true },
          });

          await tx.stockMovement.create({
            data: {
              variantId,
              quantity,
              type: StockMovementType.RETURN,
              reason: `Devolución ${existing.code}`,
              note: `Pedido ${existing.orderNumber}`,
              userId: userId || null,
              stockAfter: updatedVariant.stock,
            },
          });
        }

        if (skipped > 0) {
          console.warn(
            `[returns] ${skipped} item(s) del pedido ${existing.orderNumber} sin variantId — no se repuso stock para esos.`
          );
        }

        // 4. Marcar restocked + actualizar estado
        return tx.returnRequest.update({
          where: { id: params.id },
          data: {
            ...data,
            restocked: true,
          },
        });
      });

      return ok(updated);
    }

    // ============================================================
    // Sin restock (cambios de estado que no son RECEIVED, o ya restocked)
    // ============================================================
    const updated = await prisma.returnRequest.update({
      where: { id: params.id },
      data,
    });

    return ok(updated);
  } catch (err) {
    return handleError(err);
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return bad("No autorizado", 401);
    const role = (session.user as { role?: string })?.role;
    if (!role || !WRITE_ROLES.includes(role)) {
      return bad("No tenés permisos para realizar esta acción", 403);
    }

    await prisma.returnRequest.delete({ where: { id: params.id } });
    return ok({ success: true });
  } catch (err) {
    return handleError(err);
  }
}