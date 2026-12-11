"use client";
import { createLibrary, defineComponent } from "@openuidev/react-lang";
import { createContext, useContext, type ReactNode } from "react";
import { z } from "zod/v4";
import { Destination, Forecast, StayComparison } from "../../destinations";
import { experienceSchema, type Choice } from "../../experience-state";
import { ExperienceBlock } from "../../experiences";
import { withFieldDescriptions } from "../../field-descriptions";
import { BookReader, ReadingShelf } from "../../reading";
import { Timeline } from "../../timeline";
import { Card, CardContent, CardHeader, CardTitle } from "../../vendor/components/motion/card";
import { dataBlockRefs, dataBlocks } from "../defineComponents";
export { ReadingHost } from "../../reading";
export { readingBook, shelfSchema } from "../../reading-schema";
export type { PageData, ReadingBook, ReadingPosition } from "../../reading-schema";
export { TimelineSelectionProvider } from "../../timeline";
export { timelineSchema } from "../../timeline-schema";
const Brief = defineComponent({
  name: "Brief",
  description: "A short recommendation or plan with an ordered set of actionable details.",
  props: z.object({
    title: z.string().describe("Specific recommendation or plan name."),
    steps: z.array(z.string()).describe("Concrete steps in the order someone would take them."),
  }),
  component: ({ props }) => (
    <Card>
      <CardHeader>
        <CardTitle>{props.title}</CardTitle>
      </CardHeader>
      <CardContent>
        <ol className="list-decimal space-y-2 pl-5">
          {props.steps?.map((v, i) => (
            <li key={i}>{v}</li>
          ))}
        </ol>
      </CardContent>
    </Card>
  ),
});
const Host = createContext<{
  onChoice?: (choice: Choice, message: string) => void;
  renderExamples?: (names: string[]) => ReactNode;
}>({});
export const ConversationHost = Host.Provider;
const Activity = defineComponent({
  name: "Activity",
  description:
    "An interactive flight, reading or game step. The host validates choices and supplies the next state.",
  props: z.object({
    state: experienceSchema.describe(
      "Validated activity state returned by the host. Keep the chosen issue, flight, or game round.",
    ),
  }),
  component: ({ props }) => {
    const host = useContext(Host);
    const state = experienceSchema.safeParse(props.state);
    return state.success ? <ExperienceBlock state={state.data} onChoice={host.onChoice} /> : null;
  },
});
const Examples = defineComponent({
  name: "ComponentExamples",
  description: "Show installed beUI previews by registry slug.",
  props: z.object({
    names: z
      .array(z.string())
      .describe("Exact installed beUI slugs from the component dictionary."),
  }),
  component: ({ props }) => {
    const host = useContext(Host);
    return <>{host.renderExamples?.(props.names ?? [])}</>;
  },
});
const Conversation = defineComponent({
  name: "Conversation",
  description: "Ordered interactive blocks for a single conversational turn.",
  props: z.object({
    blocks: z
      .array(
        z.union([
          Activity.ref,
          Examples.ref,
          Destination.ref,
          Forecast.ref,
          StayComparison.ref,
          Brief.ref,
          ...dataBlockRefs,
          Timeline.ref,
          ReadingShelf.ref,
          BookReader.ref,
        ]),
      )
      .describe("Blocks needed for this reply, in reading order."),
  }),
  component: ({ props, renderNode }) => <div className="space-y-4">{renderNode(props.blocks)}</div>,
});
export const conversationLibrary = createLibrary({
  root: "Conversation",
  components: [
    Conversation,
    ...dataBlocks,
    Activity,
    Examples,
    Destination,
    Forecast,
    StayComparison,
    Brief,
    Timeline,
    ReadingShelf,
    BookReader,
  ].map(withFieldDescriptions),
});

export { promptOptions } from "./prompt-options";
