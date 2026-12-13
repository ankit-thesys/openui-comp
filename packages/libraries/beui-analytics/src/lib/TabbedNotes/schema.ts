import { z } from "zod/v4";
import { heading } from "../../shared/web-fields";

export const TabbedNotesSchema = z.object({
  title: heading,
  items: z
    .array(z.object({ label: z.string().min(1), body: z.string().min(1) }))
    .min(1)
    .max(12)
    .describe(
      "Ordered, named panels containing the person’s actual information. Labels support inline emphasis. Use Markdown with line breaks in each body for paragraphs and lists.",
    ),
  style: z
    .enum(["tabs", "reorder", "compact", "rail", "sidebar", "dock"])
    .optional()
    .describe(
      "Use reorder for movable tabs, compact for icon tabs or rail for a navigable sequence. Use sidebar for named chapters and dock for a numbered day-by-day guide.",
    ),
});
export type TabbedNotesProps = z.infer<typeof TabbedNotesSchema>;
