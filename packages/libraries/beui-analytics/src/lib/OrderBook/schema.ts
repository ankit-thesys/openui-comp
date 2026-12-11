import { z } from "zod/v4";
import { label, level, title } from "../../shared/plot-fields";
export const OrderBookSchema = z.object({
  title,
  bids: z.array(level).describe("Buy orders with price and size."),
  asks: z.array(level).describe("Sell orders with price and size."),
  baseSymbol: label.describe("Asset being traded."),
  quoteSymbol: label.describe("Unit in which its price is quoted."),
});
export type OrderBookProps = z.infer<typeof OrderBookSchema>;
