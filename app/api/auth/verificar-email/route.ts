// app/api/auth/verificar-email/route.ts
import { NextRequest } from "next/server";
import crypto from "crypto";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { ok, bad, handleError } from "@/lib/server/http";

const verifySchema = z.object({
  token: z.string().min(10, "Token inválido"),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { token } = verifySchema.parse(body);

    const tokenHash = crypto
      .createHash("sha256")
      .update(token)
      .digest("hex");

    const record = await prisma.emailVerificationToken.findUnique({
      where: { tokenHash },
    });

    if (!record || record.usedAt || record.expiresAt < new Date()) {
      return bad("El enlace es inválido o venció.", 400);
    }

    const user = await prisma.user.findUnique({
      where: { email: record.email },
      select: { id: true },
    });

    if (!user) {
      return bad("El enlace es inválido o venció.", 400);
    }

    await prisma.$transaction([
      prisma.user.update({
        where: { id: user.id },
        data: { emailVerified: new Date() },
      }),
      prisma.emailVerificationToken.updateMany({
        where: { email: record.email, usedAt: null },
        data: { usedAt: new Date() },
      }),
    ]);

    return ok({ message: "Email confirmado correctamente." });
  } catch (err) {
    return handleError(err);
  }
}
