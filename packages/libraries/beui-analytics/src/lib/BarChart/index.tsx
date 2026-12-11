"use client";
import { defineComponent } from "@openuidev/react-lang";
import { SeriesPanel } from "../../components/SeriesPanel";
import { BarChartSchema } from "./schema";
export const BarChart = defineComponent({
  name: "BarChart",
  description: "Compare quantities across named categories.",
  props: BarChartSchema,
  component: ({ props }) => <SeriesPanel kind="bar" p={props} />,
});
export * from "./schema";
