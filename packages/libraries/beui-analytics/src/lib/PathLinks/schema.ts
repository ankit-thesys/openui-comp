import { z } from "zod/v4";
import { heading, webUrl } from "../../shared/web-fields";
export const PathLinksSchema = z.object({
  title: heading,
  path: z
    .array(z.object({ label: heading, url: webUrl.optional() }))
    .min(1)
    .max(24)
    .describe(
      "Hierarchy in parent-to-child order. Only supply real URLs. The final segment is the current location.",
    ),
});
export type PathLinksProps = z.infer<typeof PathLinksSchema>;
