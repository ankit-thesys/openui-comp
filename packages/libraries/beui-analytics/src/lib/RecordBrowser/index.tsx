"use client";
import { defineComponent } from "@openuidev/react-lang";
import { useState } from "react";
import { MarkDownRenderer } from "../../components/MarkDownRenderer";
import { Panel } from "../../components/Panel";
import { MorphingSearch } from "../../vendor/components/motion/morphing-search";
import { Pagination } from "../../vendor/components/motion/pagination";
import { RecordBrowserSchema } from "./schema";
export const RecordBrowser = defineComponent({
  name: "RecordBrowser",
  description:
    "Browse and search supplied records, jump to a matching record and page through the details. Use for a directory, list of venues or issue index.",
  props: RecordBrowserSchema,
  component: ({ props }) => {
    const [selected, setSelected] = useState(0);
    const result = RecordBrowserSchema.safeParse(props);
    if (!result.success) return null;
    const p = result.data;
    const index = Math.min(selected, p.records.length - 1);
    const record = p.records[index];
    return (
      <Panel title={p.title}>
        <MorphingSearch
          shortcut=""
          placeholder={"Search " + p.title}
          items={p.records.map((r, i) => ({
            id: String(i),
            title: r.label,
            description: r.detail,
          }))}
          onSelect={(r) => setSelected(Number(r.id))}
        />
        <h4>{record.label}</h4>
        <MarkDownRenderer textMarkdown={record.detail} />
        <Pagination
          page={index + 1}
          totalPages={p.records.length}
          onPageChange={(page) => setSelected(page - 1)}
        />
      </Panel>
    );
  },
});
export * from "./schema";
