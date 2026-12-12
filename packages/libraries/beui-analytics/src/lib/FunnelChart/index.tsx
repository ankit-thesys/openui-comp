"use client";
import { defineComponent } from "@openuidev/react-lang";
import { markdownText } from "../../components/InlineMarkdownRenderer/markdownText";
import { Panel, empty } from "../../components/Panel";
import { FunnelChart as Funnel } from "../../vendor/components/charts/funnel-chart";
import { FunnelChartSchema } from "./schema";
export const FunnelChart = defineComponent({
  name: "FunnelChart",
  description: "An ordered sequence of nonnegative stage counts.",
  props: FunnelChartSchema,
  component: ({ props: p }) => (
    <Panel title={p.title}>
      {p.stages?.length ? (
        <Funnel
          label={markdownText(p.title)}
          direction="horizontal"
          unit={markdownText(p.unit)}
          stages={p.stages
            .filter((s) => s?.label)
            .map((s) => ({
              ...s,
              id: s.label,
              label: markdownText(s.label),
            }))}
        />
      ) : (
        empty
      )}
    </Panel>
  ),
});
export * from "./schema";
