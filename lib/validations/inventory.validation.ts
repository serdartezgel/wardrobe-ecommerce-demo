import { z } from "zod";

export const adjustStockSchema = z.object({
  variantId: z.string().cuid("Variant is required."),
  stock: z.coerce
    .number()
    .int("Stock must be a whole number.")
    .min(0, "Stock cannot be negative.")
    .max(999_999, "Stock is too high."),
});

export type AdjustStockInput = z.infer<typeof adjustStockSchema>;
