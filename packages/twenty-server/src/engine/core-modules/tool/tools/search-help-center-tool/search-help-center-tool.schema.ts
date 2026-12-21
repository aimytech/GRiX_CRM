import { z } from 'zod';

export const SearchHelpCenterInputZodSchema = z.strictObject({
  query: z
    .string()
    .describe('The search query to find relevant help articles about GRIX CRM'),
});

export type SearchHelpCenterInput = z.infer<
  typeof SearchHelpCenterInputZodSchema
>;
