"use client";

import { timerSound } from "../../../../src/vendor/lib/sounds/timer";
import { SoundPreviewPad } from "./sound-pad";

export function TimerSoundPreview() {
  return <SoundPreviewPad name="Timer" sounds={[timerSound]} />;
}
