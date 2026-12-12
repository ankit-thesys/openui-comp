"use client";
import { defineComponent } from "@openuidev/react-lang";
import { markdownText } from "../../components/InlineMarkdownRenderer/markdownText";
import { Panel } from "../../components/Panel";
import { BeforeAfterSlider } from "../../vendor/components/motion/before-after-slider";
import { ImageComparisonSchema } from "./schema";

export const ImageComparison = defineComponent({
  name: "ImageComparison",
  description: "Drag the divider to compare two supplied images of the same scene.",
  props: ImageComparisonSchema,
  component: ({ props }) => {
    const parsed = ImageComparisonSchema.safeParse(props);
    if (!parsed.success) return null;
    const p = parsed.data;
    return (
      <Panel title={p.title}>
        <BeforeAfterSlider
          before={
            <img
              src={p.before}
              alt={markdownText(p.beforeLabel)}
              className="size-full object-cover"
            />
          }
          after={
            <img
              src={p.after}
              alt={markdownText(p.afterLabel)}
              className="size-full object-cover"
            />
          }
        />
      </Panel>
    );
  },
});
export * from "./schema";
