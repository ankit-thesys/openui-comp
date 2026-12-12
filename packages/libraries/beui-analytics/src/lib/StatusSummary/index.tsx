"use client";
import { defineComponent } from "@openuidev/react-lang";
import { InlineMarkdownRenderer } from "../../components/InlineMarkdownRenderer";
import { Panel } from "../../components/Panel";
import { AnimatedBadge } from "../../vendor/components/motion/animated-badge";
import { StatusIcon } from "../../vendor/components/motion/status-icon";
import { StatusSummarySchema } from "./schema";
export const StatusSummary = defineComponent({
  name: "StatusSummary",
  description:
    "Show the reported condition of named services or work items. Color and icon reflect each supplied status; preserve the person's wording.",
  props: StatusSummarySchema,
  component: ({ props }) => {
    const result = StatusSummarySchema.safeParse(props);
    if (!result.success) return null;
    const p = result.data;
    const icons = {
      neutral: "idle",
      info: "idle",
      success: "success",
      warning: "warning",
      danger: "error",
      loading: "syncing",
    } as const;
    return (
      <Panel title={p.title}>
        <ul className="space-y-2">
          {p.items.map((item, i) => (
            <li key={i} className="flex flex-wrap items-center gap-2">
              <StatusIcon status={icons[item.status]} />
              <strong>
                <InlineMarkdownRenderer content={item.label} />
              </strong>
              <AnimatedBadge status={item.status}>{item.status}</AnimatedBadge>
              {item.detail && <InlineMarkdownRenderer content={item.detail} />}
            </li>
          ))}
        </ul>
      </Panel>
    );
  },
});
export * from "./schema";
