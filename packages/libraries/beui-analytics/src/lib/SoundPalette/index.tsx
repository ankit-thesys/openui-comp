"use client";
import { defineComponent } from "@openuidev/react-lang";
import { useState } from "react";
import { InlineMarkdownRenderer } from "../../components/InlineMarkdownRenderer";
import { Panel } from "../../components/Panel";
import { Button } from "../../vendor/components/motion/button";
import { MuteToggle } from "../../vendor/components/motion/mute-toggle";
import { SoundPaletteSchema } from "./schema";
import { sounds } from "./sounds";

export const SoundPalette = defineComponent({
  name: "SoundPalette",
  description:
    "Audition selected beUI interaction sounds. Each cue plays only when the reader presses its button.",
  props: SoundPaletteSchema,
  component: ({ props }) => {
    const [muted, setMuted] = useState(false);
    const parsed = SoundPaletteSchema.safeParse(props);
    if (!parsed.success) return null;
    const p = parsed.data;
    return (
      <Panel title={p.title}>
        <MuteToggle muted={muted} onMutedChange={setMuted} />
        <div className="flex flex-wrap gap-2">
          {p.cues.map((cue, i) => (
            <Button
              key={i}
              disabled={muted}
              variant="outline"
              onClick={() => sounds[cue.sound].play()}
            >
              <InlineMarkdownRenderer content={cue.label} links={false} />
            </Button>
          ))}
        </div>
      </Panel>
    );
  },
});
export * from "./schema";
