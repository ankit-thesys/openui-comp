"use client";
import { defineComponent } from "@openuidev/react-lang";
import { useReducedMotion } from "motion/react";
import { useState } from "react";
import { InlineMarkdownRenderer } from "../../components/InlineMarkdownRenderer";
import { Panel } from "../../components/Panel";
import { ActionSwapButton } from "../../vendor/components/motion/action-swap";
import { AnimatedBadge } from "../../vendor/components/motion/animated-badge";
import { Marquee } from "../../vendor/components/motion/marquee";
import { StatusIcon } from "../../vendor/components/motion/status-icon";
import { StatusSummarySchema } from "./schema";
export const StatusSummary = defineComponent({
  name: "StatusSummary",
  description:
    "Show the reported condition of named services or work items. Color and icon reflect each supplied status; preserve the person's wording.",
  props: StatusSummarySchema,
  component: ({ props }) => {
    const reduced = useReducedMotion();
    const [expanded, setExpanded] = useState<boolean>();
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
    const ticker = p.style === "ticker" && p.items.length > 1;
    const list = expanded ?? Boolean(reduced);
    return (
      <Panel title={p.title}>
        {ticker && (
          <ActionSwapButton
            size="sm"
            variant="outline"
            items={[
              { id: "ticker", label: "Show full list" },
              { id: "list", label: "Show ticker" },
            ]}
            value={list ? "list" : "ticker"}
            onValueChange={(v) => setExpanded(v === "list")}
          />
        )}
        {ticker && !list ? (
          <Marquee speed={Math.max(18, p.items.length * 5)} className="py-2">
            {p.items.map((item, i) => (
              <div key={i} className="flex items-center gap-2 text-sm">
                <StatusIcon status={icons[item.status]} />
                <InlineMarkdownRenderer content={item.label} links={false} />
                <AnimatedBadge status={item.status}>{item.status}</AnimatedBadge>
              </div>
            ))}
          </Marquee>
        ) : (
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
        )}
      </Panel>
    );
  },
});
export * from "./schema";
