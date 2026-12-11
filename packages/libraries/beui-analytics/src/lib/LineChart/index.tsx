"use client";
import { defineComponent } from "@openuidev/react-lang";
import { SeriesPanel } from "../../components/SeriesPanel";
import { LineChartSchema } from "./schema";
export const LineChart = defineComponent({
  name: "LineChart",
  description: "Change over ordered time periods.",
  props: LineChartSchema,
  component: ({ props }) => <SeriesPanel kind="line" p={props} />,
});
export * from "./schema";
