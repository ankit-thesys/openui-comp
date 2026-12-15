"use client";
import {
  BuiltinActionType,
  defineComponent,
  FormNameContext,
  useFormName,
  useGetFieldValue,
  useIsStreaming,
  useSetDefaultValue,
  useSetFieldValue,
  useTriggerAction,
} from "@openuidev/react-lang";
import { useId, useState } from "react";
import { InlineMarkdownRenderer } from "../../components/InlineMarkdownRenderer";
import { markdownText } from "../../components/InlineMarkdownRenderer/markdownText";
import { Button } from "../../vendor/components/motion/button";
import { Checkbox } from "../../vendor/components/motion/checkbox";
import { DateRangePickerDropdown } from "../../vendor/components/motion/date-range-picker";
import { Input } from "../../vendor/components/motion/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../vendor/components/motion/select";
import { FormSchema, type FormProps } from "./schema";
export * from "./schema";

function Field({ field }: { field: FormProps["fields"][number] }) {
  const formName = useFormName();
  const value = useGetFieldValue()(formName, field.name);
  const set = useSetFieldValue();
  const initial =
    field.initial ?? (field.type === "checkbox" ? false : field.type === "number" ? null : "");
  useSetDefaultValue({
    formName,
    name: field.name,
    componentType: field.type,
    existingValue: value,
    defaultValue: initial,
  });
  const current = value === undefined ? initial : value;
  const change = (next: string | number | boolean | null) =>
    set(formName, field.type, field.name, next, false);
  if (field.type === "date")
    return (
      <div role="group" aria-label={markdownText(field.label)} className="grid gap-1 text-sm">
        <span>
          <InlineMarkdownRenderer content={field.label} links={false} />
        </span>
        <DateRangePickerDropdown
          mode="single"
          placeholder="Choose date"
          value={current ? { from: current, to: current } : null}
          onValueChange={(range) => change(range?.from ?? "")}
          closeOnSelect
        />
      </div>
    );
  if (field.type === "checkbox")
    return (
      <Checkbox
        label={<InlineMarkdownRenderer content={field.label} links={false} />}
        checked={current === true}
        onCheckedChange={(v) => change(v === true)}
      />
    );
  if (field.type === "select")
    return (
      <div className="grid gap-1 text-sm">
        <span>
          <InlineMarkdownRenderer content={field.label} links={false} />
        </span>
        <Select value={String(current ?? "")} onValueChange={change}>
          <SelectTrigger>
            <span className="sr-only">
              <InlineMarkdownRenderer content={field.label} links={false} />:{" "}
            </span>
            <SelectValue
              renderLabel={(text) => <InlineMarkdownRenderer content={text} links={false} />}
              placeholder="Choose…"
            />
          </SelectTrigger>
          <SelectContent>
            {field.options.map((o) => (
              <SelectItem key={o} value={o}>
                <InlineMarkdownRenderer content={o} links={false} />
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    );
  return (
    <Input
      label={<InlineMarkdownRenderer content={field.label} links={false} />}
      type={field.type}
      step={field.type === "number" ? "any" : undefined}
      maxLength={field.type === "text" ? 2000 : undefined}
      required={field.required}
      value={String(current ?? "")}
      onChange={(v) => change(field.type === "number" ? (v === "" ? null : Number(v)) : v)}
    />
  );
}

export const Form = defineComponent({
  name: "Form",
  props: FormSchema,
  description:
    "Group named inputs in one OpenUI form. Submit one scoped snapshot with all field values, including unchanged defaults. Use in chat or on a dashboard.",
  component: ({ props, statementId }) => {
    const id = useId();
    const formName = statementId ?? id;
    const trigger = useTriggerAction();
    const streaming = useIsStreaming();
    const get = useGetFieldValue();
    const [error, setError] = useState("");
    const parsed = FormSchema.safeParse(props);
    if (!parsed.success) return null;
    const { title, fields, submitLabel, intent } = parsed.data;
    return (
      <FormNameContext.Provider value={formName}>
        <form
          aria-label={markdownText(title)}
          className="ba-panel grid gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            const missing = fields.find((field) => {
              const value = get(formName, field.name);
              return (
                field.required &&
                (value == null || value === false || (typeof value === "string" && !value.trim()))
              );
            });
            if (missing) {
              setError("Complete " + missing.label + " before submitting.");
              return;
            }
            setError("");
            trigger(submitLabel, formName, {
              type: BuiltinActionType.ContinueConversation,
              params: { title, intent, fields: fields.map((f) => f.name) },
            });
          }}
        >
          <h3 className="font-semibold">
            <InlineMarkdownRenderer content={title} links={false} />
          </h3>
          {fields.map((field) => (
            <Field key={field.name} field={field} />
          ))}
          {error && (
            <p role="alert">
              <InlineMarkdownRenderer content={error} links={false} />
            </p>
          )}
          <Button type="submit" disabled={streaming}>
            <InlineMarkdownRenderer content={submitLabel} links={false} />
          </Button>
        </form>
      </FormNameContext.Provider>
    );
  },
});
