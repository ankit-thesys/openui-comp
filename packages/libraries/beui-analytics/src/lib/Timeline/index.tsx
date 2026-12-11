"use client";
import { defineComponent } from "@openuidev/react-lang";
import { createContext, useContext, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../../vendor/components/motion/card";
import { Timeline as MotionTimeline } from "../../vendor/components/motion/timeline";
import { timelineSchema, type TimelineSelection } from "./schema";

const Selection = createContext<((event: TimelineSelection) => void) | undefined>(undefined);
export const TimelineSelectionProvider = Selection.Provider;

export const Timeline = defineComponent({
  name: "Timeline",
  description:
    "An interactive chronological sequence of real or proposed milestones. Use for dated project plans, trips and histories. Each card can be selected by pointer or keyboard.",
  props: timelineSchema,
  component: ({ props }) => {
    const [active, setActive] = useState<string>();
    const onSelect = useContext(Selection);
    const result = timelineSchema.safeParse(props);
    if (!result.success) return null;
    const { title, events } = result.data;
    const ordered = events.toSorted((a, b) => a.date.localeCompare(b.date));
    const focused = ordered.find((e) => e.id === active) ?? ordered[0];
    return (
      <Card className="w-full min-w-0">
        <CardHeader>
          <CardTitle>{title}</CardTitle>
        </CardHeader>
        <MotionTimeline
          aria-label={title}
          value={focused.id}
          itemWidth={200}
          height={340}
          onValueChange={(id) => {
            const event = ordered.find((e) => e.id === id);
            if (event) {
              setActive(id);
              onSelect?.(event);
            }
          }}
          events={ordered.map((e) => ({
            ...e,
            media: (
              <p className="flex h-full items-center overflow-hidden p-3 text-sm text-foreground">
                <span className="line-clamp-4">{e.detail}</span>
              </p>
            ),
            meta: e.label,
          }))}
        />
        <CardContent aria-live="polite">
          <strong>{focused.title}</strong>
          <p className="mt-1 text-sm text-muted-foreground">{focused.detail}</p>
        </CardContent>
      </Card>
    );
  },
});

export * from "./schema";
