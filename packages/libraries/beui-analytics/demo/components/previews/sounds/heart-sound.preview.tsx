"use client";

import { heartSound } from "../../../../src/vendor/lib/sounds/heart";
import { SoundPreviewPad } from "./sound-pad";

export function HeartSoundPreview() {
  return <SoundPreviewPad name="Heart" sounds={[heartSound]} />;
}
