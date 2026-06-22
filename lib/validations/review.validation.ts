import { z } from "zod";

export const reviewIdSchema = z.object({
  id: z.string().cuid(),
});

export type ReviewIdInput = z.infer<typeof reviewIdSchema>;
