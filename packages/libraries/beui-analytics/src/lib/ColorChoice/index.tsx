"use client";
import { defineComponent } from "@openuidev/react-lang";
import { useContext, useState } from "react";
import { markdownText } from "../../components/InlineMarkdownRenderer/markdownText";
import { Panel } from "../../components/Panel";
import { SelectionContext } from "../../shared/selection";
import {
  ColorPicker,
  ColorPickerArea,
  ColorPickerHexInput,
  ColorPickerHue,
} from "../../vendor/components/motion/color-picker";
import {
  ColorSelector,
  ColorSelectorItem,
  ColorSelectorList,
} from "../../vendor/components/motion/color-selector";
import type { ColorChoiceProps } from "./schema";
import { ColorChoiceSchema } from "./schema";
function Editor({ p, change }: { p: ColorChoiceProps; change: (hex: string) => void }) {
  const [hex, setHex] = useState(p.initial);
  const select = (v: string) => {
    setHex(v);
    change(v);
  };
  return (
    <>
      {p.swatches.length > 0 && (
        <ColorSelector value={hex} onValueChange={select}>
          <ColorSelectorList>
            {p.swatches.map((s) => (
              <ColorSelectorItem
                key={s.hex}
                value={s.hex}
                color={s.hex}
                label={markdownText(s.label)}
              />
            ))}
          </ColorSelectorList>
        </ColorSelector>
      )}
      <ColorPicker value={hex} onValueChange={setHex} onValueCommit={change}>
        <ColorPickerArea />
        <ColorPickerHue />
        <ColorPickerHexInput />
      </ColorPicker>
    </>
  );
}
export const ColorChoice = defineComponent({
  name: "ColorChoice",
  description: "Choose one of the supplied named colors or fine-tune a supplied starting color.",
  props: ColorChoiceSchema,
  component: ({ props }) => {
    const emit = useContext(SelectionContext);
    const parsed = ColorChoiceSchema.safeParse(props);
    if (!parsed.success) return null;
    const p = parsed.data;
    return (
      <Panel title={p.title}>
        <Editor p={p} change={(v) => emit?.(p.title, v)} />
      </Panel>
    );
  },
});
export * from "./schema";
