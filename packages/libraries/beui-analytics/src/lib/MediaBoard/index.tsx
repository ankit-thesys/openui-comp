"use client";
import { defineComponent } from "@openuidev/react-lang";
import { useState } from "react";
import { Panel } from "../../components/Panel";
import { AspectRatio, AspectRatioImage } from "../../vendor/components/motion/aspect-ratio";
import { InfiniteMasonry } from "../../vendor/components/motion/infinite-masonry";
import { TiltCard } from "../../vendor/components/motion/tilt-card";
import { MediaBoardSchema } from "./schema";
export const MediaBoard = defineComponent({
  name: "MediaBoard",
  description:
    "Arrange supplied images in a masonry gallery with their aspect ratios, captions and optional credits. Use for a visual board or contact sheet.",
  props: MediaBoardSchema,
  component: ({ props }) => {
    const [limit, setLimit] = useState(12);
    const result = MediaBoardSchema.safeParse(props);
    if (!result.success) return null;
    const p = result.data;
    return (
      <Panel title={p.title}>
        <InfiniteMasonry
          items={p.images.slice(0, limit)}
          getItemKey={(_, i) => i}
          hasMore={limit < p.images.length}
          onLoadMore={() => setLimit((n) => n + 12)}
          renderItem={(img) => {
            const figure = (
              <figure>
                <AspectRatio ratio={img.width / img.height}>
                  <AspectRatioImage
                    src={img.src}
                    alt={img.caption}
                    width={img.width}
                    height={img.height}
                  />
                </AspectRatio>
                <figcaption>
                  {img.page ? (
                    <a href={img.page} target="_blank" rel="noreferrer">
                      {img.caption}
                    </a>
                  ) : (
                    img.caption
                  )}
                </figcaption>
              </figure>
            );
            return p.accent === "tilt" ? (
              <TiltCard max={6} glare={false}>
                {figure}
              </TiltCard>
            ) : (
              figure
            );
          }}
        />
      </Panel>
    );
  },
});
export * from "./schema";
