// app/api/cuenta/perfil/route.ts
import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ok, bad, handleError } from "@/lib/server/http";
import { z } from "zod";

const profileSchema = z.object({
  name: z.string().min(2).optional(),
  phone: z.string().optional(),
});

export async function PATCH(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) return bad("No autorizado", 401);

    const user = await prisma.user.findUnique({
      where: { email: session.user?.email || "" },
    });
    if (!user) return bad("Usuario no encontrado", 404);

    const body = await req.json();
    const input = profileSchema.parse(body);

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        name: input.name || user.name,
        phone: input.phone || user.phone,
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
      },
    });

    return ok(updated);
  } catch (err) {
    return handleError(err);
  }
}