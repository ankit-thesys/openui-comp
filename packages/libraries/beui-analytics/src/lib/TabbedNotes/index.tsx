"use client";
import { defineComponent } from "@openuidev/react-lang";
import { FileText } from "lucide-react";
import { useState } from "react";
import { InlineMarkdownRenderer } from "../../components/InlineMarkdownRenderer";
import { markdownText } from "../../components/InlineMarkdownRenderer/markdownText";
import { MarkDownRenderer } from "../../components/MarkDownRenderer";
import { Panel } from "../../components/Panel";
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
