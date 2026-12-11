"use client";
import { definePlot } from "../../shared/define-plot";
import { BumpChart as Plot } from "../../vendor/components/charts/bump-chart";
import { BumpChartSchema } from "./schema";

export const BumpChart = definePlot(
  "BumpChart",
  BumpChartSchema,
  "Track rank changes across periods.",
  (p) => (
    <Plot
      label={p.title}
      periods={p.periods}
      series={p.series.map((s) => ({ ...s, id: s.name }))}
    />
  ),
);
export * from "./schema";
