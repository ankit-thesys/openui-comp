import { z } from "zod/v4";
import { heading, webUrl } from "../../shared/web-fields";

export const ImageGallerySchema = z.object({
  title: heading,
  images: z
    .array(
      z.object({
        alt: z
          .string()
          .min(1)
          .describe("A concise description of this photo, also used as its caption."),
        src: webUrl,
        page: webUrl.optional().describe("Original page credit for this image."),
        thumbnail: webUrl.optional().describe("Optional fallback from the same image result."),
        width: z.number().int().positive().optional(),
        height: z.number().int().positive().optional(),
      }),
    )
    .min(1)
    .max(12)
    .describe(
      "Direct image URLs and descriptive alt text. Preserve page URLs and dimensions when returned by search.",
    ),
  layout: z
    .enum(["carousel", "grid"])
    .optional()
    .describe(
      "Choose carousel for a requested slideshow of at least two photos with swipe, arrows and zoom. Grid for comparing images side by side. Defaults to carousel for three or more photos.",
    ),
});
export type ImageGalleryProps = z.infer<typeof ImageGallerySchema>;
