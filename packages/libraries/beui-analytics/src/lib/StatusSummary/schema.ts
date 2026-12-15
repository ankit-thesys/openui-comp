import { z } from "zod/v4";
import { heading } from "../../shared/web-fields";

export const StatusSummarySchema = z.object({
  title: heading,
  items: z
    .array(
      z.object({
        label: heading,
        status: z.enum(["neutral", "info", "success", "warning", "danger", "loading"]),
        detail: z.string().optional(),
      }),
    )
    .min(1)
    .max(50)
    .describe("Each label and its factual status, with optional supporting text."),
  style: z
    .enum(["list", "ticker"])
    .optional()
    .describe(
      "Use ticker for a compact scrolling strip of several short statuses. Readers can switch to the full list for details.",
    ),
});
export type StatusSummaryProps = z.infer<typeof StatusSummarySchema>;
