import { z } from "zod/v4";
import { heading, webUrl } from "../../shared/web-fields";

export const TeamRosterSchema = z.object({
  title: heading,
  members: z
    .array(z.object({ name: heading, role: z.string().optional(), photo: webUrl.optional() }))
    .min(1)
    .max(100)
    .describe("People in display order; include roles and image links only when supplied."),
});
export type TeamRosterProps = z.infer<typeof TeamRosterSchema>;
