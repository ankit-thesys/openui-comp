"use client";
import { defineComponent } from "@openuidev/react-lang";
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
        title={p.title}
        description={p.description}
        previews={p.documents.map((d, i) => ({
          id: String(i),
          content: (
            <article className="size-full overflow-auto p-4">
              <h3>{d.title}</h3>
              <p className="whitespace-pre-wrap">{d.text}</p>
            </article>
          ),
        }))}
      />
    );
  },
});
export * from "./schema";
