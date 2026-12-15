import { z } from "zod/v4";
export const title = z
  .string()
  .trim()
  .min(1)
  .describe("Heading that identifies the measure or dataset.");
export const label = z.string().trim().min(1);
export const positive = z.number().positive();
export const level = z.object({
  price: positive.describe("Quoted price of this level."),
  size: z.number().nonnegative().describe("Quantity resting at this price."),
});
export const target = z.object({
  key: label,
  price: positive,
  analysts: z
    .number()
    .int()
    .nonnegative()
    .describe("Number of analysts behind this target, from the source."),
});
export const day = z.object({
  date: z.iso.date().describe("UTC calendar day, YYYY-MM-DD."),
  count: z.number().int().nonnegative().describe("Events observed on this day."),
});
export const bin = z.object({
  priceLow: z.number(),
  priceHigh: z.number(),
  volume: z.number().nonnegative(),
});
export const pricePoint = z.object({ date: z.iso.date(), price: positive });
