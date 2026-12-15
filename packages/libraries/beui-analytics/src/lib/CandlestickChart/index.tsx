"use client";
import { markdownText } from "../../components/InlineMarkdownRenderer/markdownText";
import { definePlot } from "../../shared/define-plot";
import { CandlestickChart as Plot } from "../../vendor/components/charts/candlestick-chart";
import { CandlestickChartSchema } from "./schema";

export const CandlestickChart = definePlot(
  "CandlestickChart",
  CandlestickChartSchema,
  "Inspect OHLC observations and executed volume over time.",
  (p) => (
    <Plot
      label={markdownText(p.title)}
      candles={p.candles.map((c, i) => ({ ...c, label: markdownText(c.label), id: String(i) }))}
    />
  ),
);
export * from "./schema";
