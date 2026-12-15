"use client";
import { defineComponent } from "@openuidev/react-lang";
import { Check, Undo2 } from "lucide-react";
import { createContext, useContext, useState } from "react";
import { InlineMarkdownRenderer } from "../../components/InlineMarkdownRenderer";
import { markdownText } from "../../components/InlineMarkdownRenderer/markdownText";
import { Panel } from "../../components/Panel";
import { Checkbox } from "../../vendor/components/motion/checkbox";
import { ClickBurst } from "../../vendor/components/motion/click-burst";
import { SwipeableList } from "../../vendor/components/motion/swipeable-list";
import { TaskChecklistSchema, type TaskChecklistProps } from "./schema";
export type ChecklistSelection = {
  title: string;
  tasks: { id: string; label: string; done: boolean }[];
};
export const ChecklistHost = createContext<((value: ChecklistSelection) => void) | undefined>(
  undefined,
);
function Checklist({ title, items, style }: TaskChecklistProps) {
  const emit = useContext(ChecklistHost);
  const [changes, setChanges] = useState<Record<string, boolean>>({});
  const tasks = (items ?? [])
    .filter(Boolean)
    .map((task) => ({ ...task, done: changes[task.id] ?? task.done }));
  function change(id: string, done: boolean) {
    setChanges((prev) => ({ ...prev, [id]: done }));
    emit?.({ title, tasks: tasks.map((t) => (t.id === id ? { ...t, done } : t)) });
  }
  const checkbox = (task: (typeof tasks)[number]) => (
    <ClickBurst key={task.id} enabled={!task.done} count={7} className="block">
      <Checkbox
        label={<InlineMarkdownRenderer content={task.label} links={false} />}
        checked={task.done}
        onCheckedChange={(done) => change(task.id, done)}
      />
    </ClickBurst>
  );
  return (
    <Panel title={title}>
      <p aria-live="polite">
        {tasks.filter((t) => t.done).length} of {tasks.length} complete
      </p>
      {style === "swipe" ? (
        <>
          <p className="text-xs text-muted-foreground">Swipe left for actions or tick the box.</p>
          <SwipeableList
            items={tasks.map((task) => ({
              id: task.id,
              title: markdownText(task.label),
              content: checkbox(task),
              rightActions: [
                {
                  id: "toggle",
                  label: (task.done ? "Reopen " : "Complete ") + markdownText(task.label),
                  icon: task.done ? <Undo2 /> : <Check />,
                  onClick: () => change(task.id, !task.done),
                },
              ],
            }))}
          />
        </>
      ) : (
        tasks.map(checkbox)
      )}
    </Panel>
  );
}
export const TaskChecklist = defineComponent({
  name: "TaskChecklist",
  description:
    "Track concrete tasks, tick off completed work, and use the current selection in a follow-up.",
  props: TaskChecklistSchema,
  component: ({ props }) => {
    const result = TaskChecklistSchema.safeParse(props);
    return result.success ? <Checklist {...result.data} /> : null;
  },
});
export * from "./schema";
