import { z } from "zod/v4";

export const cabin = {
  columns: ["A", "B", "C", "", "D", "E", "F"],
  sections: [
    { from: 1, to: 2, type: "extra-legroom" as const, price: 450 },
    { from: 3, to: 5, type: "standard" as const, price: 0 },
  ],
};
const seat = z.string().regex(/^[1-5][A-F]$/);
const flightId = z.string().trim().min(1).max(20);
const clock = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
const departure = z.object({
  id: flightId,
  departure: clock,
  arrival: clock,
  fare: z.number().nonnegative().describe("Simulated base fare in INR."),
  taken: z.array(seat).max(29).describe("Unavailable seats in rows 1–5, columns A–F."),
});
const options = z
  .array(departure)
  .min(1)
  .max(6)
  .refine(
    (rows) => new Set(rows.map((row) => row.id)).size === rows.length,
    "Use distinct departure IDs.",
  );
const preferenceSchema = z.enum(["window", "aisle", "extra-legroom"]);
const route = z.object({
  from: z.string().trim().min(1).max(100),
  to: z.string().trim().min(1).max(100),
});
const trip = { route, options, preference: preferenceSchema.optional() };
function validFlight(value: { options: z.infer<typeof options>; flight?: string; seat?: string }) {
  if (!value.flight) return true;
  const selected = value.options.find((row) => row.id === value.flight);
  return !!selected && (!value.seat || !selected.taken.includes(value.seat));
}
const simulation = z
  .object({
    ...trip,
    date: z.iso.date().optional().describe("Resolve relative dates against today's date."),
    flight: flightId
      .optional()
      .describe("Selected option ID only when the reader specifies a departure."),
  })
  .refine(validFlight, "Select an ID from options.");
export const openActivitySchema = z
  .object({
    activity: z.enum(["flight", "game"]),
    trip: simulation
      .optional()
      .describe(
        "Required for flight. Use the supplied route and departures, or create plausible illustrative options for a practice booking. Never claim real availability.",
      ),
  })
  .refine(
    (input) => (input.activity === "flight") === !!input.trip,
    "Include trip only for flight.",
  );
export function startFlight(input: z.infer<typeof simulation>): Experience {
  const trip = simulation.parse(input);
  const { date, flight } = trip;
  if (date && flight) return { ...trip, step: "cabin", date, flight };
  return { ...trip, step: "flights" };
}
export function suggestedSeats(
  flight: z.infer<typeof departure>,
  preference?: z.infer<typeof preferenceSchema>,
) {
  const seats: string[] = [];
  const taken: readonly string[] = flight.taken;
  const columns =
    preference === "aisle"
      ? ["C", "D"]
      : preference === "extra-legroom"
        ? ["A", "F", "C", "D", "B", "E"]
        : preference === "window"
          ? ["A", "F"]
          : ["A", "C", "D", "F", "B", "E"];
  for (const row of preference === "extra-legroom" ? [1, 2] : [3, 4, 5, 1, 2]) {
    for (const column of columns) {
      const id = String(row) + column;
      if (!taken.includes(id)) seats.push(id);
    }
  }
  return seats.slice(0, 3);
}
const card = z.number().int().min(1).max(13);
export const experienceSchema = z
  .discriminatedUnion("step", [
    z.object({
      step: z.literal("flights"),
      ...trip,
      date: z.iso.date().optional(),
      flight: flightId.optional(),
    }),
    z.object({ step: z.literal("cabin"), ...trip, flight: flightId, date: z.iso.date() }),
    z.object({ step: z.literal("review"), ...trip, flight: flightId, date: z.iso.date(), seat }),
    z.object({ step: z.literal("pass"), ...trip, flight: flightId, date: z.iso.date(), seat }),
    z.object({
      step: z.literal("game"),
      cards: z.array(card).min(1).max(6),
      score: z.number().int().min(0).max(5),
      last: z.string().max(90),
    }),
  ])
  .refine((s) => s.step === "game" || validFlight(s), "Invalid departure or unavailable seat.");
export type Experience = z.infer<typeof experienceSchema>;
export const actionSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("flight"), flight: flightId, date: z.iso.date() }),
  z.object({ kind: z.literal("seat"), seat }),
  z.object({ kind: z.literal("confirm") }),
  z.object({ kind: z.literal("change_flight") }),
  z.object({ kind: z.literal("change_seat") }),
  z.object({ kind: z.literal("guess"), guess: z.enum(["higher", "lower"]) }),
  z.object({ kind: z.literal("replay") }),
]);
export type Choice = z.infer<typeof actionSchema>;
export function rank(n: number) {
  return n === 1 ? "Ace" : n === 11 ? "Jack" : n === 12 ? "Queen" : n === 13 ? "King" : String(n);
}
export function itinerary(s: Extract<Experience, { step: "review" | "pass" }>) {
  const f = s.options.find((f) => f.id === s.flight)!;
  return {
    ...f,
    ...s.route,
    date: s.date,
    seat: s.seat,
    total:
      f.fare +
      (cabin.sections.find(
        (section) => Number(s.seat[0]) >= section.from && Number(s.seat[0]) <= section.to,
      )?.price ?? 0),
  };
}
export function advance(s: Experience, a: Choice, draw: () => number): Experience {
  if (s.step === "flights" && a.kind === "flight" && s.options.some((f) => f.id === a.flight))
    return { ...s, step: "cabin", flight: a.flight, date: a.date };
  if (
    (s.step === "cabin" || s.step === "review" || s.step === "pass") &&
    a.kind === "change_flight"
  )
    return {
      step: "flights",
      date: s.date,
      route: s.route,
      options: s.options,
      preference: s.preference,
      flight: s.flight,
    };
  if (s.step === "cabin" && a.kind === "seat") {
    const taken: readonly string[] = s.options.find((f) => f.id === s.flight)!.taken;
    if (!taken.includes(a.seat)) return { ...s, step: "review", seat: a.seat };
  }
  if ((s.step === "review" || s.step === "pass") && a.kind === "change_seat") {
    const { seat: _previousSeat, ...booking } = s;
    return { ...booking, step: "cabin" };
  }
  if (s.step === "review" && a.kind === "confirm") return { ...s, step: "pass" };
  if (s.step === "game" && a.kind === "replay")
    return { step: "game", cards: [draw()], score: 0, last: "" };
  if (s.step === "game" && s.cards.length < 6 && a.kind === "guess") {
    const next = draw(),
      previous = s.cards[s.cards.length - 1];
    const correct = a.guess === "higher" ? next > previous : next < previous;
    return {
      step: "game",
      cards: [...s.cards, next],
      score: s.score + Number(correct),
      last:
        rank(previous) +
        " → " +
        rank(next) +
        (next === previous ? " · Tie" : correct ? " · Correct" : " · Miss"),
    };
  }
  throw Error("That choice is unavailable at this step.");
}
