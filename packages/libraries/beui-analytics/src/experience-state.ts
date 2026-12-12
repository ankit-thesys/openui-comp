import { z } from "zod/v4";

export const flights = [
  {
    id: "BI201",
    from: "Bengaluru",
    to: "Goa",
    departure: "08:10",
    arrival: "09:25",
    fare: 3400,
    taken: ["1A", "2B", "3C", "4A"],
  },
  {
    id: "BI207",
    from: "Bengaluru",
    to: "Goa",
    departure: "16:35",
    arrival: "17:50",
    fare: 2950,
    taken: ["1F", "2A", "3D", "4F"],
  },
] as const;
export const cabin = {
  columns: ["A", "B", "C", "", "D", "E", "F"],
  sections: [
    { from: 1, to: 2, type: "extra-legroom" as const, price: 450 },
    { from: 3, to: 5, type: "standard" as const, price: 0 },
  ],
};
export const issues = [
  {
    id: "after-dark",
    title: "After Dark",
    author: "Field Notes · Issue 04",
    color: "#31476b",
    intro:
      "At five in the morning, the street belongs to the people who light it. A tea seller sets a blue stool beside his cart. The first bus swings wide around it. By sunrise the stool has become a meeting place.",
  },
  {
    id: "quiet-type",
    title: "Quiet Type",
    author: "Letterform · Issue 08",
    color: "#ab493d",
    intro:
      "A printer holds two proofs against the window. The letters are identical. Only the space between them has changed. On the second sheet, the sentence finally reads the way she hears it.",
  },
  {
    id: "on-paper",
    title: "On Paper",
    author: "Studio Journal · Issue 12",
    color: "#536742",
    intro:
      "The mapmaker folds the coastline into eighths before she draws a single road. Each crease marks a place where a walker might stop, unfold the page and decide to take the long way home.",
  },
];
const flightId = z.enum(["BI201", "BI207"]);
const preferenceSchema = z.enum(["window", "aisle", "extra-legroom"]);
const route = z.object({
  from: z.string().trim().min(1).max(100),
  to: z.string().trim().min(1).max(100),
});
const trip = { route: route.optional(), preference: preferenceSchema.optional() };
export const openActivitySchema = z.object({
  activity: z.enum(["flight", "game"]),
  route: route
    .optional()
    .describe("The requested city pair for a simulation. Omit for the Bengaluru to Goa demo."),
  date: z.iso
    .date()
    .optional()
    .describe("Use the requested date. Resolve relative dates against the current workspace date."),
  flight: flightId
    .optional()
    .describe(
      "BI201 for morning (08:10) or BI207 for afternoon (16:35) or cheapest. Omit if the reader has not chosen a departure.",
    ),
  preference: preferenceSchema.optional().describe("Use the reader's seat preference when known."),
});
export function startFlight(input: z.infer<typeof openActivitySchema>): Experience {
  const { route, preference, date, flight } = input;
  if (date && flight) return { step: "cabin", date, flight, route, preference };
  return { step: "flights", date, route, preference, flight };
}
export function suggestedSeats(
  flight: (typeof flights)[number],
  preference?: z.infer<typeof preferenceSchema>,
) {
  const seats: string[] = [];
  const taken: readonly string[] = flight.taken;
  const columns =
    preference === "aisle"
      ? ["C", "D"]
      : preference === "extra-legroom"
        ? ["A", "F", "C", "D", "B", "E"]
        : ["A", "F"];
  for (const row of preference === "extra-legroom" ? [1, 2] : [3, 4, 5, 1, 2]) {
    for (const column of columns) {
      const id = String(row) + column;
      if (!taken.includes(id)) seats.push(id);
    }
  }
  return seats.slice(0, 3);
}
const seat = z.string().regex(/^[1-5][A-F]$/);
const card = z.number().int().min(1).max(13);
const stars = z.number().int().min(1).max(5);
const issue = z.enum(["after-dark", "quiet-type", "on-paper"]);
export const experienceSchema = z.discriminatedUnion("step", [
  z.object({
    step: z.literal("flights"),
    ...trip,
    date: z.iso.date().optional(),
    flight: flightId.optional(),
  }),
  z.object({ step: z.literal("cabin"), ...trip, flight: flightId, date: z.iso.date() }),
  z.object({ step: z.literal("review"), ...trip, flight: flightId, date: z.iso.date(), seat }),
  z.object({ step: z.literal("pass"), ...trip, flight: flightId, date: z.iso.date(), seat }),
  z.object({ step: z.literal("shelf") }),
  z.object({ step: z.literal("issue"), issue }),
  z.object({ step: z.literal("rated"), issue, stars }),
  z.object({
    step: z.literal("game"),
    cards: z.array(card).min(1).max(6),
    score: z.number().int().min(0).max(5),
    last: z.string().max(90),
  }),
]);
export type Experience = z.infer<typeof experienceSchema>;
export const actionSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("flight"), flight: flightId, date: z.iso.date() }),
  z.object({ kind: z.literal("seat"), seat }),
  z.object({ kind: z.literal("confirm") }),
  z.object({ kind: z.literal("change_flight") }),
  z.object({ kind: z.literal("change_seat") }),
  z.object({ kind: z.literal("read"), issue }),
  z.object({ kind: z.literal("rate"), stars }),
  z.object({ kind: z.literal("browse") }),
  z.object({ kind: z.literal("guess"), guess: z.enum(["higher", "lower"]) }),
  z.object({ kind: z.literal("replay") }),
]);
export type Choice = z.infer<typeof actionSchema>;
export function rank(n: number) {
  return n === 1 ? "Ace" : n === 11 ? "Jack" : n === 12 ? "Queen" : n === 13 ? "King" : String(n);
}
export function itinerary(s: Extract<Experience, { step: "review" | "pass" }>) {
  const f = flights.find((f) => f.id === s.flight)!;
  return {
    ...f,
    ...s.route,
    date: s.date,
    seat: s.seat,
    total: f.fare + (Number(s.seat.slice(0, -1)) <= 2 ? 450 : 0),
  };
}
export function advance(s: Experience, a: Choice, draw: () => number): Experience {
  if (s.step === "flights" && a.kind === "flight")
    return { ...s, step: "cabin", flight: a.flight, date: a.date };
  if (
    (s.step === "cabin" || s.step === "review" || s.step === "pass") &&
    a.kind === "change_flight"
  )
    return {
      step: "flights",
      date: s.date,
      route: s.route,
      preference: s.preference,
      flight: s.flight,
    };
  if (s.step === "cabin" && a.kind === "seat") {
    const taken: readonly string[] = flights.find((f) => f.id === s.flight)!.taken;
    if (!taken.includes(a.seat)) return { ...s, step: "review", seat: a.seat };
  }
  if ((s.step === "review" || s.step === "pass") && a.kind === "change_seat") {
    const { seat: _previousSeat, ...booking } = s;
    return { ...booking, step: "cabin" };
  }
  if (s.step === "review" && a.kind === "confirm") return { ...s, step: "pass" };
  if (s.step === "shelf" && a.kind === "read") return { step: "issue", issue: a.issue };
  if (s.step === "issue" && a.kind === "rate")
    return { step: "rated", issue: s.issue, stars: a.stars };
  if ((s.step === "rated" || s.step === "issue") && a.kind === "browse") return { step: "shelf" };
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
