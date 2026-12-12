import { z } from "zod/v4";

const milestone = z.object({
  id: z
    .string()
    .trim()
    .min(1)
    .describe(
      "Unique stable identifier, such as beta-launch. Keep this ID if the date or wording changes.",
    ),
  date: z.iso
    .date()
    .describe(
      "Calendar date in YYYY-MM-DD format. Use a supplied date, or a proposed date when the person asks you to schedule one.",
    ),
  title: z.string().trim().min(1).describe("Short event name that fits on a card."),
  detail: z
    .string()
    .trim()
    .min(1)
    .describe(
      "Use a supplied detail or repeat the event title if only the date and title were supplied. Preserve exact times and locations.",
    ),
  label: z
    .string()
    .trim()
    .min(1)
    .optional()
    .describe("Optional short context such as a city, owner or phase, when known."),
});
export const timelineSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1)
    .describe("Name of the project, trip or history represented by these events."),
  events: z
    .array(milestone)
    .min(1)
    .refine(
      (events) => new Set(events.map((e) => e.id)).size === events.length,
      "Each milestone needs a unique ID.",
    )
    .describe(
      "Dated milestones in chronological order. Keep separate events on the same date in their intended order.",
    ),
});
export type TimelineSelection = z.infer<typeof milestone>;

export const TimelineSchema = timelineSchema;
export type TimelineProps = z.infer<typeof TimelineSchema>;
