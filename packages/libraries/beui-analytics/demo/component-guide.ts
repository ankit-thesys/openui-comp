import entries from "./dictionary.json";
const questionCard = {
  slug: "approval-card-question",
  title: "Approval Card Question (local variant)",
  category: "agents",
  description: "Ask a question with selectable options and a written response.",
  useCase: "Collect a decision before continuing a conversational workflow.",
  url: "https://beui.dev/components/agents/approval-card",
};
const components = [...entries, questionCard];
export const uses = Object.fromEntries(components.map((e) => [e.slug, e.useCase]));
export function findComponents(query: string) {
  const words = query.toLowerCase().match(/[a-z0-9]+/g) ?? [];
  const ranked = components.map((entry) => {
    const name = (entry.title + " " + entry.slug).toLowerCase(),
      body = [entry.category, entry.description, uses[entry.slug]].join(" ").toLowerCase();
    const score = words.reduce((n, w) => n + (name.includes(w) ? 4 : body.includes(w) ? 1 : 0), 0);
    return { entry, score };
  });
  return ranked
    .filter((row) => !words.length || row.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((r) => r.entry);
}
