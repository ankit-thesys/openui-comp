"use client";
import { defineComponent } from "@openuidev/react-lang";
import { InlineMarkdownRenderer } from "../../components/InlineMarkdownRenderer";
import { MarkDownRenderer } from "../../components/MarkDownRenderer";
import {
  Alert,
  AlertClose,
  AlertContent,
  AlertDescription,
  AlertTitle,
} from "../../vendor/components/motion/alert";
import { NoticeSchema } from "./schema";
export const Notice = defineComponent({
  name: "Notice",
  description: "Explain a relevant warning, success or change with a dismissible notice.",
  props: NoticeSchema,
  component: ({ props }) => {
    const result = NoticeSchema.safeParse(props);
    if (!result.success) return null;
    const p = result.data;
    return (
      <Alert variant={p.tone}>
        <AlertContent>
          <AlertTitle>
            <InlineMarkdownRenderer content={p.title} />
          </AlertTitle>
          <AlertDescription>
            <MarkDownRenderer textMarkdown={p.message} />
          </AlertDescription>
        </AlertContent>
        <AlertClose />
      </Alert>
    );
  },
});
export * from "./schema";
