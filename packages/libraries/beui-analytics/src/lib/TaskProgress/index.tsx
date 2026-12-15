"use client";
import { defineComponent } from "@openuidev/react-lang";
import { InlineMarkdownRenderer } from "../../components/InlineMarkdownRenderer";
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
    return (
      <TodoList
        title={<InlineMarkdownRenderer content={p.title} links={false} />}
        items={p.tasks.map((t, i) => ({
          ...t,
          title: <InlineMarkdownRenderer content={t.title} links={false} />,
          id: String(i),
        }))}
      />
    );
  },
});
export * from "./schema";
