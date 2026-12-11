import { z } from "zod/v4";
import { heading } from "../../shared/web-fields";

export const RecordBrowserSchema = z.object({
  title: heading,
  records: z
    .array(z.object({ label: heading, detail: z.string().min(1) }))
    .min(1)
    .max(150)
    .describe("Actual records with a short title and the detail to display when selected."),
});
export type RecordBrowserProps = z.infer<typeof RecordBrowserSchema>;
