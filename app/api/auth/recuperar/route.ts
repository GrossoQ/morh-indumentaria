// app/api/auth/recuperar/route.ts
import { NextRequest } from "next/server";
import crypto from "crypto";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { ok, handleError } from "@/lib/server/http";
import { sendPasswordResetEmail } from "@/lib/server/email";

const forgotSchema = z.object({
  email: z.string().trim().toLowerCase().email("Email inválido"),
});

const TOKEN_TTL_MS = 60 * 60 * 1000; // 1 hora

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email } = forgotSchema.parse(body);

    const genericMessage =
      "Si el email está registrado, te enviamos un enlace para restablecer tu contraseña.";

    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true, email: true, name: true },
    });

    if (!user) {
      return ok({ message: genericMessage });
    }

    // Invalidar tokens anteriores sin usar para este email
    await prisma.passwordResetToken.updateMany({
      where: { email: user.email, usedAt: null },
      data: { usedAt: new Date() },
    });

    const rawToken = crypto.randomBytes(32).toString("hex");
    const tokenHash = crypto
      .createHash("sha256")
      .update(rawToken)
      .digest("hex");

    await prisma.passwordResetToken.create({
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
    const resetUrl = `${appUrl.replace(/\/$/, "")}/restablecer-contrasena?token=${rawToken}`;

    if (process.env.NODE_ENV === "development") {
      console.log(`[DEV] Enlace de recuperación para ${user.email}: ${resetUrl}`);
    }

    await sendPasswordResetEmail({
      to: user.email,
      resetUrl,
      customerName: user.name,
    });

    return ok({ message: genericMessage });
  } catch (err) {
    return handleError(err);
  }
}
