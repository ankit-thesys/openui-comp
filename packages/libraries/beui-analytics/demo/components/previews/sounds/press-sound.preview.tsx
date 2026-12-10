"use client";

import { pressSound } from "../../../../src/vendor/lib/sounds/press";
import { SoundPreviewPad } from "./sound-pad";

export function PressSoundPreview() {
  return <SoundPreviewPad name="Press" sounds={[pressSound]} />;
}
