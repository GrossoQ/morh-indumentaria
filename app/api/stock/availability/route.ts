// app/api/stock/availability/route.ts
import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { ok, handleError } from "@/lib/server/http";

export const dynamic = "force-dynamic";

// GET /api/stock/availability?variantIds=a,b,c
export async function GET(req: NextRequest) {
  try {
    const ids = (req.nextUrl.searchParams.get("variantIds") ?? "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    if (ids.length === 0) return ok([]);

    const variants = await prisma.variant.findMany({
      where: { id: { in: ids } },
      select: {
        id: true,
        stock: true,
        reserved: true,
        minStock: true,
      },
    });

    return ok(
      variants.map((v) => ({
        variantId: v.id,
        available: v.stock - v.reserved,
        stock: v.stock,
        reserved: v.reserved,
        lowStock: v.stock - v.reserved <= v.minStock,
      }))
    );
  } catch (err) {
    return handleError(err);
  }
}