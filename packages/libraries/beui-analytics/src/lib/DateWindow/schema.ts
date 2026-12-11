import { z } from "zod/v4";
import { heading } from "../../shared/web-fields";
export const DateWindowSchema = z
  .object({
    title: heading,
    from: z.iso.date().describe("Start date, YYYY-MM-DD."),
    to: z.iso.date().describe("Inclusive end date on or after the start."),
  })
  .refine((p) => p.to >= p.from, "End date must follow the start date.");
export type DateWindowProps = z.infer<typeof DateWindowSchema>;
