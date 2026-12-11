"use client";
import { defineComponent } from "@openuidev/react-lang";
import { Panel } from "../../components/Panel";
import { BouncyAccordion } from "../../vendor/components/motion/bouncy-accordion";
import { DetailListSchema } from "./schema";
export const DetailList = defineComponent({
  name: "DetailList",
  description: "Let the reader open individual explanations or incident notes.",
  props: DetailListSchema,
  component: ({ props }) => (
    <Panel title={props.title}>
      <BouncyAccordion
        items={(props.items ?? [])
          .filter(Boolean)
          .map((item, i) => ({ id: String(i), title: item.title, description: item.detail }))}
      />
    </Panel>
  ),
});
export * from "./schema";
