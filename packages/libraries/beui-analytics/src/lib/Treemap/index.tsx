"use client";
import { defineComponent } from "@openuidev/react-lang";
import { markdownText } from "../../components/InlineMarkdownRenderer/markdownText";
import { Panel, empty } from "../../components/Panel";
import { palette } from "../../shared/chart-colors";
import { Treemap as Tree } from "../../vendor/components/charts/treemap";
import { TreemapSchema } from "./schema";
export const Treemap = defineComponent({
  name: "Treemap",
  description: "Relative sizes of named totals as interactive tiles",
  props: TreemapSchema,
  component: ({ props: p }) => (
    <Panel title={p.title}>
      {p.items?.length && TreemapSchema.safeParse(p).success ? (
        <Tree
          label={markdownText(p.title)}
          data={p.items.map((x, i) => ({
            ...x,
            id: x.label,
            label: markdownText(x.label),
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
