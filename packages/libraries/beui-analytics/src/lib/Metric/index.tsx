"use client";
import { defineComponent } from "@openuidev/react-lang";
import { InlineMarkdownRenderer } from "../../components/InlineMarkdownRenderer";
import { markdownText } from "../../components/InlineMarkdownRenderer/markdownText";
import { Panel, empty } from "../../components/Panel";
import { Sparkline } from "../../vendor/components/charts/sparkline";
import { AnimatedBadge } from "../../vendor/components/motion/animated-badge";
import { AnimatedNumber } from "../../vendor/components/motion/animated-number";
import { MetricSchema } from "./schema";
const formats = {
  number: new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 }),
  percent: new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 1,
    style: "percent",
  }),
};
export const Metric = defineComponent({
  name: "Metric",
  description:
    "A headline value; percent values are fractions. Supply a comparison label and optional trend samples.",
  props: MetricSchema,
  component: ({ props: p }) => (
    <Panel title={p.title}>
      {p.accent && <AnimatedBadge status={p.accent}>{p.accent}</AnimatedBadge>}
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
          {p.comparison && (
            <p className="ba-comparison">
              <InlineMarkdownRenderer content={p.comparison} />
            </p>
          )}
          {!!p.trend?.length && (
            <Sparkline data={p.trend} label={markdownText(p.title) + " trend"} height={40} />
          )}
        </>
      )}
    </Panel>
  ),
});
export * from "./schema";
