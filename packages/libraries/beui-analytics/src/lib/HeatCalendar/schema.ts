import { z } from "zod/v4";
import { day, label, title } from "../../shared/plot-fields";
export const HeatCalendarSchema = z
  .object({
    title,
    unit: label.describe("Counted events, for example check-ins."),
    days: z
      .array(day)
      .min(1)
      .max(371)
      .describe(
        "UTC dates and event counts. Use for event logs where omitted days mean zero events.",
      ),
  })
  .refine((p) => {
    const dates = p.days.map((d) => Date.parse(d.date));
    return (
      new Set(dates).size === dates.length &&
      Math.max(...dates) - Math.min(...dates) <= 370 * 86400000
    );
  }, "Use unique daily counts spanning at most 53 weeks.");
export type HeatCalendarProps = z.infer<typeof HeatCalendarSchema>;
