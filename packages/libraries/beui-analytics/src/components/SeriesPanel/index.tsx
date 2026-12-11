import { z } from "zod/v4";
import { palette } from "../../shared/chart-colors";
import { seriesSchema } from "../../shared/chart-series";
import { BarChart as Bars } from "../../vendor/components/charts/bar-chart";
import { LineChart as Lines } from "../../vendor/components/charts/line-chart";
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
