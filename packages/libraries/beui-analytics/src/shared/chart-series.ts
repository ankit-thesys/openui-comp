import { z } from "zod/v4";
export const seriesSchema = z
  .object({
    title: z.string().describe("Short heading that identifies what is measured."),
    categories: z.array(z.string()).describe("One axis label per observation, in display order."),
    series: z
      .array(
        z.object({
          name: z.string().describe("Legend label."),
          values: z
            .array(z.number().nullable())
            .describe("One measurement for each axis label. Preserve gaps as null."),
        }),
      )
      .describe("Named data series sharing the category axis and unit."),
    unit: z.string().describe("Unit shared by the data, for example visitors or degrees Celsius."),
  })
  .refine(
    (p) => p.series.every((row) => row.values.length === p.categories.length),
    "Each series needs one sample per category.",
  );
export const shareSchema = z
  .object({
    title: z.string().describe("Short heading that identifies what is measured."),
    items: z
      .array(z.object({ label: z.string(), value: z.number().nonnegative() }))
      .describe("Named parts measured in the same unit."),
  })
  .refine(
    (p) =>
      new Set(p.items.map((x) => x.label)).size === p.items.length &&
      Number.isFinite(p.items.reduce((sum, x) => sum + x.value, 0)),
    "Use unique part labels and a finite total.",
  );
