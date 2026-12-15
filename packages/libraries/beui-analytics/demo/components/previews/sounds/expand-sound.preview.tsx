"use client";

import { expandSound } from "../../../../src/vendor/lib/sounds/expand";
import { SoundPreviewPad } from "./sound-pad";

export function ExpandSoundPreview() {
  return <SoundPreviewPad name="Expand" sounds={[expandSound]} />;
}
