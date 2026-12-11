import { z } from "zod/v4";
import { heading } from "../../shared/web-fields";
export const PreferenceToggleSchema = z.object({
  title: heading,
  enabled: z.boolean().describe("Initial state supplied by the user or system."),
});
export type PreferenceToggleProps = z.infer<typeof PreferenceToggleSchema>;
