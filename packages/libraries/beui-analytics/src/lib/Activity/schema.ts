import { z } from "zod/v4";
import { experienceSchema } from "../../experience-state";
export const ActivitySchema = z.object({
  state: experienceSchema.describe(
    "Validated activity state returned by the host. Keep the chosen issue, flight, or game round.",
  ),
});
export type ActivityProps = z.infer<typeof ActivitySchema>;
