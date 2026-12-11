import { z } from "zod/v4";
import { seriesSchema } from "../../shared/chart-series";
export const LineChartSchema = seriesSchema.clone();
export type LineChartProps = z.infer<typeof LineChartSchema>;
