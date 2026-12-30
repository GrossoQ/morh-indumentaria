// app/api/auth/registro/route.ts
import { NextRequest } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { ok, bad, handleError } from "@/lib/server/http";
import { sendEmailVerificationEmail } from "@/lib/server/email";
import { z } from "zod";
import { hash } from "bcryptjs";

const registerSchema = z.object({
  name: z.string().min(2, "El nombre es obligatorio"),
  email: z.string().trim().toLowerCase().email("Email inválido"),
  password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres"),
  phone: z.string().optional(),
});

const TOKEN_TTL_MS = 24 * 60 * 60 * 1000; // 24 horas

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
        emailVerified: null,
      },
      select: {
        id: true,
        name: true,
        email: true,
      },
    });

    const rawToken = crypto.randomBytes(32).toString("hex");
    const tokenHash = crypto
      .createHash("sha256")
      .update(rawToken)
      .digest("hex");

    await prisma.emailVerificationToken.create({
      data: {
        email: user.email,
        tokenHash,
        expiresAt: new Date(Date.now() + TOKEN_TTL_MS),
      },
    });

    const appUrl =
      process.env.NEXT_PUBLIC_APP_URL ||
      process.env.NEXTAUTH_URL ||
      "http://localhost:3000";
    const verifyUrl = `${appUrl.replace(/\/$/, "")}/verificar-email?token=${rawToken}`;

    if (process.env.NODE_ENV === "development") {
      console.log(`[DEV] Enlace de verificación para ${user.email}: ${verifyUrl}`);
    }

    await sendEmailVerificationEmail({
      to: user.email,
      verifyUrl,
      customerName: user.name,
    });

    return ok(
      {
        ...user,
        message: "Te enviamos un email para confirmar tu cuenta.",
      },
      { status: 201 }
    );
  } catch (err) {
    return handleError(err);
  }
}