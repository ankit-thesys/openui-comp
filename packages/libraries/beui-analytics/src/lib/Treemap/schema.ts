import { z } from "zod/v4";
import { shareSchema } from "../../shared/chart-series";
export const TreemapSchema = shareSchema.clone();
export type TreemapProps = z.infer<typeof TreemapSchema>;
