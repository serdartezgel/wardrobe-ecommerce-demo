import { z } from "zod";

export const toggleWishlistSchema = z.object({
  productId: z.string().cuid(),
});

export type ToggleWishlistInput = z.infer<typeof toggleWishlistSchema>;
