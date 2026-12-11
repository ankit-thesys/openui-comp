"use client";
import { definePlot } from "../../shared/define-plot";
import { Sparkline as Plot } from "../../vendor/components/charts/sparkline";
import { SparklineSchema } from "./schema";

export const Sparkline = definePlot(
  "Sparkline",
  SparklineSchema,
  "Inspect a compact numeric trend across ordered samples.",
  (p) => <Plot interactive label={p.title} data={p.values} labels={p.labels} />,
);
export * from "./schema";
