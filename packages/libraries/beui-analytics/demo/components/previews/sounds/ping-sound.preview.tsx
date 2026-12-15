"use client";

import { pingSound } from "../../../../src/vendor/lib/sounds/ping";
import { SoundPreviewPad } from "./sound-pad";

export function PingSoundPreview() {
  return <SoundPreviewPad name="Ping" sounds={[pingSound]} />;
}
