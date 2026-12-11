import { z } from "zod/v4";

export const SankeyChartSchema = z.object({
  title: z.string().describe("Short heading that identifies what is measured."),
  links: z
    .array(z.object({ source: z.string(), target: z.string(), value: z.number().nonnegative() }))
    .describe("Weighted directed links. Use consistent source and target names for the same node."),
});
export type SankeyChartProps = z.infer<typeof SankeyChartSchema>;
