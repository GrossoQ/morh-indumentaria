// app/api/admin/coupons/route.ts
import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ok, bad, handleError } from "@/lib/server/http";
import { z } from "zod";
import { CouponType } from "@prisma/client";

const couponSchema = z.object({
  code: z.string().min(3).toUpperCase(),
  type: z.nativeEnum(CouponType),
  value: z.number().int().positive(),
  minSubtotal: z.number().int().positive().nullable(),
  maxUses: z.number().int().positive().nullable(),
  expiresAt: z.string()
    .nullable()
    .refine((val) => {
      // Si es null, está OK (sin vencimiento)
      if (!val) return true;
      // Si hay fecha, tiene que ser mayor al momento actual
      return new Date(val) > new Date();
    }, { message: "La fecha de vencimiento debe ser en el futuro" }),
});

const WRITE_ROLES = ["ADMIN", "SELLER"];
const READ_ROLES = ["ADMIN", "SELLER", "READONLY"];

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return bad("No autorizado", 401);
    const role = (session.user as { role?: string })?.role;
    if (!role || !WRITE_ROLES.includes(role)) {
      return bad("No tenés permisos para realizar esta acción", 403);
    }

    const body = await req.json();
    const input = couponSchema.parse(body);

    // Verificar que no exista el mismo código
    const existing = await prisma.coupon.findUnique({ where: { code: input.code } });
    if (existing) return bad("Ya existe un cupón con ese código");

    const coupon = await prisma.coupon.create({
      data: {
        code: input.code,
        type: input.type,
        value: input.value,
        minSubtotal: input.minSubtotal,
        maxUses: input.maxUses,
        expiresAt: input.expiresAt ? new Date(input.expiresAt) : null,
        active: true,
      },
    });

    return ok(coupon, { status: 201 });
  } catch (err) {
    return handleError(err);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return bad("No autorizado", 401);
    const role = (session.user as { role?: string })?.role;
    if (!role || !WRITE_ROLES.includes(role)) {
      return bad("No tenés permisos para realizar esta acción", 403);
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) return bad("Falta el ID del cupón");

    await prisma.coupon.delete({ where: { id } });
    return ok({ success: true });
  } catch (err) {
    return handleError(err);
  }
}

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return bad("No autorizado", 401);
    const role = (session.user as { role?: string })?.role;
    if (!role || !READ_ROLES.includes(role)) {
      return bad("No tenés permisos para acceder a este recurso", 403);
    }

    const coupons = await prisma.coupon.findMany({
      orderBy: { createdAt: "desc" },
    });

    return ok(coupons);
  } catch (err) {
    return handleError(err);
  }
}