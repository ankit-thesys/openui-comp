import chat from "../src/generated/chat.spec.json";
import dashboard from "../src/generated/dashboard.spec.json";
import examples from "../src/lib/chat/prompt-options/block-examples.json";
import entries from "./dictionary.json";
const exampleArgs: Record<string, unknown[]> = examples;
// The component dictionary should demonstrate the specific control it names.
const layoutBySlug: Record<string, string> = {
  "swipeable-list": "swipe",
  "bounce-sidebar": "sidebar",
  dock: "dock",
  "notification-bell": "inbox",
  "animated-toast-stack": "inbox",
  "shared-layout-bg": "rows",
  "action-swap": "ticker",
  marquee: "ticker",
};
export function blockExample(name: string, slug?: string) {
  const args = exampleArgs[name];
  if (!args) return undefined;
  const layout = slug && layoutBySlug[slug];
  const values = layout ? [args[0], args[1], layout] : args;
  return name + "(" + values.map((a) => JSON.stringify(a)).join(", ") + ")";
}

// An entry names the OpenUI block that actually renders this registry item.
// Host-only controls and gallery previews have no independent model contract.
const bindings: Record<string, string[]> = {
  "add-to-cart": ["CostPlanner"],
  "delete-button": ["CostPlanner"],
  "lock-toggle": ["CostPlanner"],
  "text-morph": ["CostPlanner"],
  "swipeable-list": ["TaskChecklist"],
  "click-burst": ["TaskChecklist"],
  "notification-bell": ["UpdateStack"],
  "animated-toast-stack": ["UpdateStack"],
  "bounce-sidebar": ["TabbedNotes"],
  dock: ["TabbedNotes"],
  "shared-layout-bg": ["NextStepsMenu"],
  marquee: ["StatusSummary"],
  "action-swap": ["StatusSummary"],
  confetti: ["GameRound"],
  "feedback-widget": ["FeedbackActions"],
  "expandable-control": ["NextStepsMenu"],
  "tilt-card": ["MediaBoard"],
  "share-button": ["LinkCard"],
  "command-palette": ["NextStepsMenu"],
  breadcrumb: ["PathLinks"],
  "dropdown-menu": ["NextStepsMenu"],
  "expandable-action-bar": ["NextStepsMenu"],
  "overflow-actions": ["NextStepsMenu"],
  "bloom-menu": ["NextStepsMenu"],
  "context-meter": ["ContextUsage"],
  "avatar-group": ["TeamRoster"],
  "status-icon": ["StatusSummary"],
  "animated-badge": ["StatusSummary"],
  "morphing-search": ["RecordBrowser"],
  pagination: ["RecordBrowser"],
  "knockout-bracket": ["TournamentBracket"],
  "file-tree": ["FileBrowser"],
  "download-button": ["FileBrowser"],
  "infinite-masonry": ["MediaBoard"],
  "aspect-ratio": ["MediaBoard"],
  "expanding-arrow-button": ["FollowUp"],
  "adaptive-stepper": ["AmountControl"],
  "morphing-tabs": ["TabbedNotes"],
  "expandable-tabs": ["TabbedNotes"],
  "preview-rail": ["TabbedNotes"],
  "mute-toggle": ["SoundPalette"],
  "like-button": ["FeedbackActions"],
  "upvote-button": ["FeedbackActions"],
  "follow-button": ["FeedbackActions"],
  "bookmark-button": ["FeedbackActions"],
  "pin-button": ["FeedbackActions"],
  "clap-button": ["FeedbackActions"],
  "reaction-picker": ["FeedbackActions"],
  "task-check": ["FeedbackActions"],
  "sortable-stack": ["RankedList"],
  "file-diff": ["FileChanges"],
  "copy-button": ["CopyText"],
  "color-picker": ["ColorChoice"],
  "color-selector": ["ColorChoice"],
  collapsible: ["Glossary"],
  tooltip: ["Glossary"],
  "project-folder": ["DocumentFolder"],
  "notification-stack": ["UpdateStack"],
  drawer: ["DetailsPanel"],
  "bottom-sheet": ["DetailsPanel"],
  "morphing-modal": ["DetailsPanel"],
  "center-morph-modal": ["DetailsPanel"],
  popover: ["DetailsPanel"],
  switch: ["PreferenceToggle"],
  "range-slider": ["AmountControl"],
  crash: ["GameRound"],
  mines: ["GameRound"],
  plinko: ["GameRound"],
  "slide-game": ["GameRound"],
  combobox: ["ChoicePicker"],
  "multi-select": ["ChoicePicker"],
  bookshelf: ["ReadingShelf"],
  timeline: ["Timeline"],
  "before-after-slider": ["ImageComparison"],
  "context-menu": ["ImageGallery"],
  "cylinder-carousel": ["ImageGallery"],
  "image-viewer": ["ImageGallery"],
  alert: ["Notice"],
  "arc-picker": ["ChoicePicker"],
  "wheel-picker": ["ChoicePicker"],
  radio: ["ChoicePicker"],
  input: ["Form"],
  select: ["Form", "ChoicePicker", "SegmentFilter", "FilterBar"],
  tabs: ["TabbedNotes"],
  card: ["Brief", "Metric"],
  button: ["BookReader"],
  checkbox: ["Form", "TaskChecklist"],
  "date-range-picker": ["Activity", "DateWindow", "Form", "FilterBar", "Timeline"],
  number: ["Metric"],
  table: ["DataTable"],
  "bouncy-accordion": ["DetailList"],
  "qr-code": ["LinkCard"],
  "poll-vote": ["QuickPoll"],
  "star-rating": ["BookReader"],
  "todo-list": ["TaskProgress"],
  "code-block": ["CodeSnippet"],
  citations: ["SourceList"],
  "approval-card": ["Activity", "ReviewQuestions"],
  "approval-card-question": ["Activity", "ReviewQuestions"],
  "card-folder": ["Activity"],
  "card-dealer": ["Activity"],
  "flight-seat-map": ["Activity"],
  "availability-scheduler": ["WeeklyHours"],
  "swipe-deck": ["ShortlistDeck"],
};
const host: Record<string, string> = {
  "loading-states": "Agent phases in Chat and Travel",
  "back-to-top": "Return to the start of a long conversation",
  loader: "Dashboard loading, generation and fetch activity",
  "refresh-button": "Reload saved dashboards from Thesys Cloud",
  "tool-result": "Actual tool call results in the conversation",
  "agent-activity": "Agent tool and run events",
  "chat-app": "Workspace chat shell",
  "message-bubble": "User message",
  message: "Conversation turn",
  "message-scroller": "Message history",
  "prompt-input": "Chat composer",
  "streaming-response": "Streaming answer",
  "theme-toggle": "Workspace theme",
  "animated-sidebar": "Workspace navigation",
};
const chatSpec: Record<string, { signature: string; description: string }> = chat.components;
const dashSpec: Record<string, { signature: string; description: string }> = dashboard.components;
export function coverageOf(slug: string, category: string) {
  const names =
    category === "sounds"
      ? ["SoundPalette"]
      : category === "charts"
        ? [
            slug
              .split("-")
              .map((s) => s[0].toUpperCase() + s.slice(1))
              .join(""),
          ]
        : (bindings[slug] ?? []);
  const chatNames = names.filter((n) => Object.hasOwn(chatSpec, n));
  const dashboardNames = names.filter((n) => Object.hasOwn(dashSpec, n));
  return {
    chat: chatNames,
    dashboard: dashboardNames,
    host: host[slug],
    signatures: chatNames.map((n) => chatSpec[n].signature),
    examples: chatNames.map((name) => blockExample(name, slug)),
    status: chatNames.length
      ? "Chat block"
      : dashboardNames.length
        ? "Dashboard block"
        : host[slug]
          ? "App control"
          : "Gallery preview",
  };
}
export const catalogCoverage = entries.map((e) => ({ ...e, ...coverageOf(e.slug, e.category) }));
