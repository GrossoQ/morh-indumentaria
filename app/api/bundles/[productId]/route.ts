// app/api/bundles/[productId]/route.ts
import { NextRequest } from "next/server";
import { getBundleAvailabilityByProduct } from "@/lib/server/bundles";
import { ok, handleError, bad } from "@/lib/server/http";

// GET /api/bundles/[productId]
export async function GET(
  _req: NextRequest,
  { params }: { params: { productId: string } }
) {
  try {
    if (!params?.productId) return bad("Falta productId", 400);
    const bundles = await getBundleAvailabilityByProduct(params.productId);
    return ok(bundles);
  } catch (err) {
    return handleError(err);
  }
}