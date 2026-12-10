"use client";

import { receiveSound } from "../../../../src/vendor/lib/sounds/receive";
import { SoundPreviewPad } from "./sound-pad";

export function ReceiveSoundPreview() {
  return <SoundPreviewPad name="Receive" sounds={[receiveSound]} />;
}
