"use client";
import { markdownText } from "../../components/InlineMarkdownRenderer/markdownText";
import { definePlot } from "../../shared/define-plot";
import { VolumeProfile as Plot } from "../../vendor/components/charts/volume-profile";
import { VolumeProfileSchema } from "./schema";

export const VolumeProfile = definePlot(
  "VolumeProfile",
  VolumeProfileSchema,
  "Compare executed volume across price intervals.",
  (p) => (
    <Plot
      label={markdownText(p.title)}
      unit={markdownText(p.unit)}
      data={p.bins.map((b) => ({ ...b, id: String(b.priceLow) }))}
    />
  ),
);
export * from "./schema";
