import { z } from "zod/v4";
import { heading } from "../../shared/web-fields";

export const QuickPollSchema = z
  .object({
    title: heading,
    choices: z
      .array(z.object({ label: z.string().min(1), votes: z.number().int().nonnegative() }))
      .min(2)
      .max(12)
      .describe("Labels and existing counts. Start each at zero for a new poll."),
  })
  .refine(
    (p) => new Set(p.choices.map((i) => i.label)).size === p.choices.length,
    "Give each choice a distinct label.",
  );
export type QuickPollProps = z.infer<typeof QuickPollSchema>;
