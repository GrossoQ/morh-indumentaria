// app/api/auth/restablecer/route.ts
import { NextRequest } from "next/server";
import crypto from "crypto";
import { hash } from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { ok, bad, handleError } from "@/lib/server/http";

const resetSchema = z.object({
  token: z.string().min(10, "Token inválido"),
  password: z.string().min(6, "La contraseña debe tener al menos 6 caracteres"),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { token, password } = resetSchema.parse(body);

    const tokenHash = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    const record = await prisma.passwordResetToken.findUnique({
      where: { tokenHash },
    });

    if (!record || record.usedAt || record.expiresAt < new Date()) {
      return bad(
        "El enlace es inválido o venció. Solicitá uno nuevo.",
        400
      );
    }

    const user = await prisma.user.findUnique({
      where: { email: record.email },
      select: { id: true },
    });

    if (!user) {
      return bad("El enlace es inválido o venció. Solicitá uno nuevo.", 400);
    }

    const passwordHash = await hash(password, 10);

    await prisma.$transaction([
      prisma.user.update({
        where: { id: user.id },
        data: { passwordHash },
      }),
      prisma.passwordResetToken.updateMany({
        where: { email: record.email, usedAt: null },
        data: { usedAt: new Date() },
      }),
    ]);

    return ok({ message: "Contraseña actualizada correctamente." });
  } catch (err) {
    return handleError(err);
  }
}
