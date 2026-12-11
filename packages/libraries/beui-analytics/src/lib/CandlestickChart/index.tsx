"use client";
import { definePlot } from "../../shared/define-plot";
import { CandlestickChart as Plot } from "../../vendor/components/charts/candlestick-chart";
import { CandlestickChartSchema } from "./schema";

export const CandlestickChart = definePlot(
  "CandlestickChart",
  CandlestickChartSchema,
  "Inspect OHLC observations and executed volume over time.",
  (p) => <Plot label={p.title} candles={p.candles.map((c, i) => ({ ...c, id: String(i) }))} />,
);
export * from "./schema";
