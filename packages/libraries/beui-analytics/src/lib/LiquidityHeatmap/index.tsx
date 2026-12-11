"use client";
import { definePlot } from "../../shared/define-plot";
import { LiquidityHeatmap as Plot } from "../../vendor/components/charts/liquidity-heatmap";
import { LiquidityHeatmapSchema } from "./schema";

export const LiquidityHeatmap = definePlot(
  "LiquidityHeatmap",
  LiquidityHeatmapSchema,
  "Compare resting order sizes across time and price levels.",
  (p) => (
    <Plot
      label={p.title}
      unit={p.unit}
      snapshots={p.snapshots.map((s, i) => ({ ...s, id: String(i) }))}
    />
  ),
);
export * from "./schema";
