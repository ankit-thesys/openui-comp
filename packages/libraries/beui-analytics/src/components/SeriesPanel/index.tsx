import { z } from "zod/v4";
import { palette } from "../../shared/chart-colors";
import { seriesSchema } from "../../shared/chart-series";
import { BarChart as Bars } from "../../vendor/components/charts/bar-chart";
import { LineChart as Lines } from "../../vendor/components/charts/line-chart";
import { InlineMarkdownRenderer } from "../InlineMarkdownRenderer";
import { markdownText } from "../InlineMarkdownRenderer/markdownText";
import { Panel, empty } from "../Panel";
export function SeriesPanel({
  kind,
  p,
}: {
  kind: "line" | "bar";
  p: z.infer<typeof seriesSchema>;
}) {
  const Plot = kind === "line" ? Lines : Bars;
  const series = (p.series ?? [])
    .filter((s) => s?.name && Array.isArray(s.values))
    .map((s, i) => ({
      ...s,
      id: s.name,
      name: markdownText(s.name),
      color: palette[i % palette.length],
    }));
  return (
    <Panel title={p.title}>
      {p.categories?.length && series.length ? (
        <>
          <p className="ba-unit">
            <InlineMarkdownRenderer content={p.unit} />
          </p>
          <Plot
            label={markdownText(p.title)}
            categories={p.categories.map(markdownText)}
            series={series}
          />
        </>
      ) : (
        empty
      )}
    </Panel>
  );
}
