// lib/validators/bundle.ts
import { z } from "zod";

export const calculateBundleSchema = z.object({
  jacketVariantId: z.string().cuid(),
  pantsVariantId: z.string().cuid(),
  capVariantId: z.string().cuid().nullable().optional(),
  bundleType: z.enum(["JACKET_PANTS", "FULL_SET"]),
});