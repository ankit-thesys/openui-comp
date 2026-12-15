"use client";
import { defineComponent } from "@openuidev/react-lang";
import { useContext, useState } from "react";
import { InlineMarkdownRenderer } from "../../components/InlineMarkdownRenderer";
import { markdownText } from "../../components/InlineMarkdownRenderer/markdownText";
import { Panel } from "../../components/Panel";
import { SelectionContext } from "../../shared/selection";
import {
  AdaptiveStepper,
  AdaptiveStepperDecrement,
  AdaptiveStepperIncrement,
  AdaptiveStepperValue,
} from "../../vendor/components/motion/adaptive-stepper";
import { RangeSlider } from "../../vendor/components/motion/range-slider";
import { AmountControlSchema } from "./schema";

export const AmountControl = defineComponent({
  name: "AmountControl",
  description:
    "Adjust a numeric quantity within the supplied bounds and use the current value in a follow-up.",
  props: AmountControlSchema,
  component: ({ props }) => {
    const [changed, setChanged] = useState<number>();
    const emit = useContext(SelectionContext);
    const result = AmountControlSchema.safeParse(props);
    if (!result.success) return null;
    const p = result.data;
    const value = changed ?? p.initial;
    const change = (v: number) => {
      setChanged(v);
      emit?.(p.title, v + " " + p.unit);
    };
    return (
      <Panel title={p.title}>
        <output>
          {value} <InlineMarkdownRenderer content={p.unit} links={false} />
        </output>
        {p.style === "stepper" ? (
          <AdaptiveStepper
            aria-label={markdownText(p.title)}
            min={p.min}
            max={p.max}
            step={p.step}
            value={value}
            onValueChange={change}
          >
            <AdaptiveStepperDecrement />
            <AdaptiveStepperValue />
            <AdaptiveStepperIncrement />
          </AdaptiveStepper>
        ) : (
          <RangeSlider
            aria-label={markdownText(p.title)}
            min={p.min}
            max={p.max}
            value={value}
            step={p.step}
            onValueChange={change}
          />
        )}
      </Panel>
    );
  },
});
export * from "./schema";
