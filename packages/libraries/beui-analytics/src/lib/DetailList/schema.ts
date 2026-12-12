import { z } from "zod/v4";
import { title } from "../../shared/plot-fields";
export const DetailListSchema = z.object({
  title,
  items: z
    .array(z.object({ title: z.string().min(1), detail: z.string().min(1) }))
    .min(1)
    .describe(
      "Expandable headings and their full Markdown explanations, for example incident notes, FAQs or travel details.",
    ),
});
export type DetailListProps = z.infer<typeof DetailListSchema>;
