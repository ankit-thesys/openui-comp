import { z } from "zod/v4";
import { title } from "../../shared/plot-fields";
export const ReturnsCalendarSchema = z
  .object({
    title,
    years: z
      .array(z.object({ year: z.number().int(), months: z.array(z.number().min(-100)).length(12) }))
      .min(1)
      .describe(
        "A complete January to December row per year in percentage points. Use 2 for +2%. Ask for missing months.",
      ),
  })
  .refine(
    (p) => new Set(p.years.map((y) => y.year)).size === p.years.length,
    "Use one row per year.",
  );
export type ReturnsCalendarProps = z.infer<typeof ReturnsCalendarSchema>;
