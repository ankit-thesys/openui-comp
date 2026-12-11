import { z } from "zod/v4";
import { heading } from "../../shared/web-fields";

export const TournamentBracketSchema = z
  .object({
    title: heading,
    rounds: z
      .array(
        z.object({
          name: heading,
          matches: z
            .array(
              z.object({
                home: heading,
                away: heading,
                homeScore: z.number().int().nonnegative().optional(),
                awayScore: z.number().int().nonnegative().optional(),
              }),
            )
            .min(1)
            .max(32),
        }),
      )
      .min(1)
      .max(6)
      .describe(
        "Rounds in order, widest first. Each subsequent round has half as many matches; the last has one final.",
      ),
  })
  .refine(
    (p) =>
      p.rounds.at(-1)?.matches.length === 1 &&
      p.rounds.every((r, i) => i === 0 || p.rounds[i - 1].matches.length === r.matches.length * 2),
    "Each round must halve its predecessor and end in one final.",
  );
export type TournamentBracketProps = z.infer<typeof TournamentBracketSchema>;
