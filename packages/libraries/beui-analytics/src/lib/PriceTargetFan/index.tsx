"use client";
import { markdownText } from "../../components/InlineMarkdownRenderer/markdownText";
import { definePlot } from "../../shared/define-plot";
import { PriceTargetFan as Plot } from "../../vendor/components/charts/price-target-fan";
import { PriceTargetFanSchema } from "./schema";

export const PriceTargetFan = definePlot(
  "PriceTargetFan",
  PriceTargetFanSchema,
  "Compare observed prices against three sourced analyst targets.",
  (p) => {
    const target = (index: number) => ({
      ...p.targets[index],
      key: markdownText(p.targets[index].key),
    });
    return (
      <Plot
        label={markdownText(p.title)}
        current={p.current}
        targets={[target(0), target(1), target(2)]}
        dates={{ horizon: p.horizon && markdownText(p.horizon) }}
        history={p.history}
      />
    );
  },
);
export * from "./schema";
