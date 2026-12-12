"use client";
import { defineComponent } from "@openuidev/react-lang";
import { InlineMarkdownRenderer } from "../../components/InlineMarkdownRenderer";
import { Panel } from "../../components/Panel";
import { NotificationStack } from "../../vendor/components/motion/notification-stack";
import { UpdateStackSchema } from "./schema";

export const UpdateStack = defineComponent({
  name: "UpdateStack",
  description: "Browse a stack of actual updates, newest first.",
  props: UpdateStackSchema,
  component: ({ props }) => {
    const result = UpdateStackSchema.safeParse(props);
    if (!result.success) return null;
    const p = result.data;
    return (
      <Panel title={p.title}>
        <NotificationStack
          items={p.updates.map((u, i) => ({
            id: String(i),
            title: <InlineMarkdownRenderer content={u.title} links={false} />,
            description: u.detail && <InlineMarkdownRenderer content={u.detail} links={false} />,
            trailing: u.time && <InlineMarkdownRenderer content={u.time} links={false} />,
          }))}
        />
      </Panel>
    );
  },
});
export * from "./schema";
