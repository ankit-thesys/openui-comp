import { z } from "zod/v4";
import { label, title } from "../../shared/plot-fields";
export const SparklineSchema = z
  .object({
    title,
    values: z
      .array(z.number().nullable())
      .min(1)
      .describe("Samples in observation order. A null leaves a gap."),
    labels: z.array(label).optional().describe("One inspection label per sample, if supplied."),
  })
  .refine((p) => !p.labels || p.labels.length === p.values.length, "Match labels to samples.");
export type SparklineProps = z.infer<typeof SparklineSchema>;
