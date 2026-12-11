"use client";
import { createLibrary, defineComponent } from "@openuidev/react-lang";
import { createContext, useContext, type ReactNode } from "react";
import { z } from "zod/v4";
import { Destination, Forecast, StayComparison } from "./destinations";
import { experienceSchema, type Choice } from "./experience-state";
import { ExperienceBlock } from "./experiences";
import { withFieldDescriptions } from "./field-descriptions";
import { BookReader, ReadingShelf } from "./reading";
import { Timeline } from "./timeline";
import { Card, CardContent, CardHeader, CardTitle } from "./vendor/components/motion/card";
export { ReadingHost } from "./reading";
export { readingBook, shelfSchema } from "./reading-schema";
export type { PageData, ReadingBook, ReadingPosition } from "./reading-schema";
export { TimelineSelectionProvider } from "./timeline";
export { timelineSchema } from "./timeline-schema";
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

export const promptOptions = {
  preamble:
    "Help the person take their next step. Choose the smallest set of blocks that makes that step easier.",
  additionalRules: [
    "Build one reply around the decision the reader is making. Compare alternatives in StayComparison, sequence known dates in Timeline, and put an undated action plan in Brief. Combine blocks only when each answers a different part of the question.",
    "For published works, use search_books and its exact title, author and catalog ID. For user-supplied text use provided and preserve it in sections; for requested new stories or magazines write original sections with a truthful byline. Use ReadingShelf for a collection and BookReader for one work. A visible page and rating in history ground follow-ups.",
    "After a host tool supplies a flight or game state, render Activity with that exact state. ComponentExamples belongs to requests to browse the installed catalog. An ordinary task uses its own content.",
    "Destination takes geocoded coordinates. Forecast takes observed tool output with local dates and Celsius highs and lows. If the host already displayed the lookup result, compose only what the follow-up adds.",
    "Use measurements and locations from tools. Preserve the user's earlier choices. Identify sample experiences as demos.",
    "Use Timeline for dated milestones, an itinerary with known dates, or a sequence of historical events. Build its cards from the user’s events. Ask for missing dates when they matter. Use Brief for undated steps. On an edit, retain existing event IDs and dates unless the user changes them.",
    "Use StayComparison when someone asks where to stay and Brief for an undated plan or a recommendation. Choose a Destination when the person needs to locate a place.",
  ],
  examples: [
    'root = Conversation([stays, plan])\nstays = StayComparison("Porto", [{name:"Ribeira",bestFor:"Walk to the riverfront",tradeoff:"Busier evenings"},{name:"Boavista",bestFor:"A quieter base",tradeoff:"Allow time to reach the waterfront"}])\nplan = Brief("One afternoon by the river", ["Start at the waterfront after lunch", "Leave the evening open for the walk back"])',
    'root = Conversation([release])\nrelease = Timeline("Release plan", [{id:"design",date:"2027-01-11",title:"Design review",detail:"Review the proposed design."},{id:"pilot",date:"2027-01-18",title:"Pilot opens",detail:"Open the pilot to participants."}])',
    'root = Conversation([trip])\ntrip = Timeline("Porto itinerary", [{id:"arrival",date:"2027-03-12",title:"Arrive in Porto",detail:"Check in after arrival.",label:"Porto"},{id:"departure",date:"2027-03-15",title:"Return home",detail:"Allow time to reach the airport."}])',
    'root = Conversation([plan])\nplan = Brief("A quiet afternoon", ["Start at the reading room", "Leave time for the bookshop"])',
    'root = Conversation([shelf])\nshelf = ReadingShelf("Studio notebook", [{title:"Morning light",author:"Studio desk",source:"original",sections:[{heading:"At the window",text:"The first light touched the drawing before it reached the table."}]}])',
    'root = Conversation([reader])\nreader = BookReader({title:"Field note",author:"Reader",source:"provided",sections:[{heading:"Arrival",text:"We reached the harbor just before sunrise."}]})',
    'root = Conversation([place])\nplace = Destination("Porto", "Porto, Portugal", 41.15, -8.61)',
  ],
};
