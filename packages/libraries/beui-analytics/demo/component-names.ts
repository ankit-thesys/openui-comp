import entries from "./dictionary.json";
export const collections = [
  "all",
  "motion",
  "charts",
  "casino",
  "micro-interactions",
  "sounds",
  "agents",
  "blocks",
] as const;
const normalize = (s: string) =>
  s
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
export function selectExamples(names: string[], collection?: (typeof collections)[number]) {
  const selected = new Set<string>();
  for (const label of names) {
    const key = normalize(label);
    const entry = entries.find((e) => e.slug === key || normalize(e.title) === key);
    if (entry) selected.add(entry.slug);
    else if (key === "approval-card-question") selected.add(key);
  }
  if (collection) {
    for (const e of entries)
      if (collection === "all" || e.category === collection) selected.add(e.slug);
    if (collection === "all" || collection === "agents") selected.add("approval-card-question");
  }
  return [...selected];
}
