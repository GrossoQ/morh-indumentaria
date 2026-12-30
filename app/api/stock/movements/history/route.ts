// app/api/stock/movements/history/route.ts
import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { ok, handleError } from "@/lib/server/http";

export const dynamic = "force-dynamic";

// GET /api/stock/movements/history?variantId=xxx&limit=50
// GET /api/stock/movements/history?productId=xxx&limit=50
export async function GET(req: NextRequest) {
  try {
    const variantId = req.nextUrl.searchParams.get("variantId");
    const productId = req.nextUrl.searchParams.get("productId");
    const limit = Math.min(
      Number(req.nextUrl.searchParams.get("limit") ?? 50),
      200
    );

    if (!variantId && !productId) {
      return ok([]);
    }

    const movements = await prisma.stockMovement.findMany({
      where: {
        ...(variantId ? { variantId } : {}),
        ...(productId
          ? { variant: { productId } }
          : {}),
      },
      include: {
        variant: {
          select: { sku: true, size: true, color: true },
        },
        user: { select: { name: true, email: true } },
      },
      orderBy: { createdAt: "desc" },
      take: limit,
    });

    return ok(movements);
  } catch (err) {
    return handleError(err);
  }
}