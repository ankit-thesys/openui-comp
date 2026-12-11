import { z } from "zod/v4";

export const StayComparisonSchema = z.object({
  city: z.string().describe("Destination city for all options."),
  options: z
    .array(
      z.object({
        name: z.string().describe("Neighborhood or accommodation style."),
        bestFor: z.string().describe("Traveler preference that fits this option."),
        tradeoff: z.string().describe("Practical compromise such as distance, noise or access."),
      }),
    )
    .describe(
      "Two or three distinct choices. Include live prices only if verified by a separate host tool.",
    ),
});
export type StayComparisonProps = z.infer<typeof StayComparisonSchema>;
