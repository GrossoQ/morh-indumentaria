// app/api/auth/registro/route.ts
import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { ok, bad, handleError } from "@/lib/server/http";
import { z } from "zod";
import { hash } from "bcryptjs";

const registerSchema = z.object({
  name: z.string().min(2, "El nombre es obligatorio"),
  email: z.string().email("Email inválido"),
  password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres"),
  phone: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const input = registerSchema.parse(body);

    // Verificar si ya existe
    const existing = await prisma.user.findUnique({
      where: { email: input.email },
    });

    if (existing) {
      return bad("Ya existe una cuenta con ese email", 409);
    }

    const passwordHash = await hash(input.password, 10);

    const user = await prisma.user.create({
      data: {
        name: input.name,
        email: input.email,
        passwordHash,
        phone: input.phone,
        role: "CUSTOMER",
      },
      select: {
        id: true,
        name: true,
        email: true,
      },
    });

    return ok(user, { status: 201 });
  } catch (err) {
    return handleError(err);
  }
}