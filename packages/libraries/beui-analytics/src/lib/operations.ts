import { defineAction, defineFunction } from "@openuidev/react-lang";
import { z } from "zod/v4";
export const draftQuestion = defineAction({
  name: "DraftQuestion",
  description: "Put the supplied follow-up in the chat composer for review.",
  params: z.object({
    text: z
      .string()
      .trim()
      .min(1)
      .max(3500)
      .describe("Editable question to place in the composer."),
  }),
});
export const shareOf = defineFunction({
  name: "ShareOf",
  description:
    "Divide a part by the total to produce a fraction for a percent Metric. A zero denominator yields null.",
  params: z.object({ part: z.number(), total: z.number() }),
  returns: z.number().nullable(),
  fn: ({ part, total }) => (total === 0 ? null : part / total),
});
export const remainingCount = defineFunction({
  name: "RemainingCount",
  description:
    "Subtract the completed count from the total. Both are nonnegative counts; an inconsistent or missing count yields null.",
  params: z.object({
    total: z.number().int().nonnegative(),
    completed: z.number().int().nonnegative(),
  }),
  returns: z.number().nullable(),
  fn: ({ total, completed }) => (completed <= total ? total - completed : null),
});
export const functions = [shareOf, remainingCount];
