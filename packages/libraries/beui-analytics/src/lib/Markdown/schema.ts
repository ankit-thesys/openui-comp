import { z } from "zod/v4";

export const MarkdownSchema = z.object({
  text: z
    .string()
    .min(1)
    .describe(
      "Markdown prose. Use real paragraph breaks, short headings, lists, links, quotes, fenced code or a small pipe table. Preserve supplied wording. No HTML.",
    ),
});
export type MarkdownProps = z.infer<typeof MarkdownSchema>;
