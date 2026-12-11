import type { TaskName } from "../src/lib/component-groups";
import { dictionary as entries } from "./component-guide";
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
export function selectExamples(
  names: string[],
  collection?: (typeof collections)[number],
  group?: TaskName,
) {
  const selected = new Set<string>();
  for (const label of names) {
    const key = normalize(label);
    const entry = entries.find((e) => e.slug === key || normalize(e.title) === key);
    if (entry) selected.add(entry.slug);
  }
  for (const e of entries)
    if (collection === "all" || e.category === collection || e.group === group)
      selected.add(e.slug);
  return [...selected];
}
