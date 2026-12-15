"use client";

import { unlockSound } from "../../../../src/vendor/lib/sounds/unlock";
import { SoundPreviewPad } from "./sound-pad";

export function UnlockSoundPreview() {
  return <SoundPreviewPad name="Unlock" sounds={[unlockSound]} />;
}
