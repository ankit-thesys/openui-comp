"use client";
import { defineComponent } from "@openuidev/react-lang";
import { InlineMarkdownRenderer } from "../../components/InlineMarkdownRenderer";
import { markdownText } from "../../components/InlineMarkdownRenderer/markdownText";
import { Panel } from "../../components/Panel";
import { ContextMeter } from "../../vendor/components/agents/context-meter";
import { ContextUsageSchema } from "./schema";
export const ContextUsage = defineComponent({
  name: "ContextUsage",
  description:
    "Display an actual model context budget and token usage breakdown. Use measured counts supplied by the person or a tool.",
  props: ContextUsageSchema,
  component: ({ props }) => {
    const parsed = ContextUsageSchema.safeParse(props);
    if (!parsed.success) return null;
    const p = parsed.data;
    return (
      <Panel title={p.title}>
        <ContextMeter
          limit={p.limit}
          segments={p.segments.map((s, i) => ({
            ...s,
            label: markdownText(s.label),
            key: String(i),
          }))}
        />
        <ul>
          {p.segments.map((s, i) => (
            <li key={i}>
              <InlineMarkdownRenderer content={s.label} />: {s.tokens} tokens
            </li>
          ))}
        </ul>
      </Panel>
    );
  },
});
export * from "./schema";
