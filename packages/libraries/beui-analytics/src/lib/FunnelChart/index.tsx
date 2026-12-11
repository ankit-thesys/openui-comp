"use client";
import { defineComponent } from "@openuidev/react-lang";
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
          label={p.title}
          direction="horizontal"
          unit={p.unit}
          stages={p.stages
            .filter((s) => s?.label)
            .map((s) => ({
              ...s,
              id: s.label,
            }))}
        />
      ) : (
        empty
      )}
    </Panel>
  ),
});
export * from "./schema";
