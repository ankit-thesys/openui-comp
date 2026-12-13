"use client";
import { defineComponent } from "@openuidev/react-lang";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  GalleryHorizontal,
  LayoutGrid,
} from "lucide-react";
import { useRef, useState } from "react";
import { InlineMarkdownRenderer } from "../../components/InlineMarkdownRenderer";
import { markdownText } from "../../components/InlineMarkdownRenderer/markdownText";
import { Panel } from "../../components/Panel";
import { Button } from "../../vendor/components/motion/button";
import { CylinderCarousel } from "../../vendor/components/motion/cylinder-carousel";
import {
  ImageViewer,
  ImageViewerContent,
  ImageViewerGallery,
  ImageViewerThumbnail,
} from "../../vendor/components/motion/morphing-lightbox";
import { ImageGallerySchema, type ImageGalleryProps } from "./schema";

type Photo = ImageGalleryProps["images"][number];

function Credit({ photo }: { photo: Photo }) {
  return (
    <div className="min-w-0 text-sm">
      <div className="line-clamp-2 break-words">
        <InlineMarkdownRenderer content={photo.alt} links={false} />
      </div>
      {photo.page && (
        <a
          className="inline-flex max-w-full items-center gap-1 text-xs text-muted-foreground hover:text-foreground hover:underline"
          href={photo.page}
          rel="noopener noreferrer"
          target="_blank"
        >
          <span className="truncate">{new URL(photo.page).hostname.replace(/^www\./, "")}</span>
          <ArrowUpRight size={13} aria-hidden="true" />
        </a>
      )}
    </div>
  );
}

function Gallery({ title, images, layout }: ImageGalleryProps) {
  const controls = useRef<{ rollBy: (steps: number) => void }>(null);
  const [view, setView] = useState(layout ?? (images.length >= 3 ? "carousel" : "grid"));
  const [index, setIndex] = useState(0);
  const [failed, setFailed] = useState<Set<string>>(() => new Set());
  const photos = images.flatMap((photo, i) => {
    const src = failed.has(photo.src) ? photo.thumbnail : photo.src;
    return src && !failed.has(src) ? [{ ...photo, src, id: String(i) }] : [];
  });
  if (!photos.length)
    return (
      <Panel title={title}>
        <p role="status">Photos could not load.</p>
        {images.map((photo, i) => (
          <Credit key={i} photo={photo} />
        ))}
      </Panel>
    );
  const active = Math.min(index, photos.length - 1);
  const canSlide = photos.length >= 3;
  const carousel = canSlide && view === "carousel";
  function thumbnail(photo: (typeof photos)[number], i: number) {
    return (
      <ImageViewerThumbnail
        imageId={photo.id}
        tabIndex={carousel && i !== active ? -1 : 0}
        aria-hidden={carousel && i !== active ? true : undefined}
        className="block aspect-[3/2] w-full cursor-zoom-in"
        imageClassName="h-full object-cover"
        onErrorCapture={() => setFailed((prev) => new Set(prev).add(photo.src))}
      />
    );
  }
  return (
    <Panel title={title}>
      <ImageViewer
        label={markdownText(title)}
        images={photos.map((photo) => ({
          ...photo,
          alt: markdownText(photo.alt),
          width: photo.width ?? 640,
          height: photo.height ?? 480,
        }))}
        renderCaption={(photo) => <Credit photo={images[Number(photo.id)]} />}
      >
        {carousel ? (
          <>
            <CylinderCarousel
              key={photos.map((p) => p.id).join(",")}
              label={markdownText(title)}
              horizontalWheelOnly
              controlsRef={controls}
              defaultIndex={active}
              onIndexChange={setIndex}
              variant="convex"
              visibleItems={1}
              itemSize={900}
              arc={0}
              minScale={0.86}
              dragSpeed={1}
              height="auto"
              className="aspect-[2.88] touch-pan-y overflow-hidden rounded-2xl"
            >
              {photos.map((photo, i) => (
                <div key={photo.id} className="mx-auto flex h-full w-[79%] items-center">
                  {thumbnail(photo, i)}
                </div>
              ))}
            </CylinderCarousel>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0 flex-[1_1_14rem]" aria-live="polite">
                <Credit photo={photos[active]} />
              </div>
              <div className="flex items-center gap-2">
                <Button
                  size="icon"
                  variant="outline"
                  aria-label="Previous photo"
                  onClick={() => controls.current?.rollBy(-1)}
                >
                  <ChevronLeft size={16} />
                </Button>
                <span className="text-xs tabular-nums" role="status">
                  {active + 1} / {photos.length}
                </span>
                <Button
                  size="icon"
                  variant="outline"
                  aria-label="Next photo"
                  onClick={() => controls.current?.rollBy(1)}
                >
                  <ChevronRight size={16} />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label="Show photo grid"
                  title="Show photo grid"
                  onClick={() => setView("grid")}
                >
                  <LayoutGrid size={16} />
                </Button>
              </div>
            </div>
          </>
        ) : (
          <>
            <ImageViewerGallery
              className={
                photos.length === 1
                  ? "grid-cols-1 sm:grid-cols-1"
                  : photos.length === 2
                    ? "sm:grid-cols-2"
                    : undefined
              }
            >
              {photos.map((photo, i) => (
                <figure key={photo.id} className="min-w-0 space-y-2">
                  {thumbnail(photo, i)}
                  <figcaption>
                    <Credit photo={photo} />
                  </figcaption>
                </figure>
              ))}
            </ImageViewerGallery>
            {canSlide && (
              <Button size="sm" variant="outline" onClick={() => setView("carousel")}>
                <GalleryHorizontal size={16} />
                Show carousel
              </Button>
            )}
          </>
        )}
        <ImageViewerContent />
      </ImageViewer>
    </Panel>
  );
}

export const ImageGallery = defineComponent({
  name: "ImageGallery",
  description:
    "Browse a photo tour in a swipeable carousel or compare pictures in a grid. Includes zoom and a linked source for each photo.",
  props: ImageGallerySchema,
  component: ({ props }) => {
    const parsed = ImageGallerySchema.safeParse(props);
    return parsed.success ? (
      <Gallery
        key={JSON.stringify([parsed.data.layout, parsed.data.images.map((s) => s.src)])}
        {...parsed.data}
      />
    ) : null;
  },
});
export * from "./schema";
