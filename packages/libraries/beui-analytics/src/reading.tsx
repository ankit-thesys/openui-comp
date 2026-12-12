"use client";
import { defineComponent } from "@openuidev/react-lang";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { Bookshelf, StarRating } from "./blocks";
import { InlineMarkdownRenderer } from "./components/InlineMarkdownRenderer";
import { markdownText } from "./components/InlineMarkdownRenderer/markdownText";
import { MarkDownRenderer } from "./components/MarkDownRenderer";
import { BookReaderSchema } from "./lib/BookReader/schema";
import {
  readingBook,
  shelfSchema,
  type PageData,
  type ReadingBook,
  type ReadingPosition,
} from "./reading-schema";
import { Button } from "./vendor/components/motion/button";
import { Card, CardContent, CardHeader, CardTitle } from "./vendor/components/motion/card";

const Host = createContext<{
  loadPage?: (id: number, page: number, signal: AbortSignal) => Promise<PageData>;
  onPosition?: (position: ReadingPosition) => void;
}>({});
export const ReadingHost = Host.Provider;
const cloth = ["#34445e", "#884c3c", "#37645c", "#875c38", "#5b526d", "#3d6476"];
const keyOf = (b: ReadingBook) =>
  b.catalogId ? "pg-" + b.catalogId : JSON.stringify([b.source, b.title, b.author]);
type Bookmark = { page: number; stars: number };
const start: Bookmark = { page: 1, stars: 0 };

function Reader({
  book,
  mark,
  onChange,
}: {
  book: ReadingBook;
  mark: Bookmark;
  onChange: (next: Bookmark) => void;
}) {
  const { loadPage, onPosition } = useContext(Host);
  const report = useRef(onPosition);
  report.current = onPosition;
  const [loaded, setLoaded] = useState<{ page: number; data: PageData } | null>(null),
    [error, setError] = useState(""),
    [attempt, setAttempt] = useState(0);
  const { page, stars } = mark;
  useEffect(() => {
    const controller = new AbortController();
    setError("");
    setLoaded(null);
    if (book.catalogId && loadPage)
      loadPage(book.catalogId, page, controller.signal)
        .then((data) => {
          if (!controller.signal.aborted) setLoaded({ page, data });
        })
        .catch(() => {
          if (!controller.signal.aborted) setError("This page is unavailable.");
        });
    return () => controller.abort();
  }, [book.catalogId, loadPage, page, attempt]);
  const section = book.sections?.[page - 1];
  const data = section
    ? { ...section, total: book.sections!.length }
    : loaded?.page === page
      ? loaded.data
      : undefined;
  const text = data?.text,
    heading = data?.heading;
  useEffect(() => {
    if (text && heading)
      report.current?.({
        title: book.title,
        author: book.author,
        source: book.source,
        catalogId: book.catalogId,
        page,
        heading,
        passage: text.slice(0, 2400),
        stars: stars || undefined,
      });
  }, [book.title, book.author, book.source, book.catalogId, page, heading, text, stars]);
  return (
    <article
      aria-label={"Read " + markdownText(book.title)}
      className="space-y-3 border-t border-border pt-4"
    >
      <div>
        <h3 className="text-lg font-semibold">
          <InlineMarkdownRenderer content={book.title} />
        </h3>
        <p className="text-sm text-muted-foreground">
          <InlineMarkdownRenderer content={book.author} /> ·{" "}
          {book.source === "catalog" ? (
            <a
              className="underline"
              href={"https://www.gutenberg.org/ebooks/" + book.catalogId}
              target="_blank"
              rel="noreferrer"
            >
              Project Gutenberg edition
            </a>
          ) : book.source === "provided" ? (
            "Provided text"
          ) : (
            "Original writing"
          )}
        </p>
      </div>
      {data ? (
        <>
          <h4 className="font-medium">
            <InlineMarkdownRenderer content={data.heading} />
          </h4>
          <div
            key={keyOf(book) + page}
            tabIndex={0}
            aria-label="Reading text"
            className="max-h-72 overflow-y-auto whitespace-pre-wrap rounded-lg bg-background p-4 font-serif text-base leading-relaxed"
          >
            {book.source === "catalog" ? data.text : <MarkDownRenderer textMarkdown={data.text} />}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button
              size="sm"
              variant="outline"
              disabled={page <= 1}
              onClick={() => onChange({ ...mark, page: page - 1 })}
            >
              Previous
            </Button>
            <span className="text-xs text-muted-foreground" aria-live="polite">
              {page} of {data.total}
            </span>
            <Button
              size="sm"
              variant="outline"
              disabled={page >= data.total}
              onClick={() => onChange({ ...mark, page: page + 1 })}
            >
              Next
            </Button>
            {data.total > 6 && (
              <form
                className="ml-auto flex items-center gap-1"
                onSubmit={(e) => {
                  e.preventDefault();
                  const input = e.currentTarget.elements.namedItem("page") as HTMLInputElement;
                  const to = input.valueAsNumber;
                  if (Number.isInteger(to) && to >= 1 && to <= data.total) {
                    onChange({ ...mark, page: to });
                    input.value = "";
                  }
                }}
              >
                <input
                  aria-label="Go to page"
                  type="number"
                  name="page"
                  required
                  min="1"
                  max={data.total}
                  placeholder="Page"
                  className="w-20 rounded-md border border-border bg-background px-2 py-1 text-sm"
                />
                <Button type="submit" size="sm" variant="outline">
                  Go
                </Button>
              </form>
            )}
          </div>
        </>
      ) : error ? (
        <div role="alert">
          {error}{" "}
          <Button size="sm" variant="outline" onClick={() => setAttempt((n) => n + 1)}>
            Retry
          </Button>
        </div>
      ) : (
        <p role="status">{loadPage ? "Loading page…" : "Open the source edition to read."}</p>
      )}
      <StarRating value={stars} onValueChange={(v) => onChange({ ...mark, stars: v })} />
    </article>
  );
}
export const BookReader = defineComponent({
  name: "BookReader",
  description:
    "Open one work directly at its first page. A reader can page through its source text and rate it.",
  props: BookReaderSchema,
  component: ({ props }) => {
    const b = readingBook.safeParse(props.book);
    return b.success ? <SingleBook key={keyOf(b.data)} book={b.data} /> : null;
  },
});
function SingleBook({ book }: { book: ReadingBook }) {
  const [mark, setMark] = useState(start);
  return (
    <Card>
      <CardContent className="p-4">
        <Reader book={book} mark={mark} onChange={setMark} />
      </CardContent>
    </Card>
  );
}
export const ReadingShelf = defineComponent({
  name: "ReadingShelf",
  description:
    "A set of selectable book spines with a reader below the shelf. Use for real catalog search results, the user's reading material, or newly authored collections.",
  props: shelfSchema,
  component: ({ props }) => {
    const [selected, setSelected] = useState<string | null>(null),
      [marks, setMarks] = useState<Record<string, Bookmark>>({});
    const result = shelfSchema.safeParse(props);
    if (!result.success) return null;
    const { title, books } = result.data;
    const book = books.find((b) => keyOf(b) === selected);
    return (
      <Card className="w-full min-w-0">
        <CardHeader>
          <CardTitle>
            <InlineMarkdownRenderer content={title} />
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Select a spine to read · {books.length} {books.length === 1 ? "work" : "works"}
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <Bookshelf
            books={books.map((b, i) => ({
              id: keyOf(b),
              title: markdownText(b.title),
              author: markdownText(b.author),
              displayTitle: <InlineMarkdownRenderer content={b.title} links={false} />,
              displayAuthor: <InlineMarkdownRenderer content={b.author} links={false} />,
              color: cloth[i % cloth.length],
            }))}
            value={selected}
            onValueChange={setSelected}
            height={170}
          />
          {book && selected && (
            <Reader
              key={selected}
              book={book}
              mark={marks[selected] ?? start}
              onChange={(mark) => setMarks((old) => ({ ...old, [selected]: mark }))}
            />
          )}
        </CardContent>
      </Card>
    );
  },
});
