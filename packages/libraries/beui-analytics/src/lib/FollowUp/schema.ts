import { z } from "zod/v4";
import { heading } from "../../shared/web-fields";
import { applyChoice, draftQuestion } from "../operations";
export const FollowUpSchema = z.object({
  label: heading,
  action: z
    .union([draftQuestion.ref, applyChoice.ref])
    .optional()
    .describe(
      "Use @DraftQuestion(text) to fill the composer or @ApplyChoice(field,value) to start an agent turn updating the active dashboard on click.",
    ),
});
export type FollowUpProps = z.infer<typeof FollowUpSchema>;

// The evaluator delivers registered action calls as a plan. Validate the one
// action this control can dispatch, including the same parameter constraints.
export const evaluatedFollowUpSchema = FollowUpSchema.extend({
  action: z
    .object({
      steps: z.tuple([
        z.discriminatedUnion("name", [
          z.object({
            type: z.literal("custom_action"),
            name: z.literal(draftQuestion.name),
            params: draftQuestion.params,
          }),
          z.object({
            type: z.literal("custom_action"),
            name: z.literal(applyChoice.name),
            params: applyChoice.params,
          }),
        ]),
      ]),
    })
    .optional(),
});
