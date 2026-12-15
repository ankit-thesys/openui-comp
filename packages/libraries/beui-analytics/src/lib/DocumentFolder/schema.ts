import { z } from "zod/v4";
import { heading } from "../../shared/web-fields";
export const DocumentFolderSchema = z.object({
  title: heading,
  description: z.string().describe("What the documents have in common."),
  documents: z
    .array(z.object({ title: z.string().min(1), text: z.string().min(1) }))
    .min(1)
    .max(5)
    .describe("Document titles and readable contents, in display order."),
});
export type DocumentFolderProps = z.infer<typeof DocumentFolderSchema>;
