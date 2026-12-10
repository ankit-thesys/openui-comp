"use client";

import { checkSound } from "../../../../src/vendor/lib/sounds/check";
import { SoundPreviewPad } from "./sound-pad";

export function CheckSoundPreview() {
  return <SoundPreviewPad name="Check" sounds={[checkSound]} />;
}
