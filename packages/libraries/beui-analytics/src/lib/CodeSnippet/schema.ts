import { z } from "zod/v4";
import { heading } from "../../shared/web-fields";

export const CodeSnippetSchema = z.object({
  title: heading,
  code: z.string().min(1).describe("Exact readable code with original line breaks."),
  language: z
    .enum(["bash", "diff", "json", "text", "tsx", "typescript"])
    .describe("Highlighting language. Use text for other languages."),
});
export type CodeSnippetProps = z.infer<typeof CodeSnippetSchema>;
