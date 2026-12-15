import { z } from "zod/v4";
import { label, title } from "../../shared/plot-fields";
export const StatusBarSchema = z.object({
  title,
  periods: z
    .array(
      z.object({
        label,
        status: z.enum(["operational", "degraded", "outage", "maintenance", "unknown"]),
        description: z.string().optional(),
      }),
    )
    .min(1)
    .describe("Status observations in time order with optional incident details."),
});
export type StatusBarProps = z.infer<typeof StatusBarSchema>;
