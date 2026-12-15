// Shared task vocabulary. A kit includes only the blocks it registers.
export const taskGroups = [
  {
    name: "Workspace and navigation",
    components: [
      "PathLinks",
      "NextStepsMenu",
      "FollowUp",
      "RecordBrowser",
      "Conversation",
      "Dashboard",
      "Section",
      "ComponentExamples",
      "SavedDashboards",
    ],
    note: "Lead with the answer, then place supporting blocks in the order the reader needs them.",
  },
  {
    name: "Trends and comparisons",
    components: [
      "Metric",
      "LineChart",
      "Sparkline",
      "BarChart",
      "BumpChart",
      "HeatCalendar",
      "StatusBar",
      "DataTable",
    ],
    note: "Use a metric for one value, a line for change over time, bars for comparisons and a table when exact values matter.",
  },
  {
    name: "Composition and flows",
    components: ["DonutChart", "Treemap", "CompositionChart", "FunnelChart", "SankeyChart"],
    note: "Show shares of a whole, movement between categories or drop-off through ordered stages.",
  },
  {
    name: "Market data",
    components: [
      "CandlestickChart",
      "VolumeProfile",
      "OrderBook",
      "LiquidityHeatmap",
      "PriceTargetFan",
      "ReturnsCalendar",
    ],
    note: "Use prices, volumes, bids, asks or returns when the source supplies those measurements.",
  },
  {
    name: "Choices and filters",
    components: [
      "ChoicePicker",
      "QuickPoll",
      "Form",
      "ReviewQuestions",
      "ShortlistDeck",
      "PreferenceToggle",
      "AmountControl",
      "CostPlanner",
      "ColorChoice",
      "FilterBar",
      "SegmentFilter",
    ],
    note: "Offer choices from the available data and preserve the selected value for the next step.",
  },
  {
    name: "Travel and schedules",
    components: [
      "Destination",
      "Forecast",
      "StayComparison",
      "Timeline",
      "WeeklyHours",
      "DateWindow",
    ],
    note: "Use dated events for an itinerary or project timeline, weekly hours for recurring availability and a date window for a range.",
  },
  {
    name: "Sources and media",
    components: ["MediaBoard", "SourceList", "ImageGallery", "ImageComparison", "LinkCard"],
    note: "Use source links for citations, a gallery for image results and a comparison for two views of the same subject.",
  },
  {
    name: "Reading and documents",
    components: [
      "Markdown",
      "FileBrowser",
      "TeamRoster",
      "ReadingShelf",
      "BookReader",
      "DocumentFolder",
      "Brief",
      "DetailList",
      "DetailsPanel",
      "TabbedNotes",
      "Glossary",
      "CodeSnippet",
      "FileChanges",
      "CopyText",
    ],
    note: "Present supporting material in reading order. Use labeled details when the reader may want to inspect individual items.",
  },
  {
    name: "Tasks and feedback",
    components: [
      "StatusSummary",
      "TaskChecklist",
      "TaskProgress",
      "RankedList",
      "FeedbackActions",
      "Notice",
      "UpdateStack",
    ],
    note: "Use a checklist when the reader can mark tasks complete. Preserve the supplied labels and completion state.",
  },
  {
    name: "Games and guided activities",
    components: ["TournamentBracket", "GameRound", "Activity"],
    note: "Use GameRound for a playable round. Activity resumes guided experiences with state supplied by the host.",
  },
  {
    name: "Sound",
    components: ["SoundPalette"],
    note: "Offer named audio cues the reader can audition.",
  },
  {
    name: "Agent messages",
    components: ["ContextUsage"],
    note: "Use measured token counts for context usage. The host supplies actual execution events.",
  },
  {
    name: "Visual effects",
    components: [],
    note: "Transitions, typography, backgrounds and decorative motion.",
  },
] as const;

export type TaskName = (typeof taskGroups)[number]["name"];

export function groupsFor(registered: readonly { name: string }[]) {
  const names = new Set(registered.map((block) => block.name));
  return taskGroups.flatMap((group) => {
    const components = group.components.filter((name) => names.has(name));
    return components.length ? [{ name: group.name, components, notes: [group.note] }] : [];
  });
}
