import { z } from "zod/v4";
import { heading } from "../../shared/web-fields";
export const NextStepsMenuSchema = z.object({
  title: heading,
  options: z
    .array(z.object({ label: heading, question: z.string().trim().min(1).max(3500) }))
    .min(2)
    .max(10)
    .describe("Short labels paired with actual editable follow-up questions."),
  style: z
    .enum(["menu", "bar", "overflow", "grid", "palette", "chips", "rows"])
    .optional()
    .describe(
      "Use rows for a visible list of long follow-up questions or tour stops. Use menu for a dropdown, including compact menus. Use bar for frequent choices, overflow for a primary choice, or grid for a launcher. Use palette for searchable follow-up prompts or chips to reveal the action inline.",
    ),
});
export type NextStepsMenuProps = z.infer<typeof NextStepsMenuSchema>;
