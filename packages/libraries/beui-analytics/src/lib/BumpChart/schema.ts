import { z } from "zod/v4";
import { label, title } from "../../shared/plot-fields";
export const BumpChartSchema = z
  .object({
    title,
    periods: z.array(label).min(1).describe("Period labels in chronological order."),
    series: z
      .array(z.object({ name: label, ranks: z.array(z.number().int().positive().nullable()) }))
      .min(1)
      .describe(
        "One rank per period for each named competitor. First place is 1, missing is null.",
      ),
  })
  .refine(
    (p) =>
      p.series.every((s) => s.ranks.length === p.periods.length) &&
      new Set(p.series.map((s) => s.name)).size === p.series.length,
    "Supply unique competitors with one rank per period.",
  );
export type BumpChartProps = z.infer<typeof BumpChartSchema>;
