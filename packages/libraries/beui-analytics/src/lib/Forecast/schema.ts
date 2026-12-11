import { z } from "zod/v4";

export const ForecastSchema = z.object({
  place: z.string().describe("Resolved city name."),
  days: z
    .array(
      z.object({
        date: z.iso.date().describe("ISO local forecast date."),
        low: z.number().nullable().describe("Daily minimum in Celsius, null if missing."),
        high: z.number().nullable().describe("Daily maximum in Celsius, null if missing."),
      }),
    )
    .describe("Days in chronological order."),
});
export type ForecastProps = z.infer<typeof ForecastSchema>;
