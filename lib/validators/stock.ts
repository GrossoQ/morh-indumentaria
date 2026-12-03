// lib/validators/stock.ts
import { z } from "zod";

export const reserveStockSchema = z.object({
  sessionId: z.string().min(8, "sessionId inválido"),
  items: z
    .array(
      z.object({
        variantId: z.string().cuid("variantId inválido"),
        quantity: z.number().int().positive().max(50),
      })
    )
    .min(1, "Debe haber al menos un ítem"),
});

export type ReserveStockInput = z.infer<typeof reserveStockSchema>;

export const releaseStockSchema = z.object({
  sessionId: z.string().min(8),
});

export const updateVariantStockSchema = z.object({
  variantId: z.string().cuid(),
  quantity: z.number().int(), // puede ser positivo o negativo
  type: z.enum([
    "IN",
    "OUT",
    "ADJUSTMENT",
    "WASTE",
    "RETURN",
  ]),
  reason: z.string().min(3).max(200).optional(),
  note: z.string().max(500).optional(),
});