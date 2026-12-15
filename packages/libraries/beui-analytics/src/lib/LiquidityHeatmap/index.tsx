"use client";
import { markdownText } from "../../components/InlineMarkdownRenderer/markdownText";
import { definePlot } from "../../shared/define-plot";
import { LiquidityHeatmap as Plot } from "../../vendor/components/charts/liquidity-heatmap";
import { LiquidityHeatmapSchema } from "./schema";

export const LiquidityHeatmap = definePlot(
  "LiquidityHeatmap",
  LiquidityHeatmapSchema,
  "Compare resting order sizes across time and price levels.",
  (p) => (
    <Plot
      label={markdownText(p.title)}
      unit={markdownText(p.unit)}
      snapshots={p.snapshots.map((s, i) => ({ ...s, label: markdownText(s.label), id: String(i) }))}
    />
  ),
);
export * from "./schema";
