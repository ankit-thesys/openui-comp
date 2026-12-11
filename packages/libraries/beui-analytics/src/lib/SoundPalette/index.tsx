"use client";
import { defineComponent } from "@openuidev/react-lang";
import { Panel } from "../../components/Panel";
import { Button } from "../../vendor/components/motion/button";
import { SoundPaletteSchema } from "./schema";
import { sounds } from "./sounds";

export const SoundPalette = defineComponent({
  name: "SoundPalette",
  description:
    "Audition selected beUI interaction sounds. Each cue plays only when the reader presses its button.",
  props: SoundPaletteSchema,
  component: ({ props }) => {
    const parsed = SoundPaletteSchema.safeParse(props);
    if (!parsed.success) return null;
    const p = parsed.data;
    return (
      <Panel title={p.title}>
        <div className="flex flex-wrap gap-2">
          {p.cues.map((cue, i) => (
            <Button key={i} variant="outline" onClick={() => sounds[cue.sound].play()}>
              {cue.label}
            </Button>
          ))}
        </div>
      </Panel>
    );
  },
});
export * from "./schema";
