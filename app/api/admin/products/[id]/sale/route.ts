// app/api/admin/products/[id]/sale/route.ts
import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ok, bad, handleError } from "@/lib/server/http";

const ALLOWED_ROLES = ["ADMIN", "SELLER"];

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return bad("No autorizado", 401);
    const role = (session.user as { role?: string })?.role;
    if (!role || !ALLOWED_ROLES.includes(role)) {
      return bad("No tenés permisos para realizar esta acción", 403);
    }

    const body = await req.json();
    const { salePct } = body;

    if (salePct !== null && (typeof salePct !== "number" || salePct < 0 || salePct > 100)) {
      return bad("El porcentaje debe ser un número entre 0 y 100");
    }

    const updated = await prisma.product.update({
      where: { id: params.id },
      data: { salePct: salePct },
    });

    return ok(updated);
  } catch (err) {
    return handleError(err);
  }
}