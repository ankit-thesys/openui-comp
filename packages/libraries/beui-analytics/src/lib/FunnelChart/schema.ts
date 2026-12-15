import { z } from "zod/v4";

export const FunnelChartSchema = z.object({
  title: z.string().describe("Short heading that identifies what is measured."),
  stages: z
    .array(z.object({ label: z.string(), value: z.number().nonnegative() }))
    .describe("Stage names and actual counts, starting with entry into the funnel."),
  unit: z.string().describe("Unit shared by the data, for example visitors or degrees Celsius."),
});
export type FunnelChartProps = z.infer<typeof FunnelChartSchema>;
