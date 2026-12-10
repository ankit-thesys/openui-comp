import { Button } from "../src/vendor/components/motion/button";
import type { View } from "./data";

const starters = [
  [
    "Build a conversion dashboard",
    "Build a signup conversion dashboard with a conversion KPI, a funnel, and a daily conversion trend. Tell me where the largest drop occurs.",
  ],
  [
    "Compare acquisition channels",
    "Build a channel performance dashboard with signup rates, a counts table, and the daily signup mix. Which channels gained share?",
  ],
  [
    "Explore activation",
    "Show how each channel’s signups flow into activated and awaiting activation. Which channel has the strongest activation rate?",
  ],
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
