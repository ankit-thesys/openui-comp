import { z } from "zod/v4";
import { heading } from "../../shared/web-fields";
const time = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/)
  .describe("Time in HH:mm format.");
export const WeeklyHoursSchema = z
  .object({
    title: heading,
    days: z
      .array(
        z.object({
          day: z.enum(["mon", "tue", "wed", "thu", "fri", "sat", "sun"]),
          ranges: z.array(
            z
              .object({ start: time, end: time })
              .refine((r) => r.end > r.start, "End must follow start."),
          ),
        }),
      )
      .max(7)
      .describe(
        "One entry per available weekday with local 24-hour intervals. Omitted days start unavailable.",
      ),
  })
  .refine(
    (p) => new Set(p.days.map((d) => d.day)).size === p.days.length,
    "Supply each weekday once.",
  );
export type WeeklyHoursProps = z.infer<typeof WeeklyHoursSchema>;
