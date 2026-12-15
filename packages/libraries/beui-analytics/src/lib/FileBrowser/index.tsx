"use client";
import { defineComponent } from "@openuidev/react-lang";
import { useState } from "react";
import { markdownText } from "../../components/InlineMarkdownRenderer/markdownText";
import { Panel } from "../../components/Panel";
import { DownloadButton } from "../../vendor/components/motion/download-button";
import { FileTree, FileTreeFile, FileTreeFolder } from "../../vendor/components/motion/file-tree";
import { FileBrowserSchema } from "./schema";
export const FileBrowser = defineComponent({
  name: "FileBrowser",
  description:
    "Browse the supplied folders and file contents. Select a file to read it or download its exact text locally.",
  props: FileBrowserSchema,
  component: ({ props }) => {
    const [selected, setSelected] = useState("0:0");
    const result = FileBrowserSchema.safeParse(props);
    if (!result.success) return null;
    const p = result.data;
    const [folder, fileIndex] = selected.split(":").map(Number);
    const file = p.folders[folder]?.files[fileIndex] ?? p.folders[0].files[0];
    return (
      <Panel title={p.title}>
        <FileTree
          ariaLabel={markdownText(p.title)}
          defaultExpandedIds={["folder0"]}
          value={selected}
          onValueChange={(id) => {
            if (id.includes(":")) setSelected(id);
          }}
        >
          {p.folders.map((f, i) => (
            <FileTreeFolder key={i} value={"folder" + i} name={f.name}>
              {f.files.map((file, j) => (
                <FileTreeFile key={j} value={i + ":" + j} name={file.name} />
              ))}
            </FileTreeFolder>
          ))}
        </FileTree>
        <h4>{file.name}</h4>
        <pre className="whitespace-pre-wrap break-words">{file.text}</pre>
        <DownloadButton
          aria-label={"Download " + file.name}
          onDownload={(report) => {
            const href = URL.createObjectURL(
              new Blob([file.text], { type: "text/plain;charset=utf-8" }),
            );
            const a = document.createElement("a");
            a.href = href;
            a.download = file.name.replaceAll("/", "_").replaceAll("\\", "_");
            a.click();
            setTimeout(() => URL.revokeObjectURL(href), 1000);
            report(1);
          }}
        />
      </Panel>
    );
  },
});
export * from "./schema";
