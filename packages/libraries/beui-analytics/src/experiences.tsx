"use client";
import { useState } from "react";
import {
  ApprovalCard,
  Bookshelf,
  CardDealer,
  CardFolder,
  DateRangePickerDropdown,
  FlightSeatMap,
  StarRating,
} from "./blocks";
import { InlineMarkdownRenderer } from "./components/InlineMarkdownRenderer";
import { markdownText } from "./components/InlineMarkdownRenderer/markdownText";
import { MarkDownRenderer } from "./components/MarkDownRenderer";
import {
  cabin,
  flights,
  issues,
  itinerary,
  rank,
  suggestedSeats,
  type Choice,
  type Experience,
} from "./experience-state";
import { Button } from "./vendor/components/motion/button";
import { Card, CardContent, CardHeader, CardTitle } from "./vendor/components/motion/card";
const currency = (n: number) => "₹" + n.toLocaleString("en-IN");
export function ExperienceBlock({
  state: s,
  onChoice,
}: {
  state: Experience;
  onChoice?: (a: Choice, text: string) => void;
}) {
  const [date, setDate] = useState(
    () =>
      (s.step === "flights" ? s.date : undefined) ??
      new Intl.DateTimeFormat("en-CA", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).format(new Date()),
  );
  const [seat, setSeat] = useState<string | null>(null),
    [book, setBook] = useState<string | null>(null),
    [stars, setStars] = useState(0);
  const action = (a: Choice, label: string, message = label) => (
    <Button size="sm" disabled={!onChoice} onClick={() => onChoice?.(a, message)}>
      <InlineMarkdownRenderer content={label} links={false} />
    </Button>
  );
  function content() {
    switch (s.step) {
      case "flights":
        return (
          <>
            <DateRangePickerDropdown
              mode="single"
              value={{ from: date, to: date }}
              onValueChange={(v) => v && setDate(v.from)}
              closeOnSelect
            />
            <div className="grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-3">
              {flights
                .toSorted((a, b) => Number(b.id === s.flight) - Number(a.id === s.flight))
                .map((f) => (
                  <div key={f.id} className="space-y-2 rounded-xl border border-border p-3">
                    <p>
                      {f.departure} – {f.arrival}
                    </p>
                    <p className="text-sm">
                      {f.id} · {currency(f.fare)}
                    </p>
                    {action(
                      { kind: "flight", flight: f.id, date },
                      "Choose " + f.departure,
                      "Take " + f.id + " on " + date + ".",
                    )}
                  </div>
                ))}
            </div>
          </>
        );
      case "cabin": {
        const flight = flights.find((f) => f.id === s.flight)!;
        const route = s.route ?? flight;
        const fee = seat ? itinerary({ ...s, step: "review", seat }).total - flight.fare : 0;
        return (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-medium">
                  <InlineMarkdownRenderer content={route.from} links={false} /> →{" "}
                  <InlineMarkdownRenderer content={route.to} links={false} />
                </p>
                <p className="text-sm text-muted-foreground">
                  {flight.id} · {s.date} · {flight.departure}–{flight.arrival} · Demo
                </p>
              </div>
              {action({ kind: "change_flight" }, "Change flight")}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm">
                {s.preference === "aisle"
                  ? "Aisle seats"
                  : s.preference === "extra-legroom"
                    ? "Extra legroom"
                    : "Window seats"}
              </span>
              {suggestedSeats(flight, s.preference).map((id) => (
                <Button
                  key={id}
                  size="sm"
                  variant={seat === id ? "primary" : "outline"}
                  aria-pressed={seat === id}
                  onClick={() => setSeat(id)}
                >
                  {id}
                </Button>
              ))}
            </div>
            <FlightSeatMap
              layout={cabin}
              passengers={[{ id: "me", name: "You" }]}
              taken={[...flight.taken]}
              value={{ me: seat }}
              onChange={(v) => setSeat(v.me)}
              currency="INR"
            />
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
              <div>
                <strong>{currency(flight.fare + fee)}</strong>
                <p className="text-sm text-muted-foreground">
                  {seat
                    ? fee
                      ? currency(fee) + " extra for legroom"
                      : "Seat included"
                    : "Choose a seat to review"}
                </p>
              </div>
              {seat &&
                action(
                  { kind: "seat", seat },
                  "Review seat " + seat,
                  "I'd like seat " + seat + ".",
                )}
            </div>
          </>
        );
      }
      case "review": {
        const f = itinerary(s);
        return (
          <ApprovalCard
            title="Keep this itinerary?"
            description={
              markdownText(f.from) +
              " → " +
              markdownText(f.to) +
              " · " +
              s.date +
              " · " +
              f.departure +
              " · " +
              f.id +
              " · Seat " +
              s.seat +
              " · " +
              currency(f.total) +
              " including seat selection"
            }
            labels={{ requestChanges: "Change seat" }}
            approveLabel="Save demo pass"
            onApprove={() => onChoice?.({ kind: "confirm" }, "Save my demo pass.")}
            onRequestChanges={() =>
              onChoice?.({ kind: "change_seat" }, "I'd like a different seat.")
            }
          />
        );
      }
      case "pass": {
        const f = itinerary(s);
        return (
          <>
            <CardFolder
              title="Demo boarding pass"
              cardNumber={"00000000" + f.id.slice(2)}
              expiry={s.date}
              cvv={s.seat}
              labels={{
                expiry: "Departure date",
                cvv: "Seat",
                showDetails: "Show pass details",
                hideDetails: "Hide pass details",
              }}
              card={
                <span className="flex h-full flex-col justify-between bg-primary p-5 text-primary-foreground">
                  <strong>
                    <InlineMarkdownRenderer content={f.from} links={false} /> →{" "}
                    <InlineMarkdownRenderer content={f.to} links={false} />
                  </strong>
                  <span>
                    {f.id} · {s.date} · {f.departure}
                  </span>
                  <strong>Seat {s.seat}</strong>
                </span>
              }
            />
            <p>
              <InlineMarkdownRenderer content={f.from} links={false} /> →{" "}
              <InlineMarkdownRenderer content={f.to} links={false} /> · {s.date} · {f.departure} ·
              Seat {s.seat} · {currency(f.total)}
            </p>
            <div className="flex flex-wrap gap-2">
              {action({ kind: "change_seat" }, "Change seat")}
              {action({ kind: "change_flight" }, "Change flight")}
            </div>
          </>
        );
      }
      case "shelf":
        return (
          <>
            <Bookshelf books={issues} value={book} onValueChange={setBook} height={180} />
            {issues.map(
              (i) =>
                i.id === book && (
                  <span key={i.id}>
                    {action(
                      { kind: "read", issue: i.id as Extract<Choice, { kind: "read" }>["issue"] },
                      "Read " + i.title,
                    )}
                  </span>
                ),
            )}
          </>
        );
      case "issue": {
        const i = issues.find((i) => i.id === s.issue)!;
        return (
          <>
            <p className="text-sm text-muted-foreground">
              <InlineMarkdownRenderer content={i.author} links={false} />
            </p>
            <MarkDownRenderer
              textMarkdown={i.intro}
              className="max-w-prose text-lg leading-relaxed"
            />
            <StarRating value={stars} onValueChange={setStars} />
            {stars > 0 &&
              action(
                { kind: "rate", stars },
                "Save rating",
                "I'd give " + i.title + " " + stars + " out of 5.",
              )}
          </>
        );
      }
      case "rated":
        return (
          <>
            <p>
              {issues.find((i) => i.id === s.issue)?.title} · {s.stars} out of 5 stars
            </p>
            {action({ kind: "browse" }, "Pick another issue")}
          </>
        );
      case "game": {
        const over = s.cards.length === 6;
        return (
          <>
            <CardDealer
              cards={s.cards.map((n, i) => ({
                id: String(i),
                zone: "hand" as const,
                label: rank(n),
                n,
              }))}
              cardWidth={60}
              cardHeight={84}
              spread={36}
              renderFace={(c) => (
                <span className="grid h-full place-items-center rounded-lg border border-border bg-card text-xl text-foreground">
                  {rank(c.n)}
                </span>
              )}
            />
            <p aria-live="polite">
              {s.last && s.last + " · "}
              {s.score} points · {s.cards.length - 1}/5 guesses
            </p>
            <div className="flex gap-2">
              {over ? (
                action({ kind: "replay" }, "Play again")
              ) : (
                <>
                  {action({ kind: "guess", guess: "higher" }, "Higher")}
                  {action({ kind: "guess", guess: "lower" }, "Lower")}
                </>
              )}
            </div>
          </>
        );
      }
    }
  }
  const title = {
    flights:
      s.step === "flights" && s.route
        ? s.route.from + " → " + s.route.to + " · Demo flights"
        : "Bengaluru → Goa · Demo flights",
    cabin: "Choose your seat",
    review: "Review your trip",
    pass: "Your demo boarding pass",
    shelf: "The reading shelf",
    issue: s.step === "issue" ? issues.find((i) => i.id === s.issue)!.title : "",
    rated: "Your reading log",
    game: "Higher or lower",
  }[s.step];
  return (
    <Card>
      <CardHeader>
        <CardTitle>
          <InlineMarkdownRenderer content={title} links={false} />
        </CardTitle>
      </CardHeader>
      <CardContent>
        <fieldset disabled={!onChoice} className="min-w-0 space-y-4">
          {content()}
        </fieldset>
      </CardContent>
    </Card>
  );
}

export { advance } from "./experience-state";
export type { Choice, Experience } from "./experience-state";
