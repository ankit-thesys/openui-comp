"use client";

import { coinSound } from "../../../../src/vendor/lib/sounds/coin";
import { SoundPreviewPad } from "./sound-pad";

export function CoinSoundPreview() {
  return <SoundPreviewPad name="Coin" sounds={[coinSound]} />;
}
