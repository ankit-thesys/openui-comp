"use client";
import { defineComponent } from "@openuidev/react-lang";
import { useContext } from "react";
import { Panel } from "../../components/Panel";
import { SelectionContext } from "../../shared/selection";
import { ArcPicker } from "../../vendor/components/motion/arc-picker";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
} from "../../vendor/components/motion/combobox";
import {
  MultiSelect,
  MultiSelectContent,
  MultiSelectEmpty,
  MultiSelectInput,
  MultiSelectItem,
  MultiSelectList,
  MultiSelectTrigger,
  MultiSelectValue,
} from "../../vendor/components/motion/multi-select";
import { RadioGroup, RadioGroupItem } from "../../vendor/components/motion/radio";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../vendor/components/motion/select";
import { WheelPicker } from "../../vendor/components/motion/wheel-picker";
import { ChoicePickerSchema } from "./schema";
export const ChoicePicker = defineComponent({
  name: "ChoicePicker",
  description: "Choose one of the supplied options. The next turn receives the selection.",
  props: ChoicePickerSchema,
  component: ({ props }) => {
    const emit = useContext(SelectionContext);
    const result = ChoicePickerSchema.safeParse(props);
    if (!result.success) return null;
    const p = result.data;
    const options = [...new Set(p.options)];
    const change = (value: string) => emit?.(p.title, value);
    const control =
      p.style === "search" ? (
        <Combobox onValueChange={change}>
          <ComboboxTrigger>
            <ComboboxInput aria-label={p.title} />
          </ComboboxTrigger>
          <ComboboxContent>
            <ComboboxList ariaLabel={p.title}>
              <ComboboxEmpty>No matches</ComboboxEmpty>
              {options.map((v) => (
                <ComboboxItem key={v} value={v}>
                  {v}
                </ComboboxItem>
              ))}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
      ) : p.style === "multiple" ? (
        <MultiSelect onValueChange={(vs) => change(JSON.stringify(vs))}>
          <MultiSelectTrigger>
            <MultiSelectValue placeholder={p.title} />
            <MultiSelectInput aria-label={p.title} />
          </MultiSelectTrigger>
          <MultiSelectContent>
            <MultiSelectList ariaLabel={p.title}>
              {options.map((v) => (
                <MultiSelectItem key={v} value={v}>
                  {v}
                </MultiSelectItem>
              ))}
              <MultiSelectEmpty>No matches</MultiSelectEmpty>
            </MultiSelectList>
          </MultiSelectContent>
        </MultiSelect>
      ) : p.style === "list" ? (
        <RadioGroup onValueChange={change}>
          {options.map((v) => (
            <RadioGroupItem key={v} value={v} label={v} />
          ))}
        </RadioGroup>
      ) : p.style === "wheel" ? (
        <WheelPicker options={options} onValueChange={change} />
      ) : p.style === "arc" ? (
        <ArcPicker options={options.map((v) => ({ value: v, label: v }))} onValueChange={change} />
      ) : (
        <Select onValueChange={change}>
          <SelectTrigger>
            <SelectValue placeholder={p.title} />
          </SelectTrigger>
          <SelectContent>
            {options.map((v) => (
              <SelectItem key={v} value={v}>
                {v}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      );
    return <Panel title={p.title}>{control}</Panel>;
  },
});
export * from "./schema";
