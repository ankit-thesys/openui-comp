"use client";

import { liftSound } from "../../../../src/vendor/lib/sounds/lift";
import { SoundPreviewPad } from "./sound-pad";

export function LiftSoundPreview() {
  return <SoundPreviewPad name="Lift" sounds={[liftSound]} />;
}
