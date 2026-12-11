import { z } from "zod/v4";
import { heading } from "../../shared/web-fields";
export const DetailsPanelSchema = z.object({
  title: heading,
  text: z.string().min(1).describe("Actual details to open."),
  style: z
    .enum(["drawer", "sheet", "dialog", "center", "popover"])
    .describe("Preferred disclosure surface."),
});
export type DetailsPanelProps = z.infer<typeof DetailsPanelSchema>;
