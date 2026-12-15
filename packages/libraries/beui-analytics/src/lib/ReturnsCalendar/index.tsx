"use client";
import { definePlot } from "../../shared/define-plot";
import { ReturnsCalendar as Plot } from "../../vendor/components/charts/returns-calendar";
import { ReturnsCalendarSchema } from "./schema";

export const ReturnsCalendar = definePlot(
  "ReturnsCalendar",
  ReturnsCalendarSchema,
  "Inspect and compound monthly percentage returns for complete calendar years.",
  (p) => <Plot years={p.years.map((y) => y.year)} returns={p.years.map((y) => y.months)} />,
);
export * from "./schema";
