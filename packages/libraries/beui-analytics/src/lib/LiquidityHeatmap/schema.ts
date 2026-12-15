import { z } from "zod/v4";
import { label, level, positive, title } from "../../shared/plot-fields";
export const LiquidityHeatmapSchema = z.object({
  title,
  unit: label.describe("Unit of resting size."),
  snapshots: z
    .array(z.object({ label, levels: z.array(level), price: positive.optional() }))
    .min(1)
    .describe(
      "Chronological snapshots of resting order sizes by price. The optional price is the observed market price.",
    ),
});
export type LiquidityHeatmapProps = z.infer<typeof LiquidityHeatmapSchema>;
