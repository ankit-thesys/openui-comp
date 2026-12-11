import { z } from "zod/v4";
const metricFormat = z.enum(["number", "percent"]);
export const MetricSchema = z.object({
  title: z.string().describe("Short heading that identifies what is measured."),
  value: z
    .number()
    .nullable()
    .describe("Measured value. Use null for missing data and 0.25 for 25 percent."),
  format: metricFormat.describe("Use number for counts and percent for fractions."),
  comparison: z.string().optional().describe("Optional comparison with its baseline period."),
  trend: z
    .array(z.number())
    .optional()
    .describe("Optional measurements oldest to newest for the sparkline."),
});
export type MetricProps = z.infer<typeof MetricSchema>;
