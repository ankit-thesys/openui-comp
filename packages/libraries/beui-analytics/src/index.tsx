"use client";

import { createLibrary, defineComponent } from "@openuidev/react-lang";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { z } from "zod/v4";
import { withFieldDescriptions } from "./field-descriptions";
import { SegmentFilter } from "./segment-filter";
import { BarChart as Bars } from "./vendor/components/charts/bar-chart";
import { CompositionChart as Composition } from "./vendor/components/charts/composition-chart";
import { DonutChart as Donut } from "./vendor/components/charts/donut-chart";
import { FunnelChart as Funnel } from "./vendor/components/charts/funnel-chart";
import { LineChart as Lines } from "./vendor/components/charts/line-chart";
import { SankeyChart as Sankey } from "./vendor/components/charts/sankey-chart";
import { Sparkline } from "./vendor/components/charts/sparkline";
import { Treemap as Tree } from "./vendor/components/charts/treemap";
import { AnimatedNumber } from "./vendor/components/motion/animated-number";
import { Card, CardContent, CardHeader, CardTitle } from "./vendor/components/motion/card";
import {
  DateRangePickerDropdown,
  type DateRange,
  type DateRangePreset,
} from "./vendor/components/motion/date-range-picker";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./vendor/components/motion/select";
import { Table } from "./vendor/components/motion/table";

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
      <CardHeader>
        <CardTitle as="h3">{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">{children}</CardContent>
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
    title: z.string().describe("Short heading that identifies what is measured."),
    value: z
      .number()
      .nullable()
      .describe("Measured value. Use null for missing data and 0.25 for 25 percent."),
    format: metricFormat.describe("Use number for counts and percent for fractions."),
    comparison: z.string().optional().describe("Optional comparison with its baseline period."),
    trend: z
      .array(z.number())
      .optional()
      .describe("Optional measurements oldest to newest for the sparkline."),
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
          {!!p.trend?.length && <Sparkline data={p.trend} label={p.title + " trend"} height={40} />}
        </>
      )}
    </Panel>
  ),
});
const seriesSchema = z.object({
  title: z.string().describe("Short heading that identifies what is measured."),
  categories: z.array(z.string()).describe("One axis label per observation, in display order."),
  series: z.array(
    z.object({
      name: z.string().describe("Legend label."),
      values: z
        .array(z.number().nullable())
        .describe("One measurement for each axis label. Preserve gaps as null."),
    }),
  ),
  unit: z.string().describe("Unit shared by the data, for example visitors or degrees Celsius."),
});
const palette = ["#2563eb", "#38bdf8", "#0d9488", "#fbbf24"];
function SeriesPanel({ kind, p }: { kind: "line" | "bar"; p: z.infer<typeof seriesSchema> }) {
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
const CompositionChart = defineComponent({
  name: "CompositionChart",
  description:
    "Compare the share of each series across ordered periods. Supply counts; the chart computes percentages within each period.",
  props: z.object({
    title: z.string().describe("Short heading that identifies what is measured."),
    periods: z.array(z.string()).describe("Time labels, oldest to newest."),
    series: z.array(
      z.object({ name: z.string(), values: z.array(z.number().nonnegative().nullable()) }),
    ),
    unit: z.string().describe("Unit shared by the data, for example visitors or degrees Celsius."),
  }),
  component: ({ props: p }) => {
    const series = (p.series ?? [])
      .filter((row) => row?.name && Array.isArray(row.values))
      .map((row, i) => ({
        ...row,
        id: row.name,
        color: palette[i % palette.length],
      }));
    return (
      <Panel title={p.title}>
        {p.periods?.length && series.length ? (
          <Composition
            view="area"
            label={p.title}
            periods={p.periods}
            series={series}
            formatValue={(value) => value.toLocaleString("en-US") + " " + p.unit}
          />
        ) : (
          empty
        )}
      </Panel>
    );
  },
});
const FunnelChart = defineComponent({
  name: "FunnelChart",
  description: "An ordered sequence of nonnegative stage counts.",
  props: z.object({
    title: z.string().describe("Short heading that identifies what is measured."),
    stages: z
      .array(z.object({ label: z.string(), value: z.number().nonnegative() }))
      .describe("Stage names and actual counts, starting with entry into the funnel."),
    unit: z.string().describe("Unit shared by the data, for example visitors or degrees Celsius."),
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
            .map((s) => ({
              ...s,
              id: s.label,
            }))}
        />
      ) : (
        empty
      )}
    </Panel>
  ),
});
const shareSchema = z.object({
  title: z.string().describe("Short heading that identifies what is measured."),
  items: z
    .array(z.object({ label: z.string(), value: z.number().nonnegative() }))
    .describe("Named parts measured in the same unit."),
});
const DonutChart = defineComponent({
  name: "DonutChart",
  description: "Part-to-whole breakdown of a metric",
  props: shareSchema.clone(),
  component: ({ props: p }) => (
    <Panel title={p.title}>
      {p.items?.length ? (
        <Donut
          label={p.title}
          segments={p.items.map((x, i) => ({
            id: x.label,
            name: x.label,
            value: x.value,
            color: palette[i % palette.length],
          }))}
        />
      ) : (
        empty
      )}
    </Panel>
  ),
});
const Treemap = defineComponent({
  name: "Treemap",
  description: "Relative sizes of named totals as interactive tiles",
  props: shareSchema.clone(),
  component: ({ props: p }) => (
    <Panel title={p.title}>
      {p.items?.length ? (
        <Tree
          label={p.title}
          data={p.items.map((x, i) => ({ ...x, id: x.label, color: palette[i % palette.length] }))}
        />
      ) : (
        empty
      )}
    </Panel>
  ),
});
const SankeyChart = defineComponent({
  name: "SankeyChart",
  description: "Weighted flows between named nodes",
  props: z.object({
    title: z.string().describe("Short heading that identifies what is measured."),
    links: z.array(
      z.object({ source: z.string(), target: z.string(), value: z.number().nonnegative() }),
    ),
  }),
  component: ({ props: p }) => {
    const links = p.links ?? [];
    const ids = [...new Set(links.flatMap((l) => [l.source, l.target]))];
    return (
      <Panel title={p.title}>
        {links.length ? (
          <Sankey label={p.title} nodes={ids.map((id) => ({ id, label: id }))} links={links} />
        ) : (
          empty
        )}
      </Panel>
    );
  },
});
const DataTable = defineComponent({
  name: "DataTable",
  description: "Sortable read-only detail rows; supply cells in column order.",
  props: z.object({
    title: z.string().describe("Short heading that identifies what is measured."),
    columns: z.array(z.string()).describe("Column headings in reading order."),
    rows: z
      .array(z.array(z.union([z.string(), z.number()])))
      .describe("One array per observation, with exactly one cell per column."),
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
const panel = z.union([
  Metric.ref,
  LineChart.ref,
  BarChart.ref,
  CompositionChart.ref,
  FunnelChart.ref,
  DonutChart.ref,
  Treemap.ref,
  SankeyChart.ref,
  DataTable.ref,
  FilterBar.ref,
  SegmentFilter.ref,
]);
const Section = defineComponent({
  name: "Section",
  description: "Group related dashboard panels under a question or topic.",
  props: z.object({
    heading: z.string().describe("Short heading that relates these panels."),
    panels: z.array(panel).describe("Related cards in reading order."),
  }),
  component: ({ props, renderNode }) => (
    <section className="col-span-full">
      <h3 className="mb-3 font-semibold">{props.heading}</h3>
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
    Section,
    Metric,
    LineChart,
    BarChart,
    CompositionChart,
    FunnelChart,
    DonutChart,
    Treemap,
    SankeyChart,
    DataTable,
    FilterBar,
    SegmentFilter,
  ].map(withFieldDescriptions),
});
export { promptOptions } from "./prompt-options";
