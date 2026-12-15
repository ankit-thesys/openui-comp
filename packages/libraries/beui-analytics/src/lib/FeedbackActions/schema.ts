import { z } from "zod/v4";
import { heading } from "../../shared/web-fields";
export const FeedbackActionsSchema = z.object({
  title: heading,
  actions: z
    .array(
      z.enum([
        "like",
        "bookmark",
        "pin",
        "follow",
        "upvote",
        "clap",
        "reaction",
        "check",
        "comment",
      ]),
    )
    .min(1)
    .max(9)
    .describe(
      "Use comment to collect written feedback for the next turn. Actions appropriate to this item; each appears once. For a poll across alternatives use QuickPoll.",
    ),
  votes: z
    .number()
    .int()
    .nonnegative()
    .optional()
    .describe("Existing upvotes when known. A new vote count begins at zero."),
});
export type FeedbackActionsProps = z.infer<typeof FeedbackActionsSchema>;
