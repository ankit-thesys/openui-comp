import { z } from "zod/v4";
export const SavedDashboardsSchema = z.object({
  dashboards: z
    .array(z.object({ id: z.string().regex(/^art_[A-Za-z0-9_-]+$/), name: z.string().min(1) }))
    .max(100)
    .describe("Exact dashboard artifact IDs and names returned by the workspace list tool."),
});
export type SavedDashboardsProps = z.infer<typeof SavedDashboardsSchema>;
