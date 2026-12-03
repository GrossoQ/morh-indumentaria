// app/api/admin/stock/route.ts
import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { incrementStock, decrementStock } from "@/lib/server/stock";
import { ok, bad, handleError } from "@/lib/server/http";

// PUT /api/admin/stock
// body: { variantId, newStock, reason }
export async function PUT(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return bad("No autorizado", 401);

    const body = await req.json();
    const { variantId, newStock, reason } = body;

    if (!variantId || newStock === undefined) {
      return bad("Faltan datos obligatorios");
    }

    // Traer stock actual
    const variant = await prisma.variant.findUnique({
      where: { id: variantId },
      select: { stock: true },
    });

    if (!variant) return bad("Variante no encontrada", 404);

    const diff = newStock - variant.stock;

    if (diff === 0) return ok({ message: "Sin cambios" });

    if (diff > 0) {
      await incrementStock({
        variantId,
        quantity: diff,
        type: "ADJUSTMENT",
        reason: reason || "Ajuste manual desde admin",
        userId: (session.user as any).id,
      });
    } else {
      await decrementStock({
        variantId,
        quantity: Math.abs(diff),
        type: "ADJUSTMENT",
        reason: reason || "Ajuste manual desde admin",
        userId: (session.user as any).id,
      });
    }

    return ok({ success: true, newStock });
  } catch (err) {
    return handleError(err);
  }
}