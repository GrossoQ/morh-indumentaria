// app/api/orders/confirm/route.ts
import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { ok, handleError } from "@/lib/server/http";

export async function POST(req: NextRequest) {
  try {
    // ACÁ IRÍA LA LÓGICA REAL:
    // 1. Recibir el sessionId o paymentId
    // 2. Buscar el carrito guardado con ese sessionId
    // 3. Crear la Order y los OrderItems
    // 4. Descontar el stock definitivo

    // Por ahora, como prueba, devolvemos OK
    return ok({ message: "Pedido confirmado (simulación)" });
  } catch (err) {
    return handleError(err);
  }
}