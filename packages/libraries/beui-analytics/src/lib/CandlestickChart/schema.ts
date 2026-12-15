import { z } from "zod/v4";
import { label, title } from "../../shared/plot-fields";
export const CandlestickChartSchema = z
  .object({
    title,
    candles: z
      .array(
        z.object({
          label,
          open: z.number(),
          high: z.number(),
          low: z.number(),
          close: z.number(),
          volume: z.number().nonnegative(),
        }),
      )
      .min(1)
      .describe(
        "Chronological observations with supplied opening, highest, lowest, closing prices and traded volume.",
      ),
  })
  .refine(
    (p) =>
      p.candles.every(
        (c) => c.low <= Math.min(c.open, c.close) && c.high >= Math.max(c.open, c.close),
      ),
    "Low and high must enclose the open and close.",
  );
export type CandlestickChartProps = z.infer<typeof CandlestickChartSchema>;
