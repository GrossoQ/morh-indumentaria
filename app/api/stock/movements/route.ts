// app/api/stock/movements/route.ts
import { NextRequest } from "next/server";
import { updateVariantStockSchema } from "@/lib/validators/stock";
import { decrementStock, incrementStock } from "@/lib/server/stock";
import { ok, handleError } from "@/lib/server/http";

// POST /api/stock/movements
// body: { variantId, quantity, type, reason?, note? }
// quantity siempre positivo; el signo lo decide el type.
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const input = updateVariantStockSchema.parse(body);

    // TODO Fase 7: obtener userId del admin logueado con NextAuth
    const userId = undefined;

    // Mapear tipo a dirección del stock
    const positiveTypes = ["IN", "RETURN"] as const;
    const negativeTypes = ["OUT", "WASTE"] as const;
    const isPositive = positiveTypes.includes(input.type as any);
    const isNegative = negativeTypes.includes(input.type as any);

    if (input.type === "ADJUSTMENT") {
      // Ajuste: quantity puede ser positivo o negativo según lo que mande el admin
      if (input.quantity >= 0) {
        await incrementStock({
          variantId: input.variantId,
          quantity: Math.abs(input.quantity),
          type: "ADJUSTMENT",
          reason: input.reason,
          note: input.note,
          userId,
        });
      } else {
        await decrementStock({
          variantId: input.variantId,
          quantity: Math.abs(input.quantity),
          type: "ADJUSTMENT",
          reason: input.reason,
          note: input.note,
          userId,
        });
      }
    } else if (isPositive) {
      await incrementStock({
        variantId: input.variantId,
        quantity: Math.abs(input.quantity),
        type: input.type as any,
        reason: input.reason,
        note: input.note,
        userId,
      });
    } else if (isNegative) {
      await decrementStock({
        variantId: input.variantId,
        quantity: Math.abs(input.quantity),
        type: input.type as any,
        reason: input.reason,
        note: input.note,
        userId,
      });
    } else {
      return ok({ warning: "Tipo no manejado" });
    }

    return ok({ success: true }, { status: 201 });
  } catch (err) {
    return handleError(err);
  }
}