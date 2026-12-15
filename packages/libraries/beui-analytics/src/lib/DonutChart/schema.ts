import { z } from "zod/v4";
import { shareSchema } from "../../shared/chart-series";
export const DonutChartSchema = shareSchema.clone();
export type DonutChartProps = z.infer<typeof DonutChartSchema>;
