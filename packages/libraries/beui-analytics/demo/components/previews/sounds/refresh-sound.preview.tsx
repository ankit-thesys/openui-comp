"use client";

import { refreshSound } from "../../../../src/vendor/lib/sounds/refresh";
import { SoundPreviewPad } from "./sound-pad";

export function RefreshSoundPreview() {
  return <SoundPreviewPad name="Refresh" sounds={[refreshSound]} />;
}
