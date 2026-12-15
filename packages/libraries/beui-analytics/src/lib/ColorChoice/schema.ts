import { z } from "zod/v4";
import { heading } from "../../shared/web-fields";
export const ColorChoiceSchema = z.object({
  title: heading,
  initial: z
    .string()
    .regex(/^#[a-f0-9]{6}$/i)
    .describe("Starting six-digit hex from the brief."),
  swatches: z
    .array(z.object({ label: z.string().min(1), hex: z.string().regex(/^#[a-f0-9]{6}$/i) }))
    .describe("Named palette colors. Pass an empty list for free selection."),
});
export type ColorChoiceProps = z.infer<typeof ColorChoiceSchema>;
