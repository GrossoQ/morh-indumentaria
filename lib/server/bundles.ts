// lib/server/bundles.ts
import "server-only";
import { BundleType, GarmentType, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export type BundleAvailability = {
  bundleId: string;
  type: BundleType;
  available: number;       // mínimo entre chaqueta, pantalón (y cofia si aplica)
  discountPct: number;
  jacket: { productId: string; minStock: number };
  pants: { productId: string; minStock: number };
  cap: { productId: string; minStock: number } | null;
};

/**
 * Calcula el precio de un conjunto a partir de las variantes elegidas.
 * Regla:
 *   precio = (priceJacket + pricePants [+ priceCap]) * (1 - discountPct/100)
 * Devuelve también el ahorro respecto de comprar por separado.
 */
export function calculateBundlePrice(args: {
  priceJacket: number;
  pricePants: number;
  priceCap?: number | null;
  discountPct: number;
}): { subtotal: number; discount: number; total: number; saving: number } {
  const { priceJacket, pricePants, priceCap, discountPct } = args;

  const subtotal = priceJacket + pricePants + (priceCap ?? 0);
  const discountAmount = Math.round((subtotal * discountPct) / 100);
  const total = subtotal - discountAmount;

  return {
    subtotal,
    discount: discountAmount,
    total,
    saving: discountAmount,
  };
}

/**
 * Devuelve la disponibilidad de un conjunto: mínimo entre las prendas.
 * Si el conjunto es FULL_SET, incluye la cofia.
 * Si alguna prenda no tiene stock, el conjunto está agotado (0).
 *
 * ⚠️ Esto calcula disponibilidad TEÓRICA de las prendas sueltas.
 * Cuando el usuario elige talles específicos, hay que recalcular en base
 * a esas variantes puntuales (ver calculateBundleAvailability con variants).
 */
export async function getBundleAvailabilityByProduct(
  productId: string
): Promise<BundleAvailability[]> {
  // 1. Buscar el producto base y su modelGroup
  const product = await prisma.product.findUnique({
    where: { id: productId },
    select: { modelGroup: true, garmentType: true },
  });
  if (!product) return [];

  // 2. Buscar todos los productos del mismo modelGroup (chaqueta, pantalón, cofia)
  const siblings = await prisma.product.findMany({
    where: { modelGroup: product.modelGroup },
    select: {
      id: true,
      garmentType: true,
      variants: {
        select: { stock: true, reserved: true },
      },
    },
  });

  const byType = new Map<GarmentType, { id: string; minStock: number }>();
  for (const p of siblings) {
    // Mínimo stock disponible entre todas las variantes de ese producto
    let min = Number.POSITIVE_INFINITY;
    for (const v of p.variants) {
      const avail = v.stock - v.reserved;
      if (avail < min) min = avail;
    }
    if (min === Number.POSITIVE_INFINITY) min = 0;
    byType.set(p.garmentType, { id: p.id, minStock: Math.max(min, 0) });
  }

  const jacket = byType.get(GarmentType.JACKET);
  const pants = byType.get(GarmentType.PANTS);
  const cap = byType.get(GarmentType.CAP);
  if (!jacket || !pants) return [];

  // 3. Buscar bundles activos que incluyan esta chaqueta y pantalón
    const bundles = await prisma.bundle.findMany({
    where: {
      active: true,
      OR: [
        { jacketId: productId },
        { pantsId: productId },
        { capId: productId }
      ]
    },
    select: {
      id: true,
      type: true,
      discountPct: true,
      jacketId: true,
      pantsId: true,
      capId: true,
    },
  });

  const result: BundleAvailability[] = [];
  for (const b of bundles) {
    const isFull = b.type === BundleType.FULL_SET;
    if (isFull && !cap) continue; // no hay cofia, no se puede armar FULL_SET

    const stocks = [jacket.minStock, pants.minStock];
    if (isFull && cap) stocks.push(cap.minStock);
    const available = Math.min(...stocks);

    result.push({
      bundleId: b.id,
      type: b.type,
      available,
      discountPct: b.discountPct,
      jacket: { productId: jacket.id, minStock: jacket.minStock },
      pants: { productId: pants.id, minStock: pants.minStock },
      cap: isFull && cap ? { productId: cap.id, minStock: cap.minStock } : null,
    });
  }

  return result;
}

/**
 * Calcula la disponibilidad de un conjunto para variantes puntuales
 * (el usuario eligió talle M de chaqueta, talle L de pantalón, etc.)
 */
export async function calculateBundleAvailability(args: {
  jacketVariantId: string;
  pantsVariantId: string;
  capVariantId?: string | null;
}): Promise<{ available: number; unitPrices: { jacket: number; pants: number; cap?: number } }> {
  const ids = [args.jacketVariantId, args.pantsVariantId];
  if (args.capVariantId) ids.push(args.capVariantId);

  const variants = await prisma.variant.findMany({
    where: { id: { in: ids } },
    select: { id: true, stock: true, reserved: true, price: true },
  });

  const byId = new Map(variants.map((v) => [v.id, v]));

  const jacket = byId.get(args.jacketVariantId);
  const pants = byId.get(args.pantsVariantId);
  const cap = args.capVariantId ? byId.get(args.capVariantId) : undefined;

  if (!jacket || !pants) {
    throw new Error("Variantes del conjunto inválidas");
  }

  const availabilities = [
    jacket.stock - jacket.reserved,
    pants.stock - pants.reserved,
  ];
  if (cap) availabilities.push(cap.stock - cap.reserved);

  return {
    available: Math.max(0, Math.min(...availabilities)),
    unitPrices: {
      jacket: jacket.price,
      pants: pants.price,
      ...(cap ? { cap: cap.price } : {}),
    },
  };
}