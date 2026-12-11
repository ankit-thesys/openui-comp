import { z } from "zod/v4";
import { heading } from "../../shared/web-fields";
export const ReviewQuestionsSchema = z.object({
  title: heading,
  questions: z
    .array(
      z.object({
        question: z.string().min(1),
        options: z.array(z.string().min(1)).min(2),
        multiple: z.boolean(),
        allowCustom: z.boolean(),
      }),
    )
    .min(1)
    .max(12)
    .describe(
      "Actual decision questions and options. Allow multiple selections or free text when useful.",
    ),
});
export type ReviewQuestionsProps = z.infer<typeof ReviewQuestionsSchema>;
