"use client";
import { defineComponent } from "@openuidev/react-lang";
import { createContext, useContext, useState } from "react";
import { InlineMarkdownRenderer } from "../../components/InlineMarkdownRenderer";
import { Panel } from "../../components/Panel";
import { Checkbox } from "../../vendor/components/motion/checkbox";
import { TaskChecklistSchema, type TaskChecklistProps } from "./schema";
export type ChecklistSelection = {
  title: string;
  tasks: { id: string; label: string; done: boolean }[];
};
export const ChecklistHost = createContext<((value: ChecklistSelection) => void) | undefined>(
  undefined,
);
function Checklist({ title, items }: TaskChecklistProps) {
  const emit = useContext(ChecklistHost);
  const [changes, setChanges] = useState<Record<string, boolean>>({});
  const tasks = (items ?? [])
    .filter(Boolean)
    .map((task) => ({ ...task, done: changes[task.id] ?? task.done }));
  return (
    <Panel title={title}>
      <p aria-live="polite">
        {tasks.filter((t) => t.done).length} of {tasks.length} complete
      </p>
      {tasks.map((task) => (
        <Checkbox
          key={task.id}
          label={<InlineMarkdownRenderer content={task.label} links={false} />}
          checked={task.done}
          onCheckedChange={(done) => {
            setChanges((prev) => ({ ...prev, [task.id]: done }));
            emit?.({ title, tasks: tasks.map((t) => (t.id === task.id ? { ...t, done } : t)) });
          }}
        />
      ))}
    </Panel>
  );
}
export const TaskChecklist = defineComponent({
  name: "TaskChecklist",
  description:
    "Track concrete tasks, tick off completed work, and use the current selection in a follow-up.",
  props: TaskChecklistSchema,
  component: ({ props }) => <Checklist {...props} />,
});
export * from "./schema";
