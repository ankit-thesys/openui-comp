"use client";

import { disconnectSound } from "../../../../src/vendor/lib/sounds/disconnect";
import { SoundPreviewPad } from "./sound-pad";

export function DisconnectSoundPreview() {
  return <SoundPreviewPad name="Disconnect" sounds={[disconnectSound]} />;
}
