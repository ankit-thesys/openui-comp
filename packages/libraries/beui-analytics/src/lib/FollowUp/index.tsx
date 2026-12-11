"use client";
import { defineComponent } from "@openuidev/react-lang";

import { useTriggerAction } from "@openuidev/react-lang";
import { ExpandingArrowButton } from "../../vendor/components/motion/expanding-arrow-button";
import { FollowUpSchema } from "./schema";
export const FollowUp = defineComponent({
  name: "FollowUp",
  description:
    "Offer a next question as an editable draft. Pressing the button places it in the composer for the reader to review.",
  props: FollowUpSchema,
  component: ({ props }) => {
    const trigger = useTriggerAction();

    return (
      <ExpandingArrowButton onClick={() => trigger(props.label, undefined, props.action)}>
        {props.label}
      </ExpandingArrowButton>
    );
  },
});
export * from "./schema";
