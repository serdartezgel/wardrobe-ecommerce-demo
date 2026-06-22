import { z } from "zod";

export const customerIdSchema = z.object({
  id: z.string().cuid(),
});

export type CustomerIdInput = z.infer<typeof customerIdSchema>;
