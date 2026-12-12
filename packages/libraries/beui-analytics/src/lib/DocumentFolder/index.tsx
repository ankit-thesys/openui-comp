"use client";
import { defineComponent } from "@openuidev/react-lang";
import { InlineMarkdownRenderer } from "../../components/InlineMarkdownRenderer";
import { markdownText } from "../../components/InlineMarkdownRenderer/markdownText";
import { MarkDownRenderer } from "../../components/MarkDownRenderer";
import { ProjectFolder } from "../../vendor/components/motion/project-folder";
import { DocumentFolderSchema } from "./schema";

export const DocumentFolder = defineComponent({
  name: "DocumentFolder",
  description:
    "Open a project folder with up to five short documents supplied in the conversation.",
  props: DocumentFolderSchema,
  component: ({ props }) => {
    const result = DocumentFolderSchema.safeParse(props);
    if (!result.success) return null;
    const p = result.data;
    return (
      <ProjectFolder
        title={markdownText(p.title)}
        displayTitle={<InlineMarkdownRenderer content={p.title} links={false} />}
        description={
          p.description && <InlineMarkdownRenderer content={p.description} links={false} />
        }
        previews={p.documents.map((d, i) => ({
          id: String(i),
          content: (
            <article className="size-full overflow-auto p-4">
              <h3>
                <InlineMarkdownRenderer content={d.title} />
              </h3>
              <MarkDownRenderer textMarkdown={d.text} />
            </article>
          ),
        }))}
      />
    );
  },
});
export * from "./schema";
