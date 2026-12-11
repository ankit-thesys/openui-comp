"use client";
import { defineComponent, isReactiveAssign, reactive, useStateField } from "@openuidev/react-lang";
import { z } from "zod/v4";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./vendor/components/motion/select";

export const SegmentFilter = defineComponent({
  name: "SegmentFilter",
  description:
    "A single-choice filter backed by OpenUI state. Pass its $variable to the relevant queries so changing the selection updates all related panels.",
  props: z.object({
    label: z.string().describe("Visible name of the dimension, such as Channel."),
    value: reactive(
      z
        .string()
        .describe(
          "The $variable holding the selected option. Initialize it to an exact value from options.",
        ),
    ),
    options: z
      .array(z.string())
      .min(1)
      .describe(
        "Allowed data-tool argument values in display order, including the initial selection.",
      ),
  }),
  component: ({ props }) => {
    const field = useStateField(
      isReactiveAssign(props.value) ? props.value.target : props.label,
      props.value,
    );
    const options = [...new Set(props.options ?? [])];
    return (
      <div className="col-span-full flex flex-wrap items-center gap-3">
        <span className="text-sm font-medium">{props.label}</span>
        <Select value={field.value} onValueChange={field.setValue}>
          <SelectTrigger>
            <span className="sr-only">{props.label}: </span>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {options.map((o) => (
              <SelectItem key={o} value={o}>
                {o}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    );
  },
});
