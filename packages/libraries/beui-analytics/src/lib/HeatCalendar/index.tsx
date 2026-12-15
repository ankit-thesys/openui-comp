"use client";
import { markdownText } from "../../components/InlineMarkdownRenderer/markdownText";
import { definePlot } from "../../shared/define-plot";
import { HeatCalendar as Plot } from "../../vendor/components/charts/heat-calendar";
import { mondayOf } from "../../vendor/components/charts/heat-calendar/utils";
import type { HeatCalendarProps } from "./schema";
import { HeatCalendarSchema } from "./schema";
function Calendar({ title, days, unit }: HeatCalendarProps) {
  const ordered = [...days].sort((a, b) => a.date.localeCompare(b.date));
  const start = mondayOf(new Date(ordered[0].date)).getTime();
  const end = new Date(ordered[ordered.length - 1].date);
  const weekCount = Math.floor((end.getTime() - start) / 604800000) + 1;
  const max = Math.max(1, ...days.map((d) => d.count));
  const values = Array.from({ length: weekCount }, () => Array<number>(7).fill(0));
  for (const day of days) {
    const offset = (Date.parse(day.date) - start) / 86400000;
    values[Math.floor(offset / 7)][offset % 7] = day.count / max;
  }
  return (
    <div aria-label={markdownText(title)} className="overflow-x-auto">
      <Plot
        weeks={weekCount}
        endDate={end}
        maxCount={max}
        unit={markdownText(unit)}
        values={values}
      />
    </div>
  );
}

export const HeatCalendar = definePlot(
  "HeatCalendar",
  HeatCalendarSchema,
  "Explore daily event counts by date and select a date range.",
  (p) => <Calendar {...p} />,
);
export * from "./schema";
