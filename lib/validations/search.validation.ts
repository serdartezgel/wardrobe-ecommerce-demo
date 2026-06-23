import { z } from "zod";

export const globalSearchSuggestionsSchema = z.object({
  query: z.string().trim().max(120),
});

export type GlobalSearchSuggestionsInput = z.infer<
  typeof globalSearchSuggestionsSchema
>;
