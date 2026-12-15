import { z } from "zod/v4";
import { heading } from "../../shared/web-fields";
export const ContextUsageSchema = z.object({
  title: heading,
  limit: z.number().int().positive().describe("Actual token limit for this model or request."),
  segments: z
    .array(z.object({ label: heading, tokens: z.number().int().nonnegative() }))
    .min(1)
    .max(32)
    .describe(
      "Measured token counts by source. Only show figures supplied by the user or telemetry.",
    ),
});
export type ContextUsageProps = z.infer<typeof ContextUsageSchema>;
