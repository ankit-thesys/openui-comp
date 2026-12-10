import { Button } from "../src/vendor/components/motion/button";
import type { View } from "./data";

const starters = [
  ["Pick a flight seat", "I'd like to pick a seat on a demo flight."],
  ["Browse the reading shelf", "Find me a magazine to read."],
  ["Play higher or lower", "Let's play higher or lower."],
  ["Build a conversion dashboard", "Build me a signup dashboard. Where are we losing people?"],
] as const;
export function PromptOptions({
  onAsk,
  previous,
  disabled = false,
}: {
  onAsk: (prompt: string) => void;
  previous?: View[];
  disabled?: boolean;
}) {
  const options = previous
    ? [
        previous.includes("channels")
          ? [
              "Inspect the daily mix",
              "Show how the signup mix shifted day by day for that same selection.",
            ]
          : [
              "Compare channels",
              "Which acquisition channel drove the change? Show the channel breakdown for the same selection.",
            ],
        [
          "Add activation flow",
          "Add a signup-to-activation flow chart to my dashboard. Keep its existing charts and filters.",
        ],
        [
          "Focus on Paid search",
          "Update my dashboard to focus on Paid search. Keep its current views and show how that channel performed.",
        ],
      ]
    : starters;
  return (
    <div
      aria-label={previous ? "Follow-up prompts" : "Suggested prompts"}
      className="flex flex-wrap gap-2"
    >
      {options.map(([label, prompt]) => (
        <Button
          key={label}
          type="button"
          size="sm"
          variant="outline"
          onClick={() => onAsk(prompt)}
          disabled={disabled}
        >
          {label}
        </Button>
      ))}
    </div>
  );
}
