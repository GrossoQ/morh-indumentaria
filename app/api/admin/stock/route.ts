// app/api/admin/stock/route.ts
import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { incrementStock, decrementStock } from "@/lib/server/stock";
import { ok, bad, handleError } from "@/lib/server/http";

const bodySchema = z.object({
  variantId: z.string().min(1),
  newStock: z.number().int().min(0).max(100_000),
  reason: z.string().trim().max(200).optional(),
});

// Roles que pueden modificar stock (READONLY queda afuera)
const ALLOWED_ROLES = ["ADMIN", "SELLER"];

// PUT /api/admin/stock
// body: { variantId, newStock, reason }
export async function PUT(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return bad("No autorizado", 401);

    const user = session.user as { id: string; role?: string };
    if (!user.role || !ALLOWED_ROLES.includes(user.role)) {
      return bad("No tenés permisos para modificar el stock", 403);
    }

    const parsed = bodySchema.safeParse(await req.json());
    if (!parsed.success) {
      return bad("Datos inválidos: el stock debe ser un número entero mayor o igual a 0");
    }
    const { variantId, newStock } = parsed.data;
    const reason = parsed.data.reason || "Ajuste manual desde admin";

    const variant = await prisma.variant.findUnique({
      where: { id: variantId },
      select: { stock: true, reserved: true },
    });
    if (!variant) return bad("Variante no encontrada", 404);

    // No se puede bajar por debajo de lo reservado en checkouts abiertos
    if (newStock < variant.reserved) {
      return bad(
        `Hay ${variant.reserved} unidades reservadas en compras en curso. El stock no puede ser menor.`
      );
    }

    const diff = newStock - variant.stock;
    if (diff === 0) return ok({ message: "Sin cambios" });

    const args = {
      variantId,
      quantity: Math.abs(diff),
      type: "ADJUSTMENT" as const,
      reason,
      userId: user.id,
    };

    if (diff > 0) await incrementStock(args);
    else await decrementStock(args);

    return ok({ success: true, newStock });
  } catch (err) {
    return handleError(err);
  }
}