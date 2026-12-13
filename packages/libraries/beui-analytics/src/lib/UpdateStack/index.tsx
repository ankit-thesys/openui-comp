"use client";
import { defineComponent } from "@openuidev/react-lang";
import { useState } from "react";
import { InlineMarkdownRenderer } from "../../components/InlineMarkdownRenderer";
import { Panel } from "../../components/Panel";
import { AnimatedToastStack } from "../../vendor/components/motion/animated-toast-stack";
import { Button } from "../../vendor/components/motion/button";
import { NotificationBell } from "../../vendor/components/motion/notification-bell";
import { NotificationStack } from "../../vendor/components/motion/notification-stack";
import { UpdateStackSchema } from "./schema";

export const UpdateStack = defineComponent({
  name: "UpdateStack",
  description: "Browse a stack of actual updates, newest first.",
  props: UpdateStackSchema,
  component: ({ props }) => {
    const [dismissed, setDismissed] = useState<string[]>([]);
    const [read, setRead] = useState(false);
    const result = UpdateStackSchema.safeParse(props);
    if (!result.success) return null;
    const p = result.data;
    if (p.style === "inbox") {
      const toasts = p.updates
        .map((u, i) => ({
          id: String(i),
          title: <InlineMarkdownRenderer content={u.title} links={false} />,
          description: (
            <InlineMarkdownRenderer
              content={[u.time, u.detail].filter(Boolean).join(" · ")}
              links={false}
            />
          ),
          duration: 0,
        }))
        .filter((t) => !dismissed.includes(t.id));
      return (
        <Panel title={p.title}>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <NotificationBell
              count={read ? 0 : toasts.length}
              onCountChange={() => setRead(true)}
              labels={{ unread: "Mark {count} alerts as read", notifications: "No unread alerts" }}
              disabled={read || !toasts.length}
            />
            <span role="status">
              {read || !toasts.length ? "All caught up" : toasts.length + " unread"}
            </span>
            {!!dismissed.length && (
              <Button size="sm" variant="ghost" onClick={() => setDismissed([])}>
                Restore dismissed
              </Button>
            )}
          </div>
          {!!toasts.length && (
            <AnimatedToastStack
              placement="static"
              portal={false}
              toasts={toasts}
              onDismiss={(id) => setDismissed((prev) => [...prev, id])}
            />
          )}
        </Panel>
      );
    }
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
