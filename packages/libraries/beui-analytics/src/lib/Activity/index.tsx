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
    "Host-rendered flight, seat map, boarding pass, reading or game step. Start with open_experience and use continue_experience for a typed choice.",
  props: ActivitySchema,
  component: ({ props }) => {
    const host = useContext(Host);
    const state = experienceSchema.safeParse(props.state);
    return state.success ? <ExperienceBlock state={state.data} onChoice={host.onChoice} /> : null;
  },
});
export * from "./schema";
