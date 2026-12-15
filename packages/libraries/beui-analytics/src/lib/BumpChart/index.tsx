"use client";
import { markdownText } from "../../components/InlineMarkdownRenderer/markdownText";
import { definePlot } from "../../shared/define-plot";
import { BumpChart as Plot } from "../../vendor/components/charts/bump-chart";
import { BumpChartSchema } from "./schema";

export const BumpChart = definePlot(
  "BumpChart",
  BumpChartSchema,
  "Track rank changes across periods.",
  (p) => (
    <Plot
      label={markdownText(p.title)}
      periods={p.periods.map(markdownText)}
      series={p.series.map((s) => ({ ...s, id: s.name, name: markdownText(s.name) }))}
    />
  ),
);
export * from "./schema";
