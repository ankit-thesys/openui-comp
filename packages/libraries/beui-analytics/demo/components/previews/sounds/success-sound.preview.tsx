"use client";

import { successSound } from "../../../../src/vendor/lib/sounds/success";
import { SoundPreviewPad } from "./sound-pad";

export function SuccessSoundPreview() {
  return <SoundPreviewPad name="Success" sounds={[successSound]} />;
}
