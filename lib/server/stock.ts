// lib/server/stock.ts
import "server-only";
import { Prisma, StockMovementType } from "@prisma/client";
import { prisma } from "@/lib/prisma";

/**
 * Reserva temporal de stock (15 min por defecto).
 * Se llama al iniciar el checkout. Incrementa `reserved` en Variant.
 * Si falla la reserva (stock insuficiente), lanza error y no toca nada.
 */
export async function reserveStock(args: {
  sessionId: string;
  items: Array<{ variantId: string; quantity: number }>;
  ttlMinutes?: number;
}): Promise<{ reservationIds: string[]; expiresAt: Date }> {
  const { sessionId, items, ttlMinutes = 15 } = args;

  if (items.length === 0) {
    throw new Error("No hay ítems para reservar");
  }

  const expiresAt = new Date(Date.now() + ttlMinutes * 60 * 1000);

  return await prisma.$transaction(async (tx) => {
    const reservationIds: string[] = [];

    for (const item of items) {
      // Bloqueo pesimista: SELECT ... FOR UPDATE
      // Evita que dos checkouts simultáneos lean el mismo stock y reserven de más.
      const rows = await tx.$queryRaw<Array<{ id: string; stock: number; reserved: number }>>`
        SELECT id, stock, reserved
        FROM "Variant"
        WHERE id = ${item.variantId}
        FOR UPDATE
      `;

      const variant = rows[0];
      if (!variant) {
        throw new Error(`Variante no encontrada: ${item.variantId}`);
      }

      const available = variant.stock - variant.reserved;
      if (available < item.quantity) {
        throw new StockError(
          `Sin stock suficiente para la variante ${item.variantId}. Disponible: ${available}, pedido: ${item.quantity}`
        );
      }

      // Incrementar reserved
      await tx.variant.update({
        where: { id: item.variantId },
        data: { reserved: { increment: item.quantity } },
      });

      // Crear el registro de reserva
      const reservation = await tx.stockReservation.create({
        data: {
          variantId: item.variantId,
          quantity: item.quantity,
          sessionId,
          expiresAt,
        },
      });
      reservationIds.push(reservation.id);

      // Ledger (no mueve stock físico, solo marca la reserva)
      await tx.stockMovement.create({
        data: {
          variantId: item.variantId,
          type: StockMovementType.RESERVATION,
          quantity: item.quantity,
          reason: `Reserva checkout ${sessionId}`,
          stockAfter: variant.stock, // no cambió stock físico
        },
      });
    }

    return { reservationIds, expiresAt };
  });
}

/**
 * Libera reservas (por cancelación de checkout o expiración).
 * Vuelve `reserved` a su valor anterior.
 */
export async function releaseReservations(args: {
  sessionId?: string;
  reservationIds?: string[];
  reason?: string;
}): Promise<number> {
  const { sessionId, reservationIds, reason = "Liberación de reserva" } = args;

  if (!sessionId && (!reservationIds || reservationIds.length === 0)) {
    throw new Error("Debés pasar sessionId o reservationIds");
  }

  return await prisma.$transaction(async (tx) => {
    const where: Prisma.StockReservationWhereInput = {
      releasedAt: null,
      ...(sessionId ? { sessionId } : {}),
      ...(reservationIds ? { id: { in: reservationIds } } : {}),
    };

    const reservations = await tx.stockReservation.findMany({ where });

    let released = 0;
    for (const r of reservations) {
      // Traer variante con lock
      const rows = await tx.$queryRaw<Array<{ stock: number }>>`
        SELECT stock FROM "Variant" WHERE id = ${r.variantId} FOR UPDATE
      `;
      const stock = rows[0]?.stock ?? 0;

      await tx.variant.update({
        where: { id: r.variantId },
        data: { reserved: { decrement: r.quantity } },
      });

      await tx.stockReservation.update({
        where: { id: r.id },
        data: { releasedAt: new Date() },
      });

      await tx.stockMovement.create({
        data: {
          variantId: r.variantId,
          type: StockMovementType.RELEASE,
          quantity: r.quantity,
          reason,
          stockAfter: stock,
        },
      });

      released++;
    }
    return released;
  });
}

/**
 * Convierte reservas en venta definitiva (descuenta stock físico).
 * Se llama desde el webhook de MercadoPago cuando el pago es APPROVED.
 */
export async function commitReservationAsSale(args: {
  sessionId: string;
  orderId: string;
  userId?: string;
}): Promise<number> {
  const { sessionId, orderId, userId } = args;

  return await prisma.$transaction(async (tx) => {
    const reservations = await tx.stockReservation.findMany({
      where: { sessionId, releasedAt: null },
    });

    if (reservations.length === 0) {
      // Puede pasar si el cron ya las liberó. En ese caso el pedido debe
      // re-validar stock o marcar error. Por simplicidad, lanzamos.
      throw new Error(
        `No hay reservas activas para la sesión ${sessionId}. Probablemente expiraron.`
      );
    }

    for (const r of reservations) {
      const rows = await tx.$queryRaw<Array<{ stock: number; reserved: number }>>`
        SELECT stock, reserved FROM "Variant" WHERE id = ${r.variantId} FOR UPDATE
      `;
      const v = rows[0];
      if (!v) throw new Error(`Variante no encontrada: ${r.variantId}`);

      const newStock = v.stock - r.quantity;
      if (newStock < 0) {
        throw new Error(
          `Stock insuficiente al confirmar venta para variante ${r.variantId}`
        );
      }

      await tx.variant.update({
        where: { id: r.variantId },
        data: {
          stock: newStock,
          reserved: { decrement: r.quantity },
        },
      });

      await tx.stockReservation.update({
        where: { id: r.id },
        data: { releasedAt: new Date(), orderId },
      });

      await tx.stockMovement.create({
        data: {
          variantId: r.variantId,
          type: StockMovementType.SALE,
          quantity: -r.quantity,
          reason: `Venta pedido ${orderId}`,
          orderId,
          userId: userId ?? null,
          stockAfter: newStock,
        },
      });
    }

    return reservations.length;
  });
}

/**
 * Descuenta stock manualmente (por ejemplo, para un pedido creado a mano desde admin
 * que no pasó por checkout).
 */
export async function decrementStock(args: {
  variantId: string;
  quantity: number;
  type: StockMovementType;
  reason?: string;
  note?: string;
  orderId?: string;
  userId?: string;
}): Promise<number> {
  const { variantId, quantity, type, reason, note, orderId, userId } = args;

  if (quantity <= 0) throw new Error("Quantity debe ser > 0");

  return await prisma.$transaction(async (tx) => {
    const rows = await tx.$queryRaw<Array<{ stock: number }>>`
      SELECT stock FROM "Variant" WHERE id = ${variantId} FOR UPDATE
    `;
    const v = rows[0];
    if (!v) throw new Error(`Variante no encontrada: ${variantId}`);

    const newStock = v.stock - quantity;
    if (newStock < 0) throw new Error("Stock insuficiente");

    await tx.variant.update({
      where: { id: variantId },
      data: { stock: newStock },
    });

    await tx.stockMovement.create({
      data: {
        variantId,
        type,
        quantity: -quantity,
        reason: reason ?? null,
        note: note ?? null,
        orderId: orderId ?? null,
        userId: userId ?? null,
        stockAfter: newStock,
      },
    });

    return newStock;
  });
}

/**
 * Repone stock (devolución, cancelación de pedido, ingreso de mercadería).
 */
export async function incrementStock(args: {
  variantId: string;
  quantity: number;
  type: StockMovementType;
  reason?: string;
  note?: string;
  orderId?: string;
  userId?: string;
}): Promise<number> {
  const { variantId, quantity, type, reason, note, orderId, userId } = args;

  if (quantity <= 0) throw new Error("Quantity debe ser > 0");

  return await prisma.$transaction(async (tx) => {
    const rows = await tx.$queryRaw<Array<{ stock: number }>>`
      SELECT stock FROM "Variant" WHERE id = ${variantId} FOR UPDATE
    `;
    const v = rows[0];
    if (!v) throw new Error(`Variante no encontrada: ${variantId}`);

    const newStock = v.stock + quantity;

    await tx.variant.update({
      where: { id: variantId },
      data: { stock: newStock },
    });

    await tx.stockMovement.create({
      data: {
        variantId,
        type,
        quantity,
        reason: reason ?? null,
        note: note ?? null,
        orderId: orderId ?? null,
        userId: userId ?? null,
        stockAfter: newStock,
      },
    });

    return newStock;
  });
}

/**
 * Libera reservas expiradas. Pensada para correr desde un cron o al inicio
 * de un endpoint de mantenimiento.
 */
export async function releaseExpiredReservations(): Promise<number> {
  return await prisma.$transaction(async (tx) => {
    const expired = await tx.stockReservation.findMany({
      where: {
        releasedAt: null,
        expiresAt: { lt: new Date() },
      },
    });

    let released = 0;
    for (const r of expired) {
      const rows = await tx.$queryRaw<Array<{ stock: number }>>`
        SELECT stock FROM "Variant" WHERE id = ${r.variantId} FOR UPDATE
      `;
      const stock = rows[0]?.stock ?? 0;

      await tx.variant.update({
        where: { id: r.variantId },
        data: { reserved: { decrement: r.quantity } },
      });

      await tx.stockReservation.update({
        where: { id: r.id },
        data: { releasedAt: new Date() },
      });

      await tx.stockMovement.create({
        data: {
          variantId: r.variantId,
          type: StockMovementType.RELEASE,
          quantity: r.quantity,
          reason: "Expiración automática",
          stockAfter: stock,
        },
      });
      released++;
    }
    return released;
  });
}

/**
 * Error de stock con código para mapear a HTTP 409 en la API.
 */
export class StockError extends Error {
  code = "STOCK_INSUFFICIENT";
  constructor(message: string) {
    super(message);
    this.name = "StockError";
  }
}