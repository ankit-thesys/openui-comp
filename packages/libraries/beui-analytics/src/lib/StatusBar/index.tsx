"use client";
import { definePlot } from "../../shared/define-plot";
import { StatusBar as Plot } from "../../vendor/components/charts/status-bar";
import { StatusBarSchema } from "./schema";

export const StatusBar = definePlot(
  "StatusBar",
  StatusBarSchema,
  "Inspect service health over a sequence of periods.",
  (p) => <Plot label={p.title} data={p.periods.map((s, i) => ({ ...s, id: String(i) }))} />,
);
export * from "./schema";
