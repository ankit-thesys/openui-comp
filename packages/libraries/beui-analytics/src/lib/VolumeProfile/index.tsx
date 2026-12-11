"use client";
import { definePlot } from "../../shared/define-plot";
import { VolumeProfile as Plot } from "../../vendor/components/charts/volume-profile";
import { VolumeProfileSchema } from "./schema";

export const VolumeProfile = definePlot(
  "VolumeProfile",
  VolumeProfileSchema,
  "Compare executed volume across price intervals.",
  (p) => (
    <Plot
      label={p.title}
      unit={p.unit}
      data={p.bins.map((b) => ({ ...b, id: String(b.priceLow) }))}
    />
  ),
);
export * from "./schema";
