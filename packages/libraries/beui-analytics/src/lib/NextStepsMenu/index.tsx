"use client";
import { defineComponent, useTriggerAction } from "@openuidev/react-lang";
import { ArrowRight } from "lucide-react";
import { useState } from "react";
import { InlineMarkdownRenderer } from "../../components/InlineMarkdownRenderer";
import { markdownText } from "../../components/InlineMarkdownRenderer/markdownText";
import { Panel } from "../../components/Panel";
import { BloomMenu } from "../../vendor/components/motion/bloom-menu";
import { Button } from "../../vendor/components/motion/button";
import { CommandPalette } from "../../vendor/components/motion/command-palette";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../../vendor/components/motion/dropdown-menu";
import { ExpandableActionBar } from "../../vendor/components/motion/expandable-action-bar";
import { ExpandableChip } from "../../vendor/components/motion/expandable-control";
import { OverflowActions } from "../../vendor/components/motion/overflow-actions";
import { SharedLayoutBg } from "../../vendor/components/motion/shared-layout-bg";
import { NextStepsMenuSchema } from "./schema";
export const NextStepsMenu = defineComponent({
  name: "NextStepsMenu",
  description:
    "Offer multiple next steps. Choosing an option drafts its follow-up question in chat for review.",
  props: NextStepsMenuSchema,
  component: ({ props }) => {
    const trigger = useTriggerAction();
    const [open, setOpen] = useState(false);
    const parsed = NextStepsMenuSchema.safeParse(props);
    if (!parsed.success) return null;
    const p = parsed.data;
    const items = p.options.map((o, i) => ({
      id: String(i),
      label: <InlineMarkdownRenderer content={o.label} links={false} />,
      text: markdownText(o.label),
      icon: <ArrowRight />,
      onClick: () => trigger(o.question),
    }));
    return (
      <Panel title={p.title}>
        {p.style === "rows" ? (
          <SharedLayoutBg inset={0} className="space-y-1">
            {items.map((item) => (
              <button
                type="button"
                key={item.id}
                className="flex w-full items-center justify-between gap-2 rounded-xl p-3 text-left text-sm"
                onClick={item.onClick}
              >
                {item.label}
                <ArrowRight size={16} aria-hidden />
              </button>
            ))}
          </SharedLayoutBg>
        ) : p.style === "chips" ? (
          <div className="flex flex-wrap gap-2">
            {items.map((item) => (
              <ExpandableChip
                key={item.id}
                label={item.label}
                actionLabel={"Draft " + item.text}
                actionIcon={<ArrowRight />}
                onAction={item.onClick}
              />
            ))}
          </div>
        ) : p.style === "palette" ? (
          <>
            <Button onClick={() => setOpen(true)}>
              <InlineMarkdownRenderer content={p.title} links={false} />
            </Button>
            <CommandPalette
              open={open}
              onOpenChange={setOpen}
              shortcut=""
              items={items.map((item) => ({
                ...item,
                label: item.text,
                displayLabel: item.label,
                icon: ArrowRight,
                onSelect: item.onClick,
              }))}
            />
          </>
        ) : p.style === "bar" ? (
          <ExpandableActionBar items={items} defaultExpanded />
        ) : p.style === "overflow" ? (
          <OverflowActions primaryActions={items.slice(0, 1)} overflowActions={items.slice(1)} />
        ) : p.style === "grid" ? (
          <BloomMenu
            items={p.options.map((o) => ({
              label: o.label,
              displayLabel: <InlineMarkdownRenderer content={o.label} links={false} />,
              icon: ArrowRight,
            }))}
            onSelect={(label) => {
              const option = p.options.find((o) => o.label === label);
              if (option) trigger(option.question);
            }}
          />
        ) : (
          <DropdownMenu>
            <DropdownMenuTrigger>
              <Button variant="outline">
                <InlineMarkdownRenderer content={p.title} links={false} />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              {items.map((o) => (
                <DropdownMenuItem key={o.id} onSelect={o.onClick}>
                  {o.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </Panel>
    );
  },
});
export * from "./schema";
