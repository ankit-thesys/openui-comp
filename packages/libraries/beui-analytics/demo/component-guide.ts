import chat from "../src/generated/chat.spec.json";
import dashboard from "../src/generated/dashboard.spec.json";
import { taskGroups, type TaskName } from "../src/lib/component-groups";
import { blockExample, coverageOf } from "./component-coverage";
import entries from "./dictionary.json";

const questionCard = {
  slug: "approval-card-question",
  title: "Approval Card Question (local variant)",
  category: "agents",
  description: "Ask a question with selectable options and a written response.",
  useCase: "Collect a decision before continuing a conversational workflow.",
  url: "https://beui.dev/components/agents/approval-card",
};

// Registry primitives without a dedicated block, and primitives whose main browsing
// task differs from the reusable block that hosts them (for example a flight seat).
const registryTasks: Partial<Record<TaskName, string>> = {
  "Workspace and navigation":
    "dropdown-menu pagination breadcrumb button expanding-arrow-button tabs bounce-sidebar animated-sidebar preview-rail dock context-menu theme-toggle back-to-top command-palette morphing-search expandable-action-bar overflow-actions expandable-tabs morphing-tabs bloom-menu not-found",
  "Choices and filters":
    "input expandable-control add-to-cart lock-toggle password-reveal otp-input signup-form swap wallet-card",
  "Travel and schedules": "flight-seat-map date-range-picker",
  "Reading and documents": "file-tree card-folder file-upload download-button",
  "Tasks and feedback":
    "adaptive-stepper animated-badge animated-toast-stack delete-button refresh-button notification-bell status-icon feedback-widget pull-to-refresh swipeable-list",
  "Sources and media": "share-button image-generation infinite-masonry",
  "Agent messages":
    "voice-orb voice-note context-meter message-bubble message message-scroller prompt-input tool-result streaming-response tool-approval agent-activity loading-states ai-sidebar chat-app send-button resend-button message-status",
  "Games and guided activities": "knockout-bracket prediction-market card-dealer",
  "Visual effects":
    "aspect-ratio avatar-group tilt-card marquee shared-layout-bg text-animation action-swap wave-reveal scroll-animation shader-background cylinder-carousel loader text-morph confetti click-burst dynamic-island",
  Sound: "mute-toggle",
};
const registryGroup = new Map(
  Object.entries(registryTasks).flatMap(([group, slugs]) =>
    slugs.split(" ").map((slug) => [slug, group as TaskName] as const),
  ),
);
const groupOfBlock = new Map<string, TaskName>(
  taskGroups.flatMap((group) => group.components.map((name) => [name, group.name] as const)),
);

export const dictionary = [...entries, questionCard].map((entry) => {
  const integration = coverageOf(entry.slug, entry.category);
  const group =
    registryGroup.get(entry.slug) ??
    groupOfBlock.get(integration.chat[0] ?? integration.dashboard[0]);
  if (!group) throw new Error("Missing component group for " + entry.slug);
  return { ...entry, group, integration };
});
export const uses = Object.fromEntries(dictionary.map((entry) => [entry.slug, entry.useCase]));

type Contract = { signature: string; description: string };
const chatBlocks: Record<string, Contract> = chat.components;
const dashboardBlocks: Record<string, Contract> = dashboard.components;
export const blockDirectory = taskGroups.flatMap((group) =>
  group.components.map((name) => {
    const spec = chatBlocks[name] ?? dashboardBlocks[name];
    return {
      name,
      group: group.name,
      description: spec.description.split("\n")[0],
      signature: spec.signature,
      chat: !!chatBlocks[name],
      dashboard: !!dashboardBlocks[name],
      example: blockExample(name),
    };
  }),
);

const wordsOf = (phrase: string) => phrase.toLowerCase().match(/[a-z0-9]+/g) ?? [];
function search<T>(rows: T[], query: string, fields: (row: T) => [string, string, string]) {
  const tokens = wordsOf(query);
  const words = tokens.filter(
    (word) =>
      !["a", "an", "and", "the", "for", "of", "to", "with", "in", "my", "me"].includes(word),
  );
  return rows
    .map((entry) => {
      const [name, group, body] = fields(entry).map((text) => text.toLowerCase());
      const score = words.reduce(
        (sum, word) =>
          sum + (name.includes(word) ? 8 : group.includes(word) ? 3 : body.includes(word) ? 1 : 0),
        0,
      );
      return { entry, score };
    })
    .filter((row) => !words.length || row.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((row) => row.entry);
}
export function findComponents(query: string, group?: TaskName) {
  return search(
    dictionary.filter((entry) => !group || entry.group === group),
    query,
    (e) => [
      e.title + " " + e.slug,
      e.group,
      [
        e.category,
        e.description,
        e.useCase,
        ...e.integration.chat,
        ...e.integration.dashboard,
      ].join(" "),
    ],
  );
}
export function findBlocks(query: string, group?: TaskName) {
  return search(
    blockDirectory.filter((block) => !group || block.group === group),
    query,
    (b) => [b.name, b.group, b.description],
  );
}
