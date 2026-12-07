"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { createLibrary, defineComponent } from "@openuidev/react-lang";
import { z } from "zod/v4";
import { AnimatedNumber } from "./vendor/components/motion/animated-number";
import { Card, CardTitle } from "./vendor/components/motion/card";
import { Sparkline } from "./vendor/components/charts/sparkline";
import { LineChart as Lines } from "./vendor/components/charts/line-chart";
import { BarChart as Bars } from "./vendor/components/charts/bar-chart";
import { FunnelChart as Funnel } from "./vendor/components/charts/funnel-chart";
import { Table } from "./vendor/components/motion/table";
import {
  DateRangePickerDropdown,
  type DateRange,
  type DateRangePreset,
} from "./vendor/components/motion/date-range-picker";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "./vendor/components/motion/select";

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
  useEffect(
    () => setDraft(null),
    [host?.value.range.from, host?.value.range.to],
  );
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
          <span className="sr-only">{host.categoryLabel}: </span>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {host.categories.map((item) => (
            <SelectItem key={item} value={item}>
              {item}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card className="ba-panel">
      <CardTitle as="h3">{title}</CardTitle>
      {children}
    </Card>
  );
}
const empty = (
  <p className="ba-empty" role="status">
    No data for this selection.
  </p>
);
const formats = {
  number: new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 }),
  percent: new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 1,
    style: "percent",
  }),
};
const metricFormat = z.enum(["number", "percent"]);
const Metric = defineComponent({
  name: "Metric",
  description:
    "A headline value; percent values are fractions. Supply a comparison label and optional trend samples.",
  props: z.object({
    title: z.string(),
    value: z.number().nullable(),
    format: metricFormat,
    comparison: z.string().optional(),
    trend: z.array(z.number()).optional(),
  }),
  component: ({ props: p }) => (
    <Panel title={p.title}>
      {p.value == null ? (
        empty
      ) : (
        <>
          <AnimatedNumber
            className="ba-number"
            value={p.value}
            format={(n) => formats[p.format ?? "number"].format(n)}
            duration={0.45}
          />
          {p.comparison && <p className="ba-comparison">{p.comparison}</p>}
          {!!p.trend?.length && (
            <Sparkline
              data={p.trend}
              label={p.title + " trend"}
              height={40}
              color="var(--ba-accent)"
            />
          )}
        </>
      )}
    </Panel>
  ),
});
const seriesSchema = z.object({
  title: z.string(),
  categories: z.array(z.string()),
  series: z.array(
    z.object({ name: z.string(), values: z.array(z.number().nullable()) }),
  ),
  unit: z.string(),
});
const palette = ["var(--ba-accent)", "#337986", "#aa6648", "#7b609a"];
function SeriesPanel({
  kind,
  p,
}: {
  kind: "line" | "bar";
  p: z.infer<typeof seriesSchema>;
}) {
  const Plot = kind === "line" ? Lines : Bars;
  const series = (p.series ?? [])
    .filter((s) => s?.name && Array.isArray(s.values))
    .map((s, i) => ({ ...s, id: s.name, color: palette[i % palette.length] }));
  return (
    <Panel title={p.title}>
      {p.categories?.length && series.length ? (
        <>
          <p className="ba-unit">{p.unit}</p>
          <Plot label={p.title} categories={p.categories} series={series} />
        </>
      ) : (
        empty
      )}
    </Panel>
  );
}
const LineChart = defineComponent({
  name: "LineChart",
  description: "Change over ordered time periods.",
  props: seriesSchema.clone(),
  component: ({ props }) => <SeriesPanel kind="line" p={props} />,
});
const BarChart = defineComponent({
  name: "BarChart",
  description: "Compare quantities across named categories.",
  props: seriesSchema.clone(),
  component: ({ props }) => <SeriesPanel kind="bar" p={props} />,
});
const FunnelChart = defineComponent({
  name: "FunnelChart",
  description: "An ordered sequence of nonnegative stage counts.",
  props: z.object({
    title: z.string(),
    stages: z.array(
      z.object({ label: z.string(), value: z.number().nonnegative() }),
    ),
    unit: z.string(),
  }),
  component: ({ props: p }) => (
    <Panel title={p.title}>
      {p.stages?.length ? (
        <Funnel
          label={p.title}
          direction="horizontal"
          unit={p.unit}
          stages={p.stages
            .filter((s) => s?.label)
            .map((s, i) => ({
              ...s,
              id: s.label,
              color: palette[i % palette.length],
            }))}
        />
      ) : (
        empty
      )}
    </Panel>
  ),
});
const DataTable = defineComponent({
  name: "DataTable",
  description: "Sortable read-only detail rows; supply cells in column order.",
  props: z.object({
    title: z.string(),
    columns: z.array(z.string()),
    rows: z.array(z.array(z.union([z.string(), z.number()]))),
  }),
  component: ({ props: p }) => (
    <Panel title={p.title}>
      {p.rows?.length ? (
        <Table<Array<string | number>>
          height={Math.min(300, (p.rows.length + 1) * 42)}
          data={p.rows}
          columns={(p.columns ?? []).map((header, i) => ({
            key: String(i),
            header,
            sortable: true,
            cell: (row) => row[i],
            sortValue: (row) => row[i] ?? "",
          }))}
        />
      ) : (
        empty
      )}
    </Panel>
  ),
});
const FilterBar = defineComponent({
  name: "FilterBar",
  description: "Host-owned date range and category controls.",
  props: z.object({}),
  component: Filters,
});
const Dashboard = defineComponent({
  name: "Dashboard",
  description:
    "Responsive collection of metric, chart, filter and table panels.",
  props: z.object({
    title: z.string(),
    children: z.array(
      z.union([
        Metric.ref,
        LineChart.ref,
        BarChart.ref,
        FunnelChart.ref,
        DataTable.ref,
        FilterBar.ref,
      ]),
    ),
  }),
  component: ({ props, renderNode }) => (
    <section className="ba-board" aria-label={props.title}>
      <h2>{props.title}</h2>
      <div className="ba-grid">{renderNode(props.children)}</div>
    </section>
  ),
});
export const library = createLibrary({
  root: "Dashboard",
  components: [
    Dashboard,
    Metric,
    LineChart,
    BarChart,
    FunnelChart,
    DataTable,
    FilterBar,
  ],
});
