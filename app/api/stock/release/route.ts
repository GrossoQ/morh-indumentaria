// app/api/stock/release/route.ts
import { NextRequest } from "next/server";
import { releaseStockSchema } from "@/lib/validators/stock";
import { releaseReservations } from "@/lib/server/stock";
import { ok, handleError } from "@/lib/server/http";

// POST /api/stock/release
// body: { sessionId }
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { sessionId } = releaseStockSchema.parse(body);

    const count = await releaseReservations({
      sessionId,
      reason: "Cancelación de checkout",
    });

    return ok({ released: count });
  } catch (err) {
    return handleError(err);
  }
}