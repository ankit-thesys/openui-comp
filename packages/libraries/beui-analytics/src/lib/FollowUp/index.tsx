"use client";
import { defineComponent } from "@openuidev/react-lang";
import { InlineMarkdownRenderer } from "../../components/InlineMarkdownRenderer";

import { useTriggerAction } from "@openuidev/react-lang";
import { ExpandingArrowButton } from "../../vendor/components/motion/expanding-arrow-button";
import { FollowUpSchema } from "./schema";
export const FollowUp = defineComponent({
  name: "FollowUp",
  description:
    "Offer an editable next question or a labeled action that applies one supplied choice to the active dashboard.",
  props: FollowUpSchema,
  component: ({ props }) => {
    const trigger = useTriggerAction();

    return (
      <ExpandingArrowButton onClick={() => trigger(props.label, undefined, props.action)}>
        <InlineMarkdownRenderer content={props.label} links={false} />
      </ExpandingArrowButton>
    );
  },
});
export * from "./schema";
