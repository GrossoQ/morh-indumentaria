// app/api/admin/coupons/[id]/route.ts
import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ok, bad, handleError } from "@/lib/server/http";
import { z } from "zod";
import { CouponType } from "@prisma/client";

const patchSchema = z.object({
  active: z.boolean().optional(),
  code: z.string().min(3).toUpperCase().optional(),
  type: z.nativeEnum(CouponType).optional(),
  value: z.number().int().positive().optional(),
  minSubtotal: z.number().int().positive().nullable().optional(),
  maxUses: z.number().int().positive().nullable().optional(),
  expiresAt: z
    .string()
    .nullable()
    .optional()
    .refine((val) => !val || new Date(val) > new Date(), {
      message: "La fecha de vencimiento debe ser en el futuro",
    }),
});

const WRITE_ROLES = ["ADMIN", "SELLER"];

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return bad("No autorizado", 401);
    const role = (session.user as { role?: string })?.role;
    if (!role || !WRITE_ROLES.includes(role)) {
      return bad("No tenés permisos para realizar esta acción", 403);
    }

    const body = await req.json();
    const input = patchSchema.parse(body);

    if (input.code) {
      const existing = await prisma.coupon.findUnique({
        where: { code: input.code },
      });
      if (existing && existing.id !== params.id) {
        return bad("Ya existe un cupón con ese código");
      }
    }

    const updated = await prisma.coupon.update({
      where: { id: params.id },
      data: {
        ...(input.active !== undefined && { active: input.active }),
        ...(input.code && { code: input.code }),
        ...(input.type && { type: input.type }),
        ...(input.value !== undefined && { value: input.value }),
        ...(input.minSubtotal !== undefined && {
          minSubtotal: input.minSubtotal,
        }),
        ...(input.maxUses !== undefined && { maxUses: input.maxUses }),
        ...(input.expiresAt !== undefined && {
          expiresAt: input.expiresAt ? new Date(input.expiresAt) : null,
        }),
      },
    });

    return ok(updated);
  } catch (err) {
    return handleError(err);
  }
}