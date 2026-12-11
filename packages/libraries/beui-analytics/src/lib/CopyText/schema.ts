import { z } from "zod/v4";
import { heading } from "../../shared/web-fields";
export const CopyTextSchema = z.object({
  title: heading,
  text: z
    .string()
    .min(1)
    .describe("Verbatim clipboard contents. Preserve whitespace and punctuation."),
});
export type CopyTextProps = z.infer<typeof CopyTextSchema>;
