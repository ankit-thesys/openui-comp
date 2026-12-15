"use client";
import { defineComponent } from "@openuidev/react-lang";
import { useContext } from "react";
import { InlineMarkdownRenderer } from "../../components/InlineMarkdownRenderer";
import { MarkDownRenderer } from "../../components/MarkDownRenderer";
import { Panel } from "../../components/Panel";
import { SelectionContext } from "../../shared/selection";
import { SwipeDeck } from "../../vendor/components/motion/swipe-deck";
import { ShortlistDeckSchema } from "./schema";
export const ShortlistDeck = defineComponent({
  name: "ShortlistDeck",
  description:
    "Review supplied options one card at a time, accept or pass, and undo the last choice.",
  props: ShortlistDeckSchema,
  component: ({ props }) => {
    const emit = useContext(SelectionContext);
    const result = ShortlistDeckSchema.safeParse(props);
    if (!result.success) return null;
    const p = result.data;
    return (
      <Panel title={p.title}>
        <SwipeDeck
          items={p.cards}
          onValueChange={(decisions) => emit?.(p.title, JSON.stringify(decisions))}
          renderCard={(c) => (
            <div className="p-6">
              <strong>
                <InlineMarkdownRenderer content={c.label} links={false} />
              </strong>
              <MarkDownRenderer textMarkdown={c.detail} />
            </div>
          )}
        />
      </Panel>
    );
  },
});
export * from "./schema";
