"use client";
import { defineComponent } from "@openuidev/react-lang";
import { InlineMarkdownRenderer } from "../../components/InlineMarkdownRenderer";
import { markdownText } from "../../components/InlineMarkdownRenderer/markdownText";
import { Panel } from "../../components/Panel";
import { ImageViewer } from "../../vendor/components/motion/morphing-lightbox";
import { ImageGallerySchema } from "./schema";

export const ImageGallery = defineComponent({
  name: "ImageGallery",
  description:
    "Browse and enlarge images from the user or image search, with links back to the source pages.",
  props: ImageGallerySchema,
  component: ({ props }) => {
    const parsed = ImageGallerySchema.safeParse(props);
    if (!parsed.success) return null;
    const p = parsed.data;
    return (
      <Panel title={p.title}>
        <ImageViewer
          label={markdownText(p.title)}
          images={p.images.map((s, i) => ({
            ...s,
            alt: markdownText(s.alt),
            id: String(i),
            width: s.width ?? 640,
            height: s.height ?? 480,
          }))}
        />
        <ul>
          {p.images.map(
            (s, i) =>
              s.page && (
                <li key={i}>
                  <a className="underline" href={s.page} rel="noreferrer" target="_blank">
                    <InlineMarkdownRenderer content={s.alt} links={false} />
                  </a>
                </li>
              ),
          )}
        </ul>
      </Panel>
    );
  },
});
export * from "./schema";
