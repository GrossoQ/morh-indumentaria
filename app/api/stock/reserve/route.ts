// app/api/stock/reserve/route.ts
import { NextRequest } from "next/server";
import { reserveStockSchema } from "@/lib/validators/stock";
import { reserveStock } from "@/lib/server/stock";
import { ok, handleError } from "@/lib/server/http";

// POST /api/stock/reserve
// body: { sessionId, items: [{variantId, quantity}] }
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const input = reserveStockSchema.parse(body);

    const result = await reserveStock({
      sessionId: input.sessionId,
      items: input.items,
    });

    return ok(result, { status: 201 });
  } catch (err) {
    return handleError(err);
  }
}