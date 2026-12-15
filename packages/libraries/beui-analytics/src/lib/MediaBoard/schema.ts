import { z } from "zod/v4";
import { heading, webUrl } from "../../shared/web-fields";

export const MediaBoardSchema = z.object({
  title: heading,
  images: z
    .array(
      z.object({
        caption: heading,
        src: webUrl,
        width: z.number().int().positive(),
        height: z.number().int().positive(),
        page: webUrl.optional(),
      }),
    )
    .min(1)
    .max(100)
    .describe(
      "Supplied image URLs, captions and pixel dimensions. Credit the source page when known.",
    ),
  accent: z
    .enum(["flat", "tilt"])
    .optional()
    .describe("Optional pointer tilt for a requested interactive photo board. Default flat."),
});
export type MediaBoardProps = z.infer<typeof MediaBoardSchema>;
