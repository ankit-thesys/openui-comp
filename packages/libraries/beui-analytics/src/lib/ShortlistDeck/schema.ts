import { z } from "zod/v4";
import { heading } from "../../shared/web-fields";

export const ShortlistDeckSchema = z
  .object({
    title: heading,
    cards: z
      .array(
        z.object({ id: z.string().min(1), label: z.string().min(1), detail: z.string().min(1) }),
      )
      .min(1)
      .max(30)
      .describe(
        "Actual options in review order with distinct stable IDs, names and decision-relevant details.",
      ),
  })
  .refine(
    (p) => new Set(p.cards.map((c) => c.id)).size === p.cards.length,
    "Keep card IDs unique.",
  );
export type ShortlistDeckProps = z.infer<typeof ShortlistDeckSchema>;
