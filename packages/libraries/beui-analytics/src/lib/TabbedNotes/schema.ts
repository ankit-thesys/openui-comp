import { z } from "zod/v4";
import { heading } from "../../shared/web-fields";

export const TabbedNotesSchema = z.object({
  title: heading,
  items: z
    .array(z.object({ label: z.string().min(1), body: z.string().min(1) }))
    .min(1)
    .max(12)
    .describe("Ordered, named panels containing the person’s actual information."),
});
export type TabbedNotesProps = z.infer<typeof TabbedNotesSchema>;
