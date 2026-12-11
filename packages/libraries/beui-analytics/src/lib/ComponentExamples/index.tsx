"use client";
import { defineComponent } from "@openuidev/react-lang";
import { useContext } from "react";
import { Host } from "../../shared/conversation-host";
import { ComponentExamplesSchema } from "./schema";
export const ComponentExamples = defineComponent({
  name: "ComponentExamples",
  description: "Show installed beUI previews by registry slug.",
  props: ComponentExamplesSchema,
  component: ({ props }) => {
    const host = useContext(Host);
    return <>{host.renderExamples?.(props.names ?? [])}</>;
  },
});
export * from "./schema";
