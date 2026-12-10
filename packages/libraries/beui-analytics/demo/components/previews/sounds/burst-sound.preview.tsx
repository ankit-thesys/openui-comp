"use client";

import { burstSound } from "../../../../src/vendor/lib/sounds/burst";
import { SoundPreviewPad } from "./sound-pad";

export function BurstSoundPreview() {
  return <SoundPreviewPad name="Burst" sounds={[burstSound]} />;
}
