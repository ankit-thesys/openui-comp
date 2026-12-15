import { z } from "zod/v4";
import { seriesSchema } from "../../shared/chart-series";
export const BarChartSchema = seriesSchema.clone();
export type BarChartProps = z.infer<typeof BarChartSchema>;
