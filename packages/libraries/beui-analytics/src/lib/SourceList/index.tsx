"use client";
import { defineComponent } from "@openuidev/react-lang";
import { InlineMarkdownRenderer } from "../../components/InlineMarkdownRenderer";
import { Panel } from "../../components/Panel";
import { Citations } from "../../vendor/components/agents/citations";
import { SourceListSchema } from "./schema";

export const SourceList = defineComponent({
  name: "SourceList",
  description:
    "Open the source pages behind a research answer. Use verified results in cited order.",
  props: SourceListSchema,
  component: ({ props }) => {
    const parsed = SourceListSchema.safeParse(props);
    if (!parsed.success) return null;
    const p = parsed.data;
    return (
      <Panel title={p.title}>
        <Citations
          title="Sources"
          defaultOpen
          citations={p.sources.map((s, i) => ({
            id: String(i),
            title: <InlineMarkdownRenderer content={s.label} links={false} />,
            url: s.url,
            domain: new URL(s.url).hostname,
          }))}
        />
      </Panel>
    );
  },
});
export * from "./schema";
