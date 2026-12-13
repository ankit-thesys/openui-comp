import { Button } from "../src/vendor/components/motion/button";
import type { View } from "./data";
import { inbox, packing, photoTour, ticker, visitBudget } from "./examples";

const starters = [
  ["Try photo carousel", photoTour],
  ["Plan a visit budget", visitBudget],
  ["Swipe through packing", packing],
  ["Review travel alerts", inbox],
  ["View status ticker", ticker],
  ["Research with sources", "Find the official visitor page for the Rijksmuseum and show sources."],
  [
    "Plan a trip together",
    "Ask me for the city, number of nights, budget and travel style in one form. Use my answers to suggest a short trip.",
  ],
  ["Browse saved dashboards", "Show the dashboards saved in this workspace."],
  [
    "Service health example",
    "Plot our service status on a status bar: Monday operational, Tuesday degraded during the deploy, Wednesday operational. Add expandable incident notes and a checklist to review the deploy and verify recovery.",
  ],
  [
    "Plan a launch timeline",
    "Turn our launch dates into a timeline: design review on January 11, 2027, pilot on January 18, and public launch on February 1.",
  ],
  [
    "Pick a flight seat",
    "Help me choose an aisle seat on tomorrow’s morning demo flight from Bengaluru to Goa.",
  ],
  [
    "Browse the reading shelf",
    "Build a reading shelf of six detective stories from Project Gutenberg that I can open and read.",
  ],
  ["Play higher or lower", "Let's play higher or lower."],
  [
    "Sample signup dashboard",
    "Using the sample signup dataset, build a conversion dashboard. Where are we losing people?",
  ],
] as const;
export function PromptOptions({
  onAsk,
  onSample,
  previous,
  disabled = false,
}: {
  onAsk: (prompt: string) => void;
  onSample?: (prompt: string) => void;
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
          onClick={() =>
            label === "Sample signup dashboard" && onSample ? onSample(prompt) : onAsk(prompt)
          }
          disabled={disabled}
        >
          {label}
        </Button>
      ))}
    </div>
  );
}
