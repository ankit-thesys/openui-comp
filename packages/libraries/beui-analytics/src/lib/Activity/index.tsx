"use client";
import { defineComponent } from "@openuidev/react-lang";
import { useContext } from "react";
import { experienceSchema } from "../../experience-state";
import { ExperienceBlock } from "../../experiences";
import { Host } from "../../shared/conversation-host";
import { ActivitySchema } from "./schema";
export const Activity = defineComponent({
  name: "Activity",
  description:
    "Interactive practice booking or game. Pass the current validated activityState reference to let the reader act.",
  props: ActivitySchema,
  component: ({ props }) => {
    const host = useContext(Host);
    const state = experienceSchema.safeParse(props.state);
    return state.success ? <ExperienceBlock state={state.data} onChoice={host.onChoice} /> : null;
  },
});
export * from "./schema";
