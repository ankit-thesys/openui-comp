"use client";
import { defineComponent } from "@openuidev/react-lang";
import { useContext } from "react";
import { InlineMarkdownRenderer } from "../../components/InlineMarkdownRenderer";
import { markdownText } from "../../components/InlineMarkdownRenderer/markdownText";
import { Panel } from "../../components/Panel";
import { SelectionContext } from "../../shared/selection";
import { PollVote } from "../../vendor/components/motion/poll-vote";
import { QuickPollSchema } from "./schema";

export const QuickPoll = defineComponent({
  name: "QuickPoll",
  description:
    "Collect a vote on the given choices. Only include earlier vote totals supplied by the person.",
  props: QuickPollSchema,
  component: ({ props }) => {
    const emit = useContext(SelectionContext);
    const parsed = QuickPollSchema.safeParse(props);
    if (!parsed.success) return null;
    const p = parsed.data;
    return (
      <Panel title={p.title}>
        <PollVote
          options={p.choices.map((c, i) => ({
            ...c,
            label: markdownText(c.label),
            displayLabel: <InlineMarkdownRenderer content={c.label} links={false} />,
            id: String(i),
          }))}
          onValueChange={(id) => emit?.(p.title, id == null ? "" : p.choices[Number(id)].label)}
        />
      </Panel>
    );
  },
});
export * from "./schema";
