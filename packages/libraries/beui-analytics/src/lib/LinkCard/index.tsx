"use client";
import { defineComponent } from "@openuidev/react-lang";
import { Panel } from "../../components/Panel";
import { AnimatedQrCode } from "../../vendor/components/motion/qr-code";
import { LinkCardSchema } from "./schema";

export const LinkCard = defineComponent({
  name: "LinkCard",
  description: "Share an exact URL as a scannable QR code with a readable link.",
  props: LinkCardSchema,
  component: ({ props }) => {
    const parsed = LinkCardSchema.safeParse(props);
    if (!parsed.success) return null;
    const p = parsed.data;
    return (
      <Panel title={p.title}>
        <AnimatedQrCode value={p.url} shown />
        <a href={p.url} target="_blank" rel="noreferrer" className="break-all underline">
          {p.url}
        </a>
      </Panel>
    );
  },
});
export * from "./schema";
