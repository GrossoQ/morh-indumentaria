// app/api/bundles/calculate/route.ts
import { NextRequest } from "next/server";
import { calculateBundleSchema } from "@/lib/validators/bundle";
import { calculateBundleAvailability, calculateBundlePrice } from "@/lib/server/bundles";
import { prisma } from "@/lib/prisma";
import { ok, bad, handleError } from "@/lib/server/http";
import { BundleType } from "@prisma/client";

// POST /api/bundles/calculate
// body: { jacketVariantId, pantsVariantId, capVariantId, bundleType }
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const input = calculateBundleSchema.parse(body);

    if (input.bundleType === "FULL_SET" && !input.capVariantId) {
      return bad("Para conjunto completo se requiere capVariantId");
    }

    // 1. Buscar el Bundle configurado (descuento)
    const jacketVariant = await prisma.variant.findUnique({
      where: { id: input.jacketVariantId },
      select: { product: { select: { modelGroup: true } } },
    });
    if (!jacketVariant) return bad("Variante de chaqueta no encontrada");

    const bundle = await prisma.bundle.findFirst({
      where: {
        type: input.bundleType as BundleType,
        active: true,
        jacket: { modelGroup: jacketVariant.product.modelGroup },
      },
      select: { discountPct: true },
    });
    if (!bundle) return bad("Conjunto no disponible", 404);

    // 2. Calcular precio y disponibilidad
    const availability = await calculateBundleAvailability({
      jacketVariantId: input.jacketVariantId,
      pantsVariantId: input.pantsVariantId,
      capVariantId: input.capVariantId ?? undefined,
    });

    const pricing = calculateBundlePrice({
      priceJacket: availability.unitPrices.jacket,
      pricePants: availability.unitPrices.pants,
      priceCap: availability.unitPrices.cap ?? null,
      discountPct: bundle.discountPct,
    });

    return ok({
      available: availability.available,
      discountPct: bundle.discountPct,
      pricing,
      unitPrices: availability.unitPrices,
    });
  } catch (err) {
    return handleError(err);
  }
}