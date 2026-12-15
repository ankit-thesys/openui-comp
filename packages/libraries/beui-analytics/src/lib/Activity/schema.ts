import { z } from "zod/v4";
import { experienceSchema } from "../../experience-state";
export const ActivitySchema = z.object({
  state: experienceSchema.describe(
    "Use the unquoted activityState reference returned by the host. Never invent or edit this value.",
  ),
});
export type ActivityProps = z.infer<typeof ActivitySchema>;
