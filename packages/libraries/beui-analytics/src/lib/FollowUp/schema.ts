import { z } from "zod/v4";
import { heading } from "../../shared/web-fields";
import { draftQuestion } from "../operations";
export const FollowUpSchema = z.object({
  label: heading,
  action: draftQuestion.ref
    .optional()
    .describe("Use @DraftQuestion(text) when the editable question differs from the button label."),
});
export type FollowUpProps = z.infer<typeof FollowUpSchema>;

// The evaluator delivers registered action calls as a plan. Validate the one
// action this control can dispatch, including the same parameter constraints.
export const evaluatedFollowUpSchema = FollowUpSchema.extend({
  action: z
    .object({
      steps: z.tuple([
        z.object({
          type: z.literal("custom_action"),
          name: z.literal(draftQuestion.name),
          params: draftQuestion.params,
        }),
      ]),
    })
    .optional(),
});
