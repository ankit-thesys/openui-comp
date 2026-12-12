"use client";
import { defineComponent } from "@openuidev/react-lang";
import { useContext } from "react";
import { InlineMarkdownRenderer } from "../../components/InlineMarkdownRenderer";
import { markdownText } from "../../components/InlineMarkdownRenderer/markdownText";
import { Panel } from "../../components/Panel";
import { SelectionContext } from "../../shared/selection";
import { SortableList } from "../../vendor/components/motion/sortable-list";
import { RankedListSchema } from "./schema";
export const RankedList = defineComponent({
  name: "RankedList",
  description:
    "Arrange supplied priorities by dragging rows or using the keyboard. Chat receives the revised order.",
  props: RankedListSchema,
  component: ({ props }) => {
    const emit = useContext(SelectionContext);
    const parsed = RankedListSchema.safeParse(props);
    if (!parsed.success) return null;
    const p = parsed.data;
    return (
      <Panel title={p.title}>
        <SortableList
          defaultItems={p.items}
          getItemLabel={(i) => markdownText(i.label)}
          renderItem={(i) => <InlineMarkdownRenderer content={i.label} links={false} />}
          onItemsChange={(items) => emit?.(p.title, JSON.stringify(items.map((i) => i.label)))}
        />
      </Panel>
    );
  },
});
export * from "./schema";
