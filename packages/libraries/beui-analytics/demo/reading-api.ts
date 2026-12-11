import { parse } from "csv-parse/sync";
import type { IncomingMessage, ServerResponse } from "node:http";
import { gunzipSync } from "node:zlib";
import { z } from "zod/v4";
import { shelfSchema, type ReadingBook } from "../src/reading-schema";

const catalogUrl = "https://www.gutenberg.org/cache/epub/feeds/pg_catalog.csv.gz";
type Entry = {
  id: number;
  title: string;
  author: string;
  searchTitle: string;
  searchAuthor: string;
  subjects: string;
};
const normalize = (s: string) =>
  s
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
async function remoteBytes(url: string, limit: number) {
  const response = await fetch(url, { signal: AbortSignal.timeout(45000) });
  if (!response.ok || !response.body) throw Error("Reading source returned " + response.status);
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > limit) {
        await reader.cancel();
        throw Error("This edition exceeds the inline reader limit.");
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  return Buffer.concat(chunks);
}
async function remoteText(url: string, limit: number) {
  const bytes = await remoteBytes(url, limit);
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return new TextDecoder("windows-1252").decode(bytes);
  }
}
async function loadCatalog(): Promise<Entry[]> {
  const rows: Record<string, string>[] = parse(
    gunzipSync(await remoteBytes(catalogUrl, 15_000_000), { maxOutputLength: 80_000_000 }),
    {
      columns: true,
      bom: true,
      skip_empty_lines: true,
    },
  );
  return rows
    .filter((r) => r.Type === "Text" && r.Language?.split(";").some((l) => l.trim() === "en"))
    .map((r) => {
      const title = r.Title.replace(/\s+/g, " ").trim();
      const author =
        r.Authors.split(";")
          .map((a) =>
            a
              .trim()
              .replace(/,?\s*\d{3,4}[?\d\s-]*$/, "")
              .replace(/^([^,]+),\s*(.+)$/, "$2 $1"),
          )
          .filter(Boolean)
          .join("; ") || "Unknown author";
      return {
        id: Number(r["Text#"]),
        title,
        author,
        searchTitle: normalize(title),
        searchAuthor: normalize(author),
        subjects: normalize(r.Subjects + " " + r.Bookshelves),
      };
    });
}
let catalog: Promise<Entry[]> | undefined,
  expires = 0;
function entries() {
  if (!catalog || Date.now() > expires) {
    expires = Date.now() + 86400000;
    catalog = loadCatalog().catch((err) => {
      catalog = undefined;
      throw err;
    });
  }
  return catalog;
}
export const bookSearch = z.object({
  query: z
    .string()
    .trim()
    .min(1)
    .max(120)
    .describe(
      "Title, author, or subject keywords, for example Jane Austen, detective fiction, or botany.",
    ),
  field: z
    .enum(["author", "title", "subject", "any"])
    .describe(
      "For books BY a person select author; for a named work select title; for books ABOUT a topic select subject.",
    ),
  limit: z
    .number()
    .int()
    .min(1)
    .max(12)
    .optional()
    .describe(
      "The exact number of spines requested. Results are displayed immediately. Default six when unspecified.",
    ),
  openBook: z
    .boolean()
    .optional()
    .describe("Open the best match directly when a specific title is requested for reading."),
});
export async function searchBooks({ query, field, limit = 6 }: z.infer<typeof bookSearch>) {
  const term = normalize(query),
    words = term.split(" ").filter(Boolean);
  if (!words.length) return [];
  const matches = [];
  for (const e of await entries()) {
    const fields =
      field === "author"
        ? [e.searchAuthor]
        : field === "title"
          ? [e.searchTitle]
          : field === "subject"
            ? [e.subjects, e.searchTitle]
            : [e.searchTitle, e.searchAuthor, e.subjects];
    if (!words.every((w) => fields.some((f) => f.includes(w)))) continue;
    const score =
      (e.searchAuthor === term ? 100 : 0) +
      (e.searchTitle === term ? 90 : 0) +
      (e.searchTitle.startsWith(term) ? 15 : 0) +
      (e.searchAuthor.startsWith(term) ? 10 : 0) +
      (e.searchTitle.includes(term) ? 5 : 0);
    matches.push({ e, score });
  }
  matches.sort((a, b) => b.score - a.score || a.e.id - b.e.id);
  const seen = new Set<string>(),
    books: ReadingBook[] = [];
  for (const { e } of matches) {
    const key = e.searchTitle + "|" + e.searchAuthor;
    if (seen.has(key)) continue;
    seen.add(key);
    books.push({ title: e.title, author: e.author, source: "catalog", catalogId: e.id });
    if (books.length >= limit) break;
  }
  return books;
}
export async function readingProblems(blocks: unknown, userMessages: string[]): Promise<string[]> {
  if (!Array.isArray(blocks)) return [];
  const problems: string[] = [];
  const supplied = userMessages.map((s) => s.replace(/\s+/g, " "));
  for (const node of blocks) {
    if (!node || !["BookReader", "ReadingShelf"].includes(node.typeName)) continue;
    const parsed = shelfSchema.safeParse(
      node.typeName === "ReadingShelf"
        ? node.props
        : { title: "Reader", books: [node.props?.book] },
    );
    if (!parsed.success) {
      problems.push(
        "Each book needs either a catalog ID or readable sections matching its source.",
      );
      continue;
    }
    for (const book of parsed.data.books) {
      if (book.source === "catalog") {
        const found = (await entries()).find((e) => e.id === book.catalogId);
        if (!found || found.title !== book.title || found.author !== book.author)
          problems.push("Use search_books to get the exact catalog title, author and book ID.");
      } else if (
        book.source === "provided" &&
        book.sections?.some((s) => !supplied.some((m) => m.includes(s.text.replace(/\s+/g, " "))))
      ) {
        problems.push(
          "Copy provided passages from the user's message verbatim. Label newly authored work original.",
        );
      }
    }
  }
  return problems;
}
export function paginate(text: string) {
  const pages: string[] = [];
  let page = "";
  for (const para of text
    .replace(/\r/g, "")
    .trim()
    .split(/\n\s*\n/)) {
    for (let i = 0; i < para.length; i += 2300) {
      const part = para.slice(i, i + 2300);
      if (page && page.length + part.length > 2400) {
        pages.push(page);
        page = "";
      }
      page += (page ? "\n\n" : "") + part;
    }
  }
  if (page) pages.push(page);
  return pages;
}
async function loadPages(id: number) {
  const digits = String(id);
  const dir = (digits.slice(0, -1) || "0").split("").join("/") + "/" + digits;
  for (const file of [digits + "-0.txt", digits + ".txt"]) {
    let raw: string;
    try {
      raw = await remoteText(
        "https://mirror.csclub.uwaterloo.ca/gutenberg/" + dir + "/" + file,
        8_000_000,
      );
    } catch (e) {
      if (e instanceof Error && e.message.endsWith("404")) continue;
      throw e;
    }
    const start = /^\*{3}\s*START OF (?:THE|THIS) PROJECT GUTENBERG E(?:BOOK|TEXT).*$/im.exec(raw);
    const finish = /^\*{3}\s*END OF (?:THE|THIS) PROJECT GUTENBERG E(?:BOOK|TEXT).*$/im.exec(raw);
    const pages = paginate(raw.slice(start ? start.index + start[0].length : 0, finish?.index));
    if (pages.length) return pages;
  }
  throw Error("This edition has no plain-text copy on the mirror.");
}
const cache = new Map<number, Promise<string[]>>();
function pagesFor(id: number) {
  let item = cache.get(id);
  if (!item) {
    item = loadPages(id).catch((e) => {
      cache.delete(id);
      throw e;
    });
    cache.set(id, item);
    if (cache.size > 10) cache.delete(cache.keys().next().value!);
  }
  return item;
}
export async function readingApi(req: IncomingMessage, res: ServerResponse) {
  const send = (code: number, body: unknown) => {
    res.writeHead(code, { "Content-Type": "application/json" });
    res.end(JSON.stringify(body));
  };
  if (req.method !== "GET") return send(405, { error: "GET required." });
  const url = new URL(req.url ?? "/", "http://localhost");
  const match = /^\/(\d{1,7})$/.exec(url.pathname);
  const page = Number(url.searchParams.get("page") ?? 1);
  if (!match || !Number.isSafeInteger(page) || page < 1)
    return send(400, { error: "Invalid book or page." });
  try {
    const pages = await pagesFor(Number(match[1]));
    if (page > pages.length) return send(404, { error: "Page not found." });
    return send(200, { heading: "Page " + page, text: pages[page - 1], total: pages.length });
  } catch {
    return send(502, {
      error: "This edition could not be loaded. Retry or open its source edition.",
    });
  }
}
