// app/api/stock/cleanup/route.ts
import { NextRequest } from "next/server";
import { releaseExpiredReservations } from "@/lib/server/stock";
import { ok, bad, handleError } from "@/lib/server/http";

export const dynamic = "force-dynamic";

// GET /api/stock/cleanup?secret=XXX
// Pensado para cron. En prod, usar header o bearer token.
export async function GET(req: NextRequest) {
  try {
    const secret = req.nextUrl.searchParams.get("secret");
    if (secret !== process.env.CRON_SECRET) {
      return bad("No autorizado", 401);
    }

    const released = await releaseExpiredReservations();
    return ok({ released });
  } catch (err) {
    return handleError(err);
  }
}