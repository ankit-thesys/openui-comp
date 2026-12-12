"use client";
import { defineComponent } from "@openuidev/react-lang";
import { useState } from "react";
import { MarkDownRenderer } from "../../components/MarkDownRenderer";
import { BottomSheet } from "../../vendor/components/motion/bottom-sheet";
import { Button } from "../../vendor/components/motion/button";
import {
  CenterMorphModal,
  CenterMorphModalContent,
  CenterMorphModalTrigger,
} from "../../vendor/components/motion/center-morph-modal";
import { Drawer } from "../../vendor/components/motion/drawer";
import { MorphingModal } from "../../vendor/components/motion/morphing-modal";
import { Popover, PopoverContent, PopoverTrigger } from "../../vendor/components/motion/popover";
import { DetailsPanelSchema } from "./schema";

export const DetailsPanel = defineComponent({
  name: "DetailsPanel",
  description:
    "Open longer supporting material on demand. Choose a drawer, sheet, dialog, or popover for the reading context.",
  props: DetailsPanelSchema,
  component: ({ props }) => {
    const [open, setOpen] = useState(false);
    const result = DetailsPanelSchema.safeParse(props);
    if (!result.success) return null;
    const p = result.data;
    const trigger = (
      <Button variant="outline" onClick={() => setOpen(true)}>
        {p.title}
      </Button>
    );
    const content = (
      <div className="space-y-2 p-4">
        <h3>{p.title}</h3>
        <MarkDownRenderer textMarkdown={p.text} />
        <Button onClick={() => setOpen(false)}>Close</Button>
      </div>
    );
    if (p.style === "popover")
      return (
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger>
            <Button variant="outline">{p.title}</Button>
          </PopoverTrigger>
          <PopoverContent>{content}</PopoverContent>
        </Popover>
      );
    if (p.style === "center")
      return (
        <CenterMorphModal open={open} onOpenChange={setOpen}>
          <CenterMorphModalTrigger>
            <Button>{p.title}</Button>
          </CenterMorphModalTrigger>
          <CenterMorphModalContent ariaLabel={p.title}>{content}</CenterMorphModalContent>
        </CenterMorphModal>
      );
    return (
      <div>
        {trigger}
        {p.style === "drawer" ? (
          <Drawer ariaLabel={p.title} open={open} onOpenChange={setOpen}>
            {content}
          </Drawer>
        ) : p.style === "sheet" ? (
          <BottomSheet title={p.title} open={open} onOpenChange={setOpen}>
            {content}
          </BottomSheet>
        ) : (
          <MorphingModal
            viewId={open ? "details" : null}
            onClose={() => setOpen(false)}
            ariaLabel={p.title}
          >
            {content}
          </MorphingModal>
        )}
      </div>
    );
  },
});
export * from "./schema";
