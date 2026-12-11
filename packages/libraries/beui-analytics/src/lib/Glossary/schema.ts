import { z } from "zod/v4";
import { heading } from "../../shared/web-fields";
export const GlossarySchema = z.object({
  title: heading,
  terms: z
    .array(
      z.object({
        term: z.string().min(1),
        definition: z.string().min(1),
        hint: z.string().optional(),
      }),
    )
    .min(1)
    .describe("Actual terms with their definitions and optional short context hints."),
});
export type GlossaryProps = z.infer<typeof GlossarySchema>;
