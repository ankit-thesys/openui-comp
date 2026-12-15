"use client";
import { defineComponent } from "@openuidev/react-lang";
import { FileDiff } from "../../vendor/components/agents/file-diff";
import { FileChangesSchema } from "./schema";
export const FileChanges = defineComponent({
  name: "FileChanges",
  description: "Inspect an actual proposed file diff with added, removed, and unchanged lines.",
  props: FileChangesSchema,
  component: ({ props }) => {
    const parsed = FileChangesSchema.safeParse(props);
    if (!parsed.success) return null;
    const p = parsed.data;
    return (
      <FileDiff
        file={p.title}
        status="complete"
        defaultOpen
        collapseOnComplete={false}
        lines={p.lines.map((l, i) => ({ ...l, id: String(i) }))}
      />
    );
  },
});
export * from "./schema";
