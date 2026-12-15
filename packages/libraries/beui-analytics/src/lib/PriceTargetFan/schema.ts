import { z } from "zod/v4";
import { label, positive, pricePoint, target, title } from "../../shared/plot-fields";
export const PriceTargetFanSchema = z
  .object({
    title,
    current: positive.describe("Observed current price."),
    targets: z
      .array(target)
      .length(3)
      .describe(
        "Exactly three sourced targets, high, mean and low, with unique names, prices and analyst counts.",
      ),
    history: z
      .array(pricePoint)
      .describe(
        "Actual dated prices oldest first. Use an empty list when only targets were supplied.",
      ),
    horizon: label.optional().describe("Supplied forecast horizon label."),
  })
  .refine(
    (p) =>
      new Set(p.targets.map((t) => t.key)).size === 3 &&
      p.targets.every((t, i) => !i || t.price <= p.targets[i - 1].price) &&
      p.history.every((d, i) => !i || d.date > p.history[i - 1].date),
    "Use three ordered, distinct targets and ascending unique history dates.",
  );
export type PriceTargetFanProps = z.infer<typeof PriceTargetFanSchema>;
