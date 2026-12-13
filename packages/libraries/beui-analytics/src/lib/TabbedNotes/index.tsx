"use client";
import { defineComponent } from "@openuidev/react-lang";
import { FileText } from "lucide-react";
import { useState } from "react";
import { InlineMarkdownRenderer } from "../../components/InlineMarkdownRenderer";
import { markdownText } from "../../components/InlineMarkdownRenderer/markdownText";
import { MarkDownRenderer } from "../../components/MarkDownRenderer";
import { Panel } from "../../components/Panel";
import { BounceSidebar } from "../../vendor/components/motion/bounce-sidebar";
import { Dock, DockItem } from "../../vendor/components/motion/dock";
import { ExpandableTabs } from "../../vendor/components/motion/expandable-tabs";
import { MorphingTabs } from "../../vendor/components/motion/morphing-tabs";
import { PreviewRail } from "../../vendor/components/motion/preview-rail";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../vendor/components/motion/tabs";
import { TabbedNotesSchema } from "./schema";

export const TabbedNotes = defineComponent({
  name: "TabbedNotes",
  description: "Compare named options or topics in tabs with a different body for each option.",
  props: TabbedNotesSchema,
  component: ({ props }) => {
    const [active, setActive] = useState("0");
    const parsed = TabbedNotesSchema.safeParse(props);
    if (!parsed.success) return null;
    const p = parsed.data;
    const items = p.items.map((item, i) => ({
      id: String(i),
      label: markdownText(item.label),
      displayLabel: <InlineMarkdownRenderer content={item.label} links={false} />,
      content: <MarkDownRenderer textMarkdown={item.body} />,
      icon: <FileText />,
    }));
    if (p.style === "sidebar" || p.style === "dock") {
      const current = items[Number(active)] ?? items[0];
      const sidebar = p.style === "sidebar";
      return (
        <Panel title={p.title}>
          <div className={sidebar ? "flex flex-wrap items-start gap-4" : "space-y-3"}>
            {sidebar ? (
              <BounceSidebar
                ariaLabel={markdownText(p.title)}
                className="min-w-0 flex-[1_1_10rem]"
                items={items.map((item) => ({ id: item.id, label: item.displayLabel }))}
                value={current.id}
                onValueChange={setActive}
              />
            ) : (
              <div className="max-w-full overflow-x-auto py-1">
                <Dock className="shadow-none" size={36}>
                  {items.map((item, i) => (
                    <DockItem
                      key={item.id}
                      aria-label={item.label}
                      active={current.id === item.id}
                      onClick={() => setActive(item.id)}
                    >
                      <span className="text-sm tabular-nums">{i + 1}</span>
                    </DockItem>
                  ))}
                </Dock>
              </div>
            )}
            <div className="min-w-0 flex-[3_1_18rem] space-y-2" aria-live="polite">
              <h4 className="font-semibold">{current.displayLabel}</h4>
              {current.content}
            </div>
          </div>
        </Panel>
      );
    }
    if (p.style === "rail")
      return (
        <Panel title={p.title}>
          <PreviewRail
            label={markdownText(p.title)}
            orientation="horizontal"
            items={items}
            activeId={active}
            onActiveChange={setActive}
          />
          <h4>{items[Number(active)]?.displayLabel}</h4>
          {items[Number(active)]?.content}
        </Panel>
      );
    if (p.style === "compact")
      return (
        <Panel title={p.title}>
          <ExpandableTabs items={items} />
        </Panel>
      );
    if (p.style === "reorder")
      return (
        <Panel title={p.title}>
          <MorphingTabs items={items} />
        </Panel>
      );
    return (
      <Panel title={p.title}>
        <Tabs defaultValue="0">
          <TabsList>
            {items.map((s, i) => (
              <TabsTrigger key={i} value={String(i)}>
                {s.displayLabel}
              </TabsTrigger>
            ))}
          </TabsList>
          {items.map((s, i) => (
            <TabsContent key={i} value={String(i)}>
              {s.content}
            </TabsContent>
          ))}
        </Tabs>
      </Panel>
    );
  },
});
export * from "./schema";
