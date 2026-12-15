"use client";

import { createLibrary, defineComponent } from "@openuidev/react-lang";
import { createContext, useContext, useEffect, useState } from "react";
import { z } from "zod/v4";
import { InlineMarkdownRenderer } from "../../components/InlineMarkdownRenderer";
import { markdownText } from "../../components/InlineMarkdownRenderer/markdownText";
import { withFieldDescriptions } from "../../field-descriptions";
import { SegmentFilter } from "../../segment-filter";
import {
  DateRangePickerDropdown,
  type DateRange,
  type DateRangePreset,
} from "../../vendor/components/motion/date-range-picker";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../vendor/components/motion/select";
import { groupsFor } from "../component-groups";
import { dataBlockRefs, dataBlocks } from "../defineComponents";
import { actions, functions } from "../operations";

export interface AnalyticsFilters {
  range: Required<DateRange>;
  category: string;
}
export interface FilterControls {
  value: AnalyticsFilters;
  categories: string[];
  categoryLabel: string;
  presets?: DateRangePreset[];
  onChange: (filters: AnalyticsFilters) => void;
}
const FilterContext = createContext<FilterControls | null>(null);
export const AnalyticsFilterProvider = FilterContext.Provider;

function Filters() {
  const host = useContext(FilterContext);
  const [draft, setDraft] = useState<DateRange | null>(null);
  useEffect(() => setDraft(null), [host?.value.range.from, host?.value.range.to]);
  if (!host) return null;
  return (
    <div className="ba-filters">
      <DateRangePickerDropdown
        value={draft ?? host.value.range}
        presets={host.presets}
        closeOnSelect
        onOpenChange={(open) => {
          if (!open) setDraft(null);
        }}
        onValueChange={(range) => {
          setDraft(range);
          if (range?.to) {
            host.onChange({
              ...host.value,
              range: { from: range.from, to: range.to },
            });
            setDraft(null);
          }
        }}
      />
      <Select
        value={host.value.category}
        onValueChange={(category) => host.onChange({ ...host.value, category })}
      >
        <SelectTrigger>
          <span className="sr-only">{markdownText(host.categoryLabel)}: </span>
          <SelectValue
            renderLabel={(text) => <InlineMarkdownRenderer content={text} links={false} />}
          />
        </SelectTrigger>
        <SelectContent>
          {host.categories.map((item) => (
            <SelectItem key={item} value={item}>
              <InlineMarkdownRenderer content={item} links={false} />
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

const FilterBar = defineComponent({
  name: "FilterBar",
  description: "Host-owned date range and category controls.",
  props: z.object({}),
  component: Filters,
});
const panel = z.union([...dataBlockRefs, FilterBar.ref, SegmentFilter.ref]);
const Section = defineComponent({
  name: "Section",
  description: "Group related dashboard panels under a question or topic.",
  props: z.object({
    heading: z.string().describe("Short heading that relates these panels."),
    panels: z.array(panel).describe("Related cards in reading order."),
  }),
  component: ({ props, renderNode }) => (
    <section className="col-span-full">
      <h3 className="mb-3 font-semibold">
        <InlineMarkdownRenderer content={props.heading} />
      </h3>
      <div className="ba-grid">{renderNode(props.panels)}</div>
    </section>
  ),
});
const Dashboard = defineComponent({
  name: "Dashboard",
  description:
    "Root of the artifact. Arrange related beUI metrics, charts and tables in reading order.",
  props: z.object({
    title: z.string().describe("Name of the dashboard."),
    children: z
      .array(z.union([Section.ref, panel]))
      .describe("Lead with the answer, then supporting panels or labeled sections."),
  }),
  component: ({ props, renderNode }) => (
    <section className="ba-board" aria-label={markdownText(props.title)}>
      <h2>
        <InlineMarkdownRenderer content={props.title} />
      </h2>
      <div className="ba-grid">{renderNode(props.children)}</div>
    </section>
  ),
});
const components = [Dashboard, Section, ...dataBlocks, FilterBar, SegmentFilter].map(
  withFieldDescriptions,
);
export const componentGroups = groupsFor(components);
export const library = createLibrary({
  root: "Dashboard",
  components,
  componentGroups,
  functions,
  actions,
});
export { promptOptions } from "./prompt-options";
