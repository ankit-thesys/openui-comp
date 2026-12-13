import assert from "node:assert/strict";
import test from "node:test";
import {
  advance,
  experienceSchema,
  itinerary,
  startFlight,
  suggestedSeats,
} from "../src/experience-state.ts";

const flights = [
  { id: "BI201", departure: "09:00", arrival: "10:30", fare: 3400, taken: ["1A"] },
  { id: "BI207", departure: "15:00", arrival: "16:30", fare: 2950, taken: ["1F"] },
];
const trip = { route: { from: "Nagpur", to: "Pune" }, options: flights };
const play = (state, choice, rank = 8) => advance(state, choice, () => rank);
test("a flight choice carries date, availability and price into the pass", () => {
  const cabin = play(startFlight(trip), { kind: "flight", flight: "BI201", date: "2026-12-18" });
  assert.throws(() => play(cabin, { kind: "seat", seat: "1A" }));
  const review = play(cabin, { kind: "seat", seat: "1B" });
  assert.equal(itinerary(review).total, 3850);
  assert.deepEqual(play(review, { kind: "change_seat" }), cabin);
  assert.deepEqual(play(review, { kind: "confirm" }), { ...review, step: "pass" });
});
test("flight IDs, fares and availability belong to the selected trip", () => {
  const options = [{ id: "QZ98", departure: "19:45", arrival: "21:12", fare: 2317, taken: ["5F"] }];
  const state = startFlight({ ...trip, options, flight: "QZ98", date: "2027-03-09" });
  assert.equal(itinerary(play(state, { kind: "seat", seat: "4F" })).total, 2317);
  assert.throws(() => startFlight({ ...trip, options, flight: "BI201" }));
  assert.throws(() => startFlight({ ...trip, options: [...options, ...options] }));
  assert.throws(() =>
    play(startFlight({ ...trip, options }), {
      kind: "flight",
      flight: "wrong",
      date: "2027-03-09",
    }),
  );
  assert.throws(() => experienceSchema.parse({ ...state, step: "review", seat: "5F" }));
});
test("five guesses end the round and replay clears the score", () => {
  let game = { step: "game", cards: [4], score: 0, last: "" };
  for (const next of [4, 6, 2, 10, 13]) game = play(game, { kind: "guess", guess: "higher" }, next);
  assert.equal(game.score, 3);
  assert.throws(() => play(game, { kind: "guess", guess: "higher" }));
  assert.deepEqual(play(game, { kind: "replay" }, 2), {
    step: "game",
    cards: [2],
    score: 0,
    last: "",
  });
});

test("seat suggestions respect the chosen cabin and retain the route on changes", () => {
  const route = { from: "Kochi", to: "Pune" };
  const state = startFlight({
    ...trip,
    route,
    flight: "BI207",
    date: "2027-01-17",
    preference: "window",
  });
  assert.equal(state.step, "cabin");
  for (const flight of flights) {
    for (const pref of ["window", "aisle", "extra-legroom"]) {
      const seats = suggestedSeats(flight, pref);
      assert.equal(seats.length, 3);
      for (const seat of seats) {
        assert(!flight.taken.includes(seat));
        assert.match(seat, pref === "window" ? /[AF]$/ : pref === "aisle" ? /[CD]$/ : /^[12]/);
      }
    }
  }
  const review = play(state, { kind: "seat", seat: "3A" });
  assert.equal(itinerary(review).total, 2950);
  const pass = play(review, { kind: "confirm" });
  const change = play(pass, { kind: "change_flight" });
  assert.deepEqual(change.route, route);
  assert.equal(change.date, state.date);
  assert.equal(play(change, { kind: "flight", flight: "BI201", date: state.date }).flight, "BI201");
  assert.equal(startFlight({ ...trip, flight: "BI207" }).step, "flights");
});
