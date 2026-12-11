"use client";
import { defineComponent } from "@openuidev/react-lang";
import { useContext } from "react";
import { Panel } from "../../components/Panel";
import { SelectionContext } from "../../shared/selection";
import { Crash } from "../../vendor/components/motion/crash";
import { Mines } from "../../vendor/components/motion/mines";
import { Plinko } from "../../vendor/components/motion/plinko";
import { SlideGame } from "../../vendor/components/motion/slide-game";
import { GameRoundSchema } from "./schema";
export const GameRound = defineComponent({
  name: "GameRound",
  description:
    "Play a requested practice game or draw from supplied choices. Report actual outcomes from user interaction.",
  props: GameRoundSchema,
  component: ({ props }) => {
    const emit = useContext(SelectionContext);
    const parsed = GameRoundSchema.safeParse(props);
    if (!parsed.success) return null;
    const p = parsed.data;
    const record = (data: unknown) => emit?.(p.title, JSON.stringify(data));
    return (
      <Panel title={p.title}>
        {p.game === "plinko" ? (
          <Plinko slots={p.slots} onLand={(slot, value) => record({ slot, value })} />
        ) : p.game === "mines" ? (
          <Mines
            onReveal={(tile, result) => record({ tile, result })}
            onCashOut={(score, gems) => record({ score, gems })}
          />
        ) : p.game === "slide" ? (
          <SlideGame currency="pts " onResult={(score, target) => record({ score, target })} />
        ) : (
          <Crash onCrash={(score, stoppedAt) => record({ score, stoppedAt })} />
        )}
      </Panel>
    );
  },
});
export * from "./schema";
