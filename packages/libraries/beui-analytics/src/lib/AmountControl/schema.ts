import { z } from "zod/v4";
import { heading } from "../../shared/web-fields";
export const AmountControlSchema = z
  .object({
    title: heading,
    min: z.number().describe("Minimum permitted value."),
    max: z.number().describe("Maximum permitted value above the minimum."),
    initial: z.number().describe("Starting value within the bounds."),
    step: z.number().positive().describe("Increment between values."),
    unit: z.string().describe("Unit displayed alongside the chosen value."),
    style: z
      .enum(["slider", "stepper"])
      .optional()
      .describe("Use stepper for discrete quantities such as guest counts."),
  })
  .refine(
    (p) => p.max > p.min && p.initial >= p.min && p.initial <= p.max,
    "Choose a starting value inside an increasing range.",
  );
export type AmountControlProps = z.infer<typeof AmountControlSchema>;
