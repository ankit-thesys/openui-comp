"use client";
import { defineComponent } from "@openuidev/react-lang";
import { TodoList } from "../../vendor/components/agents/todo-list";
import { TaskProgressSchema } from "./schema";
export const TaskProgress = defineComponent({
  name: "TaskProgress",
  description:
    "Show supplied work and each task’s status. Use TaskChecklist when the reader needs to check off items.",
  props: TaskProgressSchema,
  component: ({ props }) => {
    const result = TaskProgressSchema.safeParse(props);
    if (!result.success) return null;
    const p = result.data;
    return <TodoList title={p.title} items={p.tasks.map((t, i) => ({ ...t, id: String(i) }))} />;
  },
});
export * from "./schema";
