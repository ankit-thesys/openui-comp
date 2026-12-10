"use client";

import { SendButton } from "../../../../src/vendor/components/motion/send-button";
import { useAutoplay } from "./autoplay";

export function SendButtonPreview() {
  const stage = useAutoplay(() => stage.ref.current?.querySelector("button")?.click(), 1500);

  return (
    <div {...stage}>
      <SendButton sound />
    </div>
  );
}
