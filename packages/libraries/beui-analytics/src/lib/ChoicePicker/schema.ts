import { z } from "zod/v4";
import { heading } from "../../shared/web-fields";

export const ChoicePickerSchema = z.object({
  title: heading,
  options: z
    .array(z.string().trim().min(1))
    .min(1)
    .max(60)
    .describe("Unique option labels in the order supplied."),
  style: z
    .enum(["list", "menu", "wheel", "arc", "search", "multiple"])
    .describe(
      "Use list for visible choices, menu for a small menu, search for many options, multiple for a set, or wheel and arc for ordered values.",
    ),
});
export type ChoicePickerProps = z.infer<typeof ChoicePickerSchema>;
