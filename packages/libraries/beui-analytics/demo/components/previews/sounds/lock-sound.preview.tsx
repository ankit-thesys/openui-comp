"use client";

import { lockSound } from "../../../../src/vendor/lib/sounds/lock";
import { SoundPreviewPad } from "./sound-pad";

export function LockSoundPreview() {
  return <SoundPreviewPad name="Lock" sounds={[lockSound]} />;
}
