"use client";
import { defineComponent } from "@openuidev/react-lang";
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
          label={p.title}
          images={p.images.map((s, i) => ({
            ...s,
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
                    {s.alt}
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
