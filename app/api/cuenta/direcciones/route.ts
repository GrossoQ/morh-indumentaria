// app/api/cuenta/direcciones/route.ts
import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ok, bad, handleError } from "@/lib/server/http";
import { z } from "zod";

const addressSchema = z.object({
  label: z.string().optional(),
  fullName: z.string().min(2),
  phone: z.string().min(6),
  street: z.string().min(2),
  number: z.string().min(1),
  apartment: z.string().optional(),
  city: z.string().min(2),
  province: z.string().min(2),
  postalCode: z.string().min(4),
});

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return bad("No autorizado", 401);

    const user = await prisma.user.findUnique({
      where: { email: session.user?.email || "" },
    });
    if (!user) return bad("Usuario no encontrado", 404);

    const addresses = await prisma.address.findMany({
      where: { userId: user.id },
      orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
    });

    return ok(addresses);
  } catch (err) {
    return handleError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return bad("No autorizado", 401);

    const user = await prisma.user.findUnique({
      where: { email: session.user?.email || "" },
    });
    if (!user) return bad("Usuario no encontrado", 404);

    const body = await req.json();
    const input = addressSchema.parse(body);

    const address = await prisma.address.create({
      data: {
        userId: user.id,
        label: input.label || null,
        fullName: input.fullName,
        phone: input.phone,
        street: input.street,
        number: input.number,
        apartment: input.apartment || null,
        city: input.city,
        province: input.province,
        postalCode: input.postalCode,
      },
    });

    return ok(address, { status: 201 });
  } catch (err) {
    return handleError(err);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return bad("No autorizado", 401);

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return bad("Falta el ID");

    await prisma.address.delete({ where: { id } });

    return ok({ success: true });
  } catch (err) {
    return handleError(err);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return bad("No autorizado", 401);

    const body = await req.json();
    const { id, ...data } = body;
    if (!id) return bad("Falta el ID");

    const input = addressSchema.parse(data);

    const address = await prisma.address.update({
      where: { id },
      data: {
        label: input.label || null,
        fullName: input.fullName,
        phone: input.phone,
        street: input.street,
        number: input.number,
        apartment: input.apartment || null,
        city: input.city,
        province: input.province,
        postalCode: input.postalCode,
      },
    });

    return ok(address);
  } catch (err) {
    return handleError(err);
  }
}