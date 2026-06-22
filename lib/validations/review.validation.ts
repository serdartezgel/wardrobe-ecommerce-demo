import { z } from "zod";

export const reviewIdSchema = z.object({
  id: z.string().cuid(),
});

export const submitReviewSchema = z.object({
  productId: z.string().cuid(),
  rating: z.coerce.number().int().min(1).max(5),
  body: z.string().trim().min(10).max(2000),
});

export type ReviewIdInput = z.infer<typeof reviewIdSchema>;
export type SubmitReviewInput = z.infer<typeof submitReviewSchema>;
