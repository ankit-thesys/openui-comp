import assert from "node:assert/strict";
import test from "node:test";
import { advance, itinerary } from "../src/experience-state.ts";

const play = (state, choice, rank = 8) => advance(state, choice, () => rank);
test("a flight choice carries date, availability and price into the pass", () => {
  const cabin = play({ step: "flights" }, { kind: "flight", flight: "BI201", date: "2026-12-18" });
  assert.throws(() => play(cabin, { kind: "seat", seat: "1A" }));
  const review = play(cabin, { kind: "seat", seat: "1B" });
  assert.equal(itinerary(review).total, 3850);
  assert.deepEqual(play(review, { kind: "change_seat" }), cabin);
  assert.deepEqual(play(review, { kind: "confirm" }), { ...review, step: "pass" });
});
test("a rating belongs to the issue the reader chose", () => {
  const issue = play({ step: "shelf" }, { kind: "read", issue: "quiet-type" });
  assert.deepEqual(play(issue, { kind: "rate", stars: 4 }), {
    step: "rated",
    issue: "quiet-type",
    stars: 4,
  });
  assert.throws(() => play(issue, { kind: "confirm" }));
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
