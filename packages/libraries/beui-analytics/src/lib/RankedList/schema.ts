import { z } from "zod/v4";
import { heading } from "../../shared/web-fields";
export const RankedListSchema = z
  .object({
    title: heading,
    items: z
      .array(z.object({ id: z.string().min(1), label: z.string().min(1) }))
      .min(1)
      .max(64)
      .describe("Initial priority order with a distinct stable ID per row."),
  })
  .refine((p) => new Set(p.items.map((i) => i.id)).size === p.items.length, "Keep row IDs unique.");
export type RankedListProps = z.infer<typeof RankedListSchema>;
