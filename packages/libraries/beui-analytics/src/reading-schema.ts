import { z } from "zod/v4";

export const readingSection = z.object({
  heading: z
    .string()
    .trim()
    .min(1)
    .describe("Section or chapter title, or a page label for continuous text."),
  text: z
    .string()
    .trim()
    .min(1)
    .describe("The actual reading text. Preserve paragraphs and line breaks."),
});
export const readingBook = z
  .object({
    title: z.string().trim().min(1).describe("Title displayed on the spine and in the reader."),
    author: z
      .string()
      .trim()
      .min(1)
      .describe("Credited author from the source; use an honest byline for original writing."),
    source: z
      .enum(["catalog", "provided", "original"])
      .describe(
        "catalog = verified search_books result; provided = text supplied by the reader; original = newly written for this conversation.",
      ),
    catalogId: z
      .number()
      .int()
      .positive()
      .optional()
      .describe("Exact Project Gutenberg number from search_books, for a catalog title."),
    sections: z
      .array(readingSection)
      .min(1)
      .optional()
      .describe(
        "Ordered, readable sections for provided or original work. A catalog book loads its pages from the host.",
      ),
  })
  .refine(
    (b) =>
      b.source === "catalog"
        ? Boolean(b.catalogId) && !b.sections
        : Boolean(b.sections) && !b.catalogId,
    "Supply a catalog ID for a catalog book, or sections for provided/original work.",
  );
export const shelfSchema = z.object({
  title: z.string().trim().min(1).describe("Short description of what connects the books."),
  books: z
    .array(readingBook)
    .min(1)
    .describe("Books in reading order. Each book can open independently."),
});
export type ReadingBook = z.infer<typeof readingBook>;
export type PageData = z.infer<typeof readingSection> & { total: number };
export type ReadingPosition = {
  title: string;
  author: string;
  source: ReadingBook["source"];
  catalogId?: number;
  page: number;
  heading: string;
  passage: string;
  stars?: number;
};
