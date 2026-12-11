"use client";
import { defineComponent } from "@openuidev/react-lang";
import { useContext } from "react";
import { Panel } from "../../components/Panel";
import { SelectionContext } from "../../shared/selection";
import {
  AvailabilityScheduler,
  type WeekAvailability,
} from "../../vendor/components/motion/availability-scheduler";
import { WeeklyHoursSchema } from "./schema";
export const WeeklyHours = defineComponent({
  name: "WeeklyHours",
  description: "Edit the supplied weekly availability. Edited day and time ranges go back to chat.",
  props: WeeklyHoursSchema,
  component: ({ props }) => {
    const emit = useContext(SelectionContext);
    const result = WeeklyHoursSchema.safeParse(props);
    if (!result.success) return null;
    const p = result.data;
    const week: WeekAvailability = {
      mon: { enabled: false, ranges: [] },
      tue: { enabled: false, ranges: [] },
      wed: { enabled: false, ranges: [] },
      thu: { enabled: false, ranges: [] },
      fri: { enabled: false, ranges: [] },
      sat: { enabled: false, ranges: [] },
      sun: { enabled: false, ranges: [] },
    };
    for (const day of p.days)
      week[day.day] = {
        enabled: !!day.ranges.length,
        ranges: day.ranges.map((r, i) => ({ ...r, id: day.day + i })),
      };
    return (
      <Panel title={p.title}>
        <AvailabilityScheduler
          defaultValue={week}
          onChange={(week) => emit?.(p.title, JSON.stringify(week))}
        />
      </Panel>
    );
  },
});
export * from "./schema";
