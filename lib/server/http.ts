// lib/server/http.ts
import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { StockError } from "./stock";

export function ok<T>(data: T, init?: ResponseInit) {
  return NextResponse.json({ ok: true, data }, init);
}

export function bad(message: string, status = 400, extra?: unknown) {
  return NextResponse.json(
    { ok: false, error: message, ...(extra ? { details: extra } : {}) },
    { status }
  );
}

/**
 * Maneja errores de dominio comunes (Zod, StockError, Prisma).
 * Evita filtrar stack traces al cliente.
 */
export function handleError(err: unknown) {
  console.error("[API error]", err);

  if (err instanceof ZodError) {
    return bad("Datos inválidos", 422, err.flatten());
  }
  if (err instanceof StockError) {
    return bad(err.message, 409);
  }
  if (err instanceof Error) {
    return bad(err.message, 500);
  }
  return bad("Error desconocido", 500);
}