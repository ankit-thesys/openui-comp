"use client";
import { defineComponent } from "@openuidev/react-lang";
import { markdownText } from "../../components/InlineMarkdownRenderer/markdownText";
import { Panel } from "../../components/Panel";
import { KnockoutBracket } from "../../vendor/components/motion/knockout-bracket";
import { TournamentBracketSchema } from "./schema";
export const TournamentBracket = defineComponent({
  name: "TournamentBracket",
  description:
    "Display a supplied single-elimination draw or results. Preserve team names, pairings and known scores; missing scores denote unplayed matches.",
  props: TournamentBracketSchema,
  component: ({ props }) => {
    const result = TournamentBracketSchema.safeParse(props);
    if (!result.success) return null;
    const p = result.data;
    return (
      <Panel title={p.title}>
        <KnockoutBracket
          initialRound={0}
          rounds={p.rounds.map((r, i) => ({
            name: markdownText(r.name),
            matches: r.matches.map((m, j) => ({
              id: i + "-" + j,
              home: { team: { name: markdownText(m.home) }, score: m.homeScore ?? null },
              away: { team: { name: markdownText(m.away) }, score: m.awayScore ?? null },
              winner:
                m.homeScore != null && m.awayScore != null && m.homeScore !== m.awayScore
                  ? m.homeScore > m.awayScore
                    ? "home"
                    : "away"
                  : undefined,
            })),
          }))}
        />
      </Panel>
    );
  },
});
export * from "./schema";
