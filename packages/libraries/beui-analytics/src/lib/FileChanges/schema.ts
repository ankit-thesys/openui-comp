import { z } from "zod/v4";
import { heading } from "../../shared/web-fields";
export const FileChangesSchema = z.object({
  title: heading,
  lines: z
    .array(
      z.object({
        type: z.enum(["added", "removed", "context"]),
        content: z.string(),
        oldLine: z.number().int().positive().optional(),
        newLine: z.number().int().positive().optional(),
      }),
    )
    .min(1)
    .max(250)
    .describe(
      "Original diff order. Content excludes the diff marker; line numbers are one-based when known.",
    ),
});
export type FileChangesProps = z.infer<typeof FileChangesSchema>;
