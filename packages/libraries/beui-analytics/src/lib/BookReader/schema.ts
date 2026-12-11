import { z } from "zod/v4";
import { readingBook } from "../../reading-schema";
export const BookReaderSchema = z.object({
  book: readingBook.describe(
    "The selected catalog book or a work with its complete supplied sections.",
  ),
});
export type BookReaderProps = z.infer<typeof BookReaderSchema>;
