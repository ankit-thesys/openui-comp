"use client";

import { popSound } from "../../../../src/vendor/lib/sounds/pop";
import { SoundPreviewPad } from "./sound-pad";

export function PopSoundPreview() {
  return <SoundPreviewPad name="Pop" sounds={[popSound]} />;
}
