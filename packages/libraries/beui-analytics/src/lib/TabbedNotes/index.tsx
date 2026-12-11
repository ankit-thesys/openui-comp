"use client";
import { defineComponent } from "@openuidev/react-lang";
import { Panel } from "../../components/Panel";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../vendor/components/motion/tabs";
import { TabbedNotesSchema } from "./schema";

export const TabbedNotes = defineComponent({
  name: "TabbedNotes",
  description: "Compare named options or topics in tabs with a different body for each option.",
  props: TabbedNotesSchema,
  component: ({ props }) => {
    const parsed = TabbedNotesSchema.safeParse(props);
    if (!parsed.success) return null;
    const p = parsed.data;
    return (
      <Panel title={p.title}>
        <Tabs defaultValue="0">
          <TabsList>
            {p.items.map((s, i) => (
              <TabsTrigger key={i} value={String(i)}>
                {s.label}
              </TabsTrigger>
            ))}
          </TabsList>
          {p.items.map((s, i) => (
            <TabsContent key={i} value={String(i)}>
              {s.body}
            </TabsContent>
          ))}
        </Tabs>
      </Panel>
    );
  },
});
export * from "./schema";
