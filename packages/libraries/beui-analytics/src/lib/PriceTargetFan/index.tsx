"use client";
import { definePlot } from "../../shared/define-plot";
import { PriceTargetFan as Plot } from "../../vendor/components/charts/price-target-fan";
import { PriceTargetFanSchema } from "./schema";

export const PriceTargetFan = definePlot(
  "PriceTargetFan",
  PriceTargetFanSchema,
  "Compare observed prices against three sourced analyst targets.",
  (p) => (
    <Plot
      label={p.title}
      current={p.current}
      targets={[p.targets[0], p.targets[1], p.targets[2]]}
      dates={{ horizon: p.horizon }}
      history={p.history}
    />
  ),
);
export * from "./schema";
