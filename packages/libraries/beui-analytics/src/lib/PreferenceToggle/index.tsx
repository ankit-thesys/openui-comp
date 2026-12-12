"use client";
import { defineComponent } from "@openuidev/react-lang";
import { useContext, useState } from "react";
import { InlineMarkdownRenderer } from "../../components/InlineMarkdownRenderer";
import { SelectionContext } from "../../shared/selection";
import { Switch } from "../../vendor/components/motion/switch";
import { PreferenceToggleSchema } from "./schema";

export const PreferenceToggle = defineComponent({
  name: "PreferenceToggle",
  description:
    "Offer one named binary preference and keep the changed value available for follow-ups.",
  props: PreferenceToggleSchema,
  component: ({ props }) => {
    const [override, setOverride] = useState<boolean>();
    const emit = useContext(SelectionContext);
    const result = PreferenceToggleSchema.safeParse(props);
    if (!result.success) return null;
    const p = result.data;
    return (
      <Switch
        label={<InlineMarkdownRenderer content={p.title} links={false} />}
        checked={override ?? p.enabled}
        onCheckedChange={(v) => {
          setOverride(v);
          emit?.(p.title, String(v));
        }}
      />
    );
  },
});
export * from "./schema";
