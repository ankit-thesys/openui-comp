import { z } from "zod/v4";
import { heading } from "../../shared/web-fields";

export const FileBrowserSchema = z.object({
  title: heading,
  folders: z
    .array(
      z.object({
        name: heading,
        files: z
          .array(z.object({ name: heading, text: z.string().max(40000) }))
          .min(1)
          .max(60),
      }),
    )
    .min(1)
    .max(30)
    .describe(
      "Named folders containing filenames and their actual text. No filesystem paths are read.",
    ),
});
export type FileBrowserProps = z.infer<typeof FileBrowserSchema>;
