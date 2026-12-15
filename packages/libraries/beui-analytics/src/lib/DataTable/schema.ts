import { z } from "zod/v4";

export const DataTableSchema = z.object({
  title: z.string().describe("Short heading that identifies what is measured."),
  columns: z
    .array(z.string())
    .describe("Column headings in reading order. Headings and text cells accept inline Markdown."),
  rows: z
    .array(z.array(z.union([z.string(), z.number()])))
    .describe("One array per observation, with exactly one cell per column."),
});
export type DataTableProps = z.infer<typeof DataTableSchema>;
