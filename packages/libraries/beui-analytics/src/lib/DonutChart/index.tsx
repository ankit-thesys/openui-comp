"use client";
import { defineComponent } from "@openuidev/react-lang";
import { markdownText } from "../../components/InlineMarkdownRenderer/markdownText";
import { Panel, empty } from "../../components/Panel";
import { palette } from "../../shared/chart-colors";
import { DonutChart as Donut } from "../../vendor/components/charts/donut-chart";
import { DonutChartSchema } from "./schema";
export const DonutChart = defineComponent({
  name: "DonutChart",
  description: "Part-to-whole breakdown of a metric",
  props: DonutChartSchema,
  component: ({ props: p }) => (
    <Panel title={p.title}>
      {p.items?.length && DonutChartSchema.safeParse(p).success ? (
        <Donut
          label={markdownText(p.title)}
          segments={p.items.map((x, i) => ({
            id: x.label,
            name: markdownText(x.label),
            value: x.value,
            color: palette[i % palette.length],
          }))}
        />
      ) : (
        empty
      )}
    </Panel>
  ),
});
export * from "./schema";
