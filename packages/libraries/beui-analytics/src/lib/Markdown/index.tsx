"use client";
import { defineComponent } from "@openuidev/react-lang";
import { MarkDownRenderer } from "../../components/MarkDownRenderer";
import { MarkdownSchema } from "./schema";

export const Markdown = defineComponent({
  name: "Markdown",
  description:
    "Readable narrative, instructions, context or a takeaway alongside other blocks. Use DataTable when the reader needs sorting.",
  props: MarkdownSchema,
  component: ({ props }) => (
    <MarkDownRenderer className="col-span-full" textMarkdown={props.text} listLeadIn="spaced" />
  ),
});
export * from "./schema";
