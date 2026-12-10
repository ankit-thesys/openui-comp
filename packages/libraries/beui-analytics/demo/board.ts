import { z } from "zod/v4";
import type { Board } from "./agent-events";
import { channels, defaults, views } from "./data";
const key = "beui.analytics.dashboard.v1";
const savedBoard = z.object({
  title: z.string().min(1).max(100),
  views: z.array(z.enum(views)).min(1).max(views.length),
  filters: z.object({
    category: z.enum(["All channels", ...channels]),
    range: z.object({ from: z.iso.date(), to: z.iso.date() }).refine((r) => r.from <= r.to),
  }),
});
export function loadBoard(): Board {
  try {
    const saved = savedBoard.safeParse(JSON.parse(sessionStorage.getItem(key) ?? "null"));
    if (saved.success) return saved.data;
  } catch {
    /* The demo also works without browser storage. */
  }
  return { title: "Acquisition overview", views: [...views], filters: defaults };
}
export function saveBoard(board: Board) {
  try {
    sessionStorage.setItem(key, JSON.stringify(board));
  } catch {
    /* Keep the in-memory board. */
  }
}
