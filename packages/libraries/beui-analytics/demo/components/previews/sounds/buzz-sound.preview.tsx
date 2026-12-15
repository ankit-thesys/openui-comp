"use client";

import { buzzSound } from "../../../../src/vendor/lib/sounds/buzz";
import { SoundPreviewPad } from "./sound-pad";

export function BuzzSoundPreview() {
  return <SoundPreviewPad name="Buzz" sounds={[buzzSound]} />;
}
