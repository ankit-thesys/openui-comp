"use client";
import { defineComponent } from "@openuidev/react-lang";
import { Panel } from "../../components/Panel";
import { CopyButton } from "../../vendor/components/motion/copy-button";
import { CopyTextSchema } from "./schema";
export const CopyText = defineComponent({
  name: "CopyText",
  description: "Copy exact supplied text, a reference number, or a command to the clipboard.",
  props: CopyTextSchema,
  component: ({ props }) => {
    const parsed = CopyTextSchema.safeParse(props);
    if (!parsed.success) return null;
    const p = parsed.data;
    return (
      <Panel title={p.title}>
        <pre className="whitespace-pre-wrap break-words">{p.text}</pre>
        <CopyButton showLabel value={p.text} />
      </Panel>
    );
  },
});
export * from "./schema";
