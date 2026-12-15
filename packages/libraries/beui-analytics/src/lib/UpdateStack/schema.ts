import { z } from "zod/v4";
import { heading } from "../../shared/web-fields";
export const UpdateStackSchema = z.object({
  title: heading,
  updates: z
    .array(
      z.object({
        title: z.string().min(1),
        detail: z.string().min(1),
        time: z.string().optional(),
      }),
    )
    .min(1)
    .max(20)
    .describe("Supplied updates with optional time labels."),
  style: z
    .enum(["stack", "inbox"])
    .optional()
    .describe(
      "Use inbox to triage supplied alerts locally, mark them read, dismiss or restore. Use stack for passive chronological reading.",
    ),
});
export type UpdateStackProps = z.infer<typeof UpdateStackSchema>;
