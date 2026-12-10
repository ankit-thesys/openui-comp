import entries from "./dictionary.json";
export const uses = Object.fromEntries(entries.map((e) => [e.slug, e.useCase]));
export function findComponents(query: string) {
  const words = query.toLowerCase().match(/[a-z0-9]+/g) ?? [];
  const ranked = entries.map((entry) => {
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
