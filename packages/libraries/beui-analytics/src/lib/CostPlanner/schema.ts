import { z } from "zod/v4";
import { heading } from "../../shared/web-fields";

const line = z
  .object({
    label: heading.max(80).describe("Unique item name. Keep the supplied order and wording."),
    unitPrice: z
      .number()
      .nonnegative()
      .max(100000000)
      .multipleOf(0.01)
      .describe("Price of one unit, with at most two decimal places. Never use a line total here."),
    quantity: z
      .number()
      .int()
      .min(0)
      .max(999)
      .describe("Initial quantity. Use zero for an unselected extra."),
    limit: z
      .number()
      .int()
      .positive()
      .max(999)
      .optional()
      .describe("Optional maximum number available for this item."),
  })
  .refine((row) => row.quantity <= (row.limit ?? 999), "Quantity exceeds the item limit.");
export const CostPlannerSchema = z
  .object({
    title: heading,
    currency: z
      .string()
      .trim()
      .min(1)
      .max(12)
      .describe("Currency code or unit supplied by the user. Use the same unit for all rows."),
    items: z
      .array(line)
      .min(1)
      .max(12)
      .describe(
        "One line per priced item. The component computes totals and allows quantity changes locally.",
      ),
  })
  .refine(
    (p) => new Set(p.items.map((i) => i.label)).size === p.items.length,
    "Use distinct item names.",
  );
export type CostPlannerProps = z.infer<typeof CostPlannerSchema>;
