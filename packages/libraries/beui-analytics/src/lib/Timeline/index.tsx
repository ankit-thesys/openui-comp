"use client";
import { defineComponent, useTriggerAction } from "@openuidev/react-lang";
import { createContext, useContext, useState } from "react";
import { InlineMarkdownRenderer } from "../../components/InlineMarkdownRenderer";
import { markdownText } from "../../components/InlineMarkdownRenderer/markdownText";
import { MarkDownRenderer } from "../../components/MarkDownRenderer";
import { Button } from "../../vendor/components/motion/button";
import { Card, CardContent, CardHeader, CardTitle } from "../../vendor/components/motion/card";
import {
  DateRangePicker,
  DateRangePickerCalendar,
  DateRangePickerContent,
  DateRangePickerGrid,
  DateRangePickerHeader,
  DateRangePickerTrigger,
} from "../../vendor/components/motion/date-range-picker";
import { Timeline as MotionTimeline } from "../../vendor/components/motion/timeline";
import { timelineSchema, type TimelineSelection } from "./schema";

const sameAsTitle = (event: TimelineSelection) =>
  event.title.replace(/[.!?]+$/, "").toLowerCase() ===
  event.detail.replace(/[.!?]+$/, "").toLowerCase();

const Selection = createContext<((event: TimelineSelection) => void) | undefined>(undefined);
export const TimelineSelectionProvider = Selection.Provider;

export const Timeline = defineComponent({
  name: "Timeline",
  description:
    "An interactive chronological sequence of real or proposed milestones. Use for dated project plans, trips and histories. Each card can be selected by pointer or keyboard.",
  props: timelineSchema,
  component: ({ props }) => {
    const [active, setActive] = useState<string>();
    const trigger = useTriggerAction();
    const onSelect = useContext(Selection);
    const result = timelineSchema.safeParse(props);
    if (!result.success) return null;
    const { title, events } = result.data;
    const ordered = events.toSorted((a, b) => a.date.localeCompare(b.date));
    const focused = ordered.find((e) => e.id === active) ?? ordered[0];
    return (
      <Card className="w-full min-w-0">
        <CardHeader>
          <CardTitle>
            <InlineMarkdownRenderer content={title} />
          </CardTitle>
        </CardHeader>
        <MotionTimeline
          aria-label={markdownText(title)}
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
          events={ordered.map((e, index) => ({
            ...e,
            title: <InlineMarkdownRenderer content={e.title} links={false} />,
            media: (
              <p className="flex h-full items-center overflow-hidden p-3 text-sm text-foreground">
                {sameAsTitle(e) ? (
                  <span className="mx-auto text-center text-3xl font-semibold tabular-nums">
                    {new Intl.DateTimeFormat("en", {
                      day: "numeric",
                      month: "short",
                      timeZone: "UTC",
                    }).format(new Date(e.date))}
                  </span>
                ) : (
                  <span className="line-clamp-4">
                    <InlineMarkdownRenderer content={e.detail} links={false} />
                  </span>
                )}
              </p>
            ),
            meta: e.label ? (
              <InlineMarkdownRenderer content={e.label} links={false} />
            ) : (
              index + 1 + " of " + ordered.length
            ),
          }))}
        />
        <CardContent aria-live="polite">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <strong>
              <InlineMarkdownRenderer content={focused.title} />
            </strong>
            <time dateTime={focused.date} className="text-sm text-muted-foreground">
              {focused.date}
            </time>
          </div>
          {!sameAsTitle(focused) && (
            <MarkDownRenderer
              className="mt-1 text-sm text-muted-foreground"
              textMarkdown={focused.detail}
            />
          )}
          <div className="mt-3 flex flex-wrap gap-2">
            <DateRangePicker
              key={focused.id + focused.date}
              mode="single"
              label={"Move " + markdownText(focused.title)}
              value={{ from: focused.date, to: focused.date }}
              onValueChange={(range) => {
                if (range && range.from !== focused.date) {
                  trigger(
                    "Move “" +
                      focused.title +
                      "” in “" +
                      title +
                      "” from " +
                      focused.date +
                      " to " +
                      range.from +
                      ".",
                  );
                }
              }}
              autoFocus
              closeOnSelect
            >
              <DateRangePickerTrigger aria-label="Change date" className="h-8 px-3">
                Change date
              </DateRangePickerTrigger>
              <DateRangePickerContent autoFocus>
                <DateRangePickerCalendar className="w-full rounded-none border-0">
                  <DateRangePickerHeader />
                  <DateRangePickerGrid />
                </DateRangePickerCalendar>
              </DateRangePickerContent>
            </DateRangePicker>
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                trigger("Add a milestone after “" + focused.title + "” in “" + title + "”: ")
              }
            >
              Add milestone
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  },
});

export * from "./schema";
