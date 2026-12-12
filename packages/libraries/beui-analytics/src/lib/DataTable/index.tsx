"use client";
import { defineComponent } from "@openuidev/react-lang";
import { InlineMarkdownRenderer } from "../../components/InlineMarkdownRenderer";
import { Panel, empty } from "../../components/Panel";
import { Table } from "../../vendor/components/motion/table";
import { DataTableSchema } from "./schema";
export const DataTable = defineComponent({
  name: "DataTable",
  description: "Sortable read-only detail rows; supply cells in column order.",
  props: DataTableSchema,
  component: ({ props: p }) => (
    <Panel title={p.title}>
      {p.rows?.length ? (
        <Table<Array<string | number>>
          height={Math.min(300, (p.rows.length + 1) * 42)}
          data={p.rows}
          columns={(p.columns ?? []).map((header, i) => ({
            key: String(i),
            header: <InlineMarkdownRenderer content={header} links={false} />,
            sortable: true,
            cell: (row) => {
              const value = row[i];
              return typeof value === "string" ? <InlineMarkdownRenderer content={value} /> : value;
            },
            sortValue: (row) => row[i] ?? "",
          }))}
        />
      ) : (
        empty
      )}
    </Panel>
  ),
});
export * from "./schema";
