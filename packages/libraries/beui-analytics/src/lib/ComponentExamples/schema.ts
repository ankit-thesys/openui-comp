import { z } from "zod/v4";

export const ComponentExamplesSchema = z.object({
  names: z.array(z.string()).describe("Exact installed beUI slugs from the component dictionary."),
});
export type ComponentExamplesProps = z.infer<typeof ComponentExamplesSchema>;
