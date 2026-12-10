"use client";
import { createLibrary, defineComponent } from "@openuidev/react-lang";
import { createContext, useContext, type ReactNode } from "react";
import { z } from "zod/v4";
import { experienceSchema, type Choice } from "./experience-state";
import { ExperienceBlock } from "./experiences";
const Host = createContext<{
  onChoice?: (choice: Choice, message: string) => void;
  renderExamples?: (names: string[]) => ReactNode;
}>({});
export const ConversationHost = Host.Provider;
const Activity = defineComponent({
  name: "Activity",
  description:
    "An interactive flight, reading or game step. The host validates choices and supplies the next state.",
  props: z.object({ state: experienceSchema }),
  component: ({ props }) => {
    const host = useContext(Host);
    const state = experienceSchema.safeParse(props.state);
    return state.success ? <ExperienceBlock state={state.data} onChoice={host.onChoice} /> : null;
  },
});
const Examples = defineComponent({
  name: "ComponentExamples",
  description: "Show installed beUI previews by registry slug.",
  props: z.object({ names: z.array(z.string()) }),
  component: ({ props }) => {
    const host = useContext(Host);
    return <>{host.renderExamples?.(props.names ?? [])}</>;
  },
});
const Conversation = defineComponent({
  name: "Conversation",
  description: "Ordered interactive blocks for a single conversational turn.",
  props: z.object({ blocks: z.array(z.union([Activity.ref, Examples.ref])) }),
  component: ({ props, renderNode }) => <div className="space-y-4">{renderNode(props.blocks)}</div>,
});
export const conversationLibrary = createLibrary({
  root: "Conversation",
  components: [Conversation, Activity, Examples],
});
