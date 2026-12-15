import { z } from "zod/v4";

export const CompositionChartSchema = z.object({
  title: z.string().describe("Short heading that identifies what is measured."),
  periods: z.array(z.string()).describe("Time labels, oldest to newest."),
  series: z
    .array(z.object({ name: z.string(), values: z.array(z.number().nonnegative().nullable()) }))
    .describe("Named groups with one measured count per period. Null marks a missing observation."),
  unit: z.string().describe("Unit shared by the data, for example visitors or degrees Celsius."),
});
export type CompositionChartProps = z.infer<typeof CompositionChartSchema>;
