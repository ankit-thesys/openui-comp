import { z } from "zod/v4";
import { heading } from "../../shared/web-fields";
export const GameRoundSchema = z.object({
  title: heading,
  game: z
    .enum(["plinko", "mines", "slide", "crash"])
    .describe("Requested practice game. Scores are local to this round."),
  slots: z
    .array(z.string().min(1))
    .min(2)
    .max(17)
    .optional()
    .describe(
      "Optional Plinko landing labels in left-to-right order. Use the supplied choices for a draw.",
    ),
  accent: z
    .enum(["none", "confetti"])
    .optional()
    .describe(
      "For a Plinko choice draw, use confetti only when the person requests a celebration after the result.",
    ),
});
export type GameRoundProps = z.infer<typeof GameRoundSchema>;
