import { z } from "zod/v4";
import { bin, label, title } from "../../shared/plot-fields";
export const VolumeProfileSchema = z
  .object({
    title,
    unit: label.describe("Unit of executed volume."),
    bins: z
      .array(bin)
      .min(1)
      .describe("Non-overlapping price intervals with the executed volume in each interval."),
  })
  .refine(
    (p) =>
      [...p.bins]
        .sort((a, b) => a.priceLow - b.priceLow)
        .every(
          (b, i, bins) => b.priceHigh > b.priceLow && (!i || b.priceLow >= bins[i - 1].priceHigh),
        ),
    "Use increasing, non-overlapping price ranges.",
  );
export type VolumeProfileProps = z.infer<typeof VolumeProfileSchema>;
