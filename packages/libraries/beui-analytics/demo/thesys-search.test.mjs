import assert from "node:assert/strict";
import { after, test } from "node:test";
import { createServer } from "vite";

// Node runs this test file in an isolated child process. All requests below use a mock fetch.
process.env.THESYS_API_KEY_DEV = "unused-in-mocked-search";
const server = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false },
});
const { searchThesys, searchInput } = await server.ssrLoadModule("/demo/thesys-search.ts");
after(() => server.close());
function setup(t, replies) {
  t.mock.method(globalThis, "fetch", async () => {
    assert(replies.length, "Unexpected search request");
    return replies.shift();
  });
}
const http = (results) => Response.json({ results });

test("web results retain real URLs and fit the requested count and text budget", async (t) => {
  t.mock.method(globalThis, "fetch", async () =>
    http([
      { title: "Invalid URL", url: "file:///tmp/not-a-web-page" },
      { title: "Source", url: "https://example.org/", text: "a".repeat(1800) },
      { title: "Another", url: "https://example.com/" },
    ]),
  );
  const result = await searchThesys(
    "web",
    searchInput.parse({ query: "test", count: 1 }),
    new AbortController().signal,
  );
  assert.deepEqual(result.items, [{ label: "Source", url: "https://example.org/" }]);
  assert.equal(result.rows[0].text.length, 1400);
});
test("image search retries a 500 once and preserves the credited source page", async (t) => {
  const replies = [
    new Response(null, { status: 500 }),
    http([
      {
        title: "Example",
        image_url: "https://example.org/a.jpg",
        page_url: "https://example.org/photo",
      },
    ]),
  ];
  setup(t, replies);
  const result = await searchThesys("images", { query: "test" }, new AbortController().signal);
  assert.deepEqual(replies, []);
  assert.equal(result.items[0].page, "https://example.org/photo");
  assert.equal(result.items[0].src, "https://example.org/a.jpg");
});
test("rate limits propagate without a retry or fabricated results", async (t) => {
  setup(t, [new Response(null, { status: 429 })]);
  await assert.rejects(
    searchThesys("web", { query: "test" }, new AbortController().signal),
    /HTTP 429/,
  );
});
