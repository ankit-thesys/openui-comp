import { z } from "zod/v4";
import { heading, webUrl } from "../../shared/web-fields";

export const ImageGallerySchema = z.object({
  title: heading,
  images: z
    .array(
      z.object({
        alt: z.string().min(1),
        src: webUrl,
        page: webUrl.optional(),
        width: z.number().int().positive().optional(),
        height: z.number().int().positive().optional(),
      }),
    )
    .min(1)
    .max(12)
    .describe(
      "Direct image URLs and descriptive alt text. Preserve page URLs and dimensions when returned by search.",
    ),
});
export type ImageGalleryProps = z.infer<typeof ImageGallerySchema>;
