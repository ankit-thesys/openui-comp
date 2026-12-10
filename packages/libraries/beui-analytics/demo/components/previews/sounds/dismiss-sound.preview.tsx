"use client";

import { dismissSound } from "../../../../src/vendor/lib/sounds/dismiss";
import { SoundPreviewPad } from "./sound-pad";

export function DismissSoundPreview() {
  return <SoundPreviewPad name="Dismiss" sounds={[dismissSound]} />;
}
