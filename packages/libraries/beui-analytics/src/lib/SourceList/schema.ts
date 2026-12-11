import { z } from "zod/v4";
import { heading, webUrl } from "../../shared/web-fields";

export const SourceListSchema = z.object({
  title: heading,
  sources: z
    .array(z.object({ label: z.string().min(1), url: webUrl }))
    .min(1)
    .max(10)
    .describe("Verified page titles and their exact source URLs."),
});
export type SourceListProps = z.infer<typeof SourceListSchema>;
