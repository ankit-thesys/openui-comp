"use client";

import { collapseSound } from "../../../../src/vendor/lib/sounds/collapse";
import { SoundPreviewPad } from "./sound-pad";

export function CollapseSoundPreview() {
  return <SoundPreviewPad name="Collapse" sounds={[collapseSound]} />;
}
