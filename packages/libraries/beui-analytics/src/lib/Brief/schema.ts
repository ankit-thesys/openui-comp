import { z } from "zod/v4";

export const BriefSchema = z.object({
  title: z.string().describe("Specific recommendation or plan name."),
  steps: z.array(z.string()).describe("Concrete steps in the order someone would take them."),
});
export type BriefProps = z.infer<typeof BriefSchema>;
