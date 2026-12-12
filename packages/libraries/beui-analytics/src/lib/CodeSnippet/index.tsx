"use client";
import { defineComponent } from "@openuidev/react-lang";
import { InlineMarkdownRenderer } from "../../components/InlineMarkdownRenderer";
import { Panel } from "../../components/Panel";
import { CodeBlock } from "../../vendor/components/agents/code-block";
import { CodeSnippetSchema } from "./schema";

export const CodeSnippet = defineComponent({
  name: "CodeSnippet",
  description: "Display copyable source code, configuration or terminal commands.",
  props: CodeSnippetSchema,
  component: ({ props }) => {
    const parsed = CodeSnippetSchema.safeParse(props);
    if (!parsed.success) return null;
    const p = parsed.data;
    return (
      <Panel title={p.title}>
        <CodeBlock
          code={p.code}
          language={p.language}
          filename={<InlineMarkdownRenderer content={p.title} links={false} />}
        />
      </Panel>
    );
  },
});
export * from "./schema";
