"use client";
import { markdownText } from "../../components/InlineMarkdownRenderer/markdownText";
import { definePlot } from "../../shared/define-plot";
import { StatusBar as Plot } from "../../vendor/components/charts/status-bar";
import { StatusBarSchema } from "./schema";

export const StatusBar = definePlot(
  "StatusBar",
  StatusBarSchema,
  "Inspect service health over a sequence of periods.",
  (p) => (
    <Plot
      label={markdownText(p.title)}
      data={p.periods.map((s, i) => ({
        ...s,
        label: markdownText(s.label),
        description: s.description && markdownText(s.description),
        id: String(i),
      }))}
    />
  ),
);
export * from "./schema";
