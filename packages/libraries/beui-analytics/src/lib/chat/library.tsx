"use client";
import { createLibrary, defineComponent } from "@openuidev/react-lang";
import { z } from "zod/v4";
import { Destination, Forecast, StayComparison } from "../../destinations";
import { withFieldDescriptions } from "../../field-descriptions";
import { Timeline } from "../../timeline";
import { Activity } from "../Activity";
import { BookReader } from "../BookReader";
import { Brief } from "../Brief";
import { groupsFor } from "../component-groups";
import { dataBlockRefs, dataBlocks } from "../defineComponents";
import { draftQuestion, functions } from "../operations";
import { ReadingShelf } from "../ReadingShelf";
import { chatBlocks } from "./components";
export { ReadingHost } from "../../reading";
export { readingBook, shelfSchema } from "../../reading-schema";
export type { PageData, ReadingBook, ReadingPosition } from "../../reading-schema";
export { TimelineSelectionProvider } from "../../timeline";
export { timelineSchema } from "../../timeline-schema";

export { ConversationHost } from "../../shared/conversation-host";

import { ComponentExamples as Examples } from "../ComponentExamples";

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
          ...chatBlocks.map((b) => b.ref),
          Timeline.ref,
          ReadingShelf.ref,
          BookReader.ref,
        ]),
      )
      .describe("Blocks needed for this reply, in reading order."),
  }),
  component: ({ props, renderNode }) => (
    <section aria-label="Conversation blocks" className="space-y-4">
      {renderNode(props.blocks)}
    </section>
  ),
});
const components = [
  Conversation,
  ...dataBlocks,
  ...chatBlocks,
  Activity,
  Examples,
  Destination,
  Forecast,
  StayComparison,
  Brief,
  Timeline,
  ReadingShelf,
  BookReader,
].map(withFieldDescriptions);
export const componentGroups = groupsFor(components);
export const conversationLibrary = createLibrary({
  root: "Conversation",
  components,
  componentGroups,
  functions,
  actions: [draftQuestion],
});

export { promptOptions } from "./prompt-options";
