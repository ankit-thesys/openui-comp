"use client";
import { defineComponent } from "@openuidev/react-lang";
import { useContext } from "react";
import { Panel } from "../../components/Panel";
import { SelectionContext } from "../../shared/selection";
import { DateRangePickerDropdown } from "../../vendor/components/motion/date-range-picker";
import { DateWindowSchema } from "./schema";

export const DateWindow = defineComponent({
  name: "DateWindow",
  description: "Let the reader adjust a real calendar range and retain it for the next step.",
  props: DateWindowSchema,
  component: ({ props }) => {
    const emit = useContext(SelectionContext);
    const result = DateWindowSchema.safeParse(props);
    if (!result.success) return null;
    const p = result.data;
    return (
      <Panel title={p.title}>
        <DateRangePickerDropdown
          defaultValue={{ from: p.from, to: p.to }}
          onValueChange={(range) => emit?.(p.title, JSON.stringify(range))}
        />
      </Panel>
    );
  },
});
export * from "./schema";
