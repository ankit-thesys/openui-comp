import { z } from "zod/v4";
import { title } from "../../shared/plot-fields";
export const TaskChecklistSchema = z
  .object({
    title,
    items: z
      .array(z.object({ id: z.string().min(1), label: z.string().min(1), done: z.boolean() }))
      .min(1)
      .describe(
        "Actionable tasks with stable unique IDs, visible labels and initial completion state. Keep IDs on edits.",
      ),
    style: z
      .enum(["list", "swipe"])
      .optional()
      .describe(
        "Use swipe for a mobile packing list or errands with reversible complete and reopen actions. Default list.",
      ),
  })
  .refine(
    (p) => new Set(p.items.map((t) => t.id)).size === p.items.length,
    "Give each task a unique ID.",
  );
export type TaskChecklistProps = z.infer<typeof TaskChecklistSchema>;
