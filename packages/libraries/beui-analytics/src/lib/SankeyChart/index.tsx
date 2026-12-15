"use client";
import { defineComponent } from "@openuidev/react-lang";
import { markdownText } from "../../components/InlineMarkdownRenderer/markdownText";
import { Panel, empty } from "../../components/Panel";
import { SankeyChart as Sankey } from "../../vendor/components/charts/sankey-chart";
import { SankeyChartSchema } from "./schema";
export const SankeyChart = defineComponent({
  name: "SankeyChart",
  description: "Weighted flows between named nodes",
  props: SankeyChartSchema,
  component: ({ props: p }) => {
    const links = SankeyChartSchema.safeParse(p).success ? p.links : [];
    const ids = [...new Set(links.flatMap((l) => [l.source, l.target]))];
    return (
      <Panel title={p.title}>
        {links.length ? (
          <Sankey
            label={markdownText(p.title)}
            nodes={ids.map((id) => ({ id, label: markdownText(id) }))}
            links={links}
          />
        ) : (
          empty
        )}
      </Panel>
    );
  },
});
export * from "./schema";
