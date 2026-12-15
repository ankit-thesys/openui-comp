"use client";
import { defineComponent } from "@openuidev/react-lang";
import { markdownText } from "../../components/InlineMarkdownRenderer/markdownText";
import { Panel, empty } from "../../components/Panel";
import { palette } from "../../shared/chart-colors";
import { CompositionChart as Composition } from "../../vendor/components/charts/composition-chart";
import { CompositionChartSchema } from "./schema";
export const CompositionChart = defineComponent({
  name: "CompositionChart",
  description:
    "Compare the share of each series across ordered periods. Supply counts; the chart computes percentages within each period.",
  props: CompositionChartSchema,
  component: ({ props: p }) => {
    const series = (p.series ?? [])
      .filter((row) => row?.name && Array.isArray(row.values))
      .map((row, i) => ({
        ...row,
        id: row.name,
        name: markdownText(row.name),
        color: palette[i % palette.length],
      }));
    return (
      <Panel title={p.title}>
        {p.periods?.length && series.length ? (
          <Composition
            view="area"
            label={markdownText(p.title)}
            periods={p.periods.map(markdownText)}
            series={series}
            formatValue={(value) => value.toLocaleString("en-US") + " " + markdownText(p.unit)}
          />
        ) : (
          empty
        )}
      </Panel>
    );
  },
});
export * from "./schema";
