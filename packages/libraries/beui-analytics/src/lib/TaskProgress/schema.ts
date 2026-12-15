import { z } from "zod/v4";
import { heading } from "../../shared/web-fields";

export const TaskProgressSchema = z.object({
  title: heading,
  tasks: z
    .array(
      z.object({
        title: z.string().min(1),
        status: z.enum(["pending", "in-progress", "completed", "cancelled"]),
      }),
    )
    .min(1)
    .describe("One named task and its observed status per row."),
});
export type TaskProgressProps = z.infer<typeof TaskProgressSchema>;
