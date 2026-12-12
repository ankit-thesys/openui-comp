"use client";
import { defineComponent } from "@openuidev/react-lang";
import { InlineMarkdownRenderer } from "../../components/InlineMarkdownRenderer";
import { Panel } from "../../components/Panel";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "../../vendor/components/motion/collapsible";
import { Tooltip } from "../../vendor/components/motion/tooltip";
import { GlossarySchema } from "./schema";
export const Glossary = defineComponent({
  name: "Glossary",
  description: "Expand definitions and inspect short hints for terms in the current answer.",
  props: GlossarySchema,
  component: ({ props }) => {
    const parsed = GlossarySchema.safeParse(props);
    if (!parsed.success) return null;
    const p = parsed.data;
    return (
      <Panel title={p.title}>
        {p.terms.map((term, i) => (
          <Collapsible key={i}>
            <CollapsibleTrigger>{term.term}</CollapsibleTrigger>
            <CollapsibleContent>
              <InlineMarkdownRenderer content={term.definition} />
              {term.hint && (
                <Tooltip content={term.hint}>
                  <button aria-label={"Context for " + term.term}>ⓘ</button>
                </Tooltip>
              )}
            </CollapsibleContent>
          </Collapsible>
        ))}
      </Panel>
    );
  },
});
export * from "./schema";
