import assert from "node:assert/strict";
import { after, test } from "node:test";
import { createServer } from "vite";

// Node runs this test file in an isolated child process. All requests below use a mock fetch.
process.env.THESYS_API_KEY_DEV = "unused-in-mocked-search";
const server = await createServer({
  configFile: false,
  server: { middlewareMode: true, hmr: false, ws: false },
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
  assert.equal(result.length, 1);
  assert.equal(result[0].url, "https://example.org/");
  assert.equal(result[0].title, "Source");
  assert.equal(result[0].text.length, 1400);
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
  assert.equal(result[0].page, "https://example.org/photo");
  assert.equal(result[0].src, "https://example.org/a.jpg");
});
test("rate limits propagate without a retry or fabricated results", async (t) => {
  setup(t, [new Response(null, { status: 429 })]);
  await assert.rejects(
    searchThesys("web", { query: "test" }, new AbortController().signal),
    /HTTP 429/,
  );
});

test("only web search forwards source and location filters", async (t) => {
  const requests = [];
  t.mock.method(globalThis, "fetch", async (_, options) => {
    requests.push(JSON.parse(options.body));
    return http([]);
  });
  for (const kind of ["web", "images"])
    await searchThesys(
      kind,
      { query: "Victoria Memorial", count: 2, domains: ["example.org"], country: "IN" },
      new AbortController().signal,
    );
  assert.deepEqual(requests, [
    {
      query: "Victoria Memorial",
      num_results: 2,
      include_domains: ["example.org"],
      user_location: "IN",
    },
    { query: "Victoria Memorial", num_results: 2 },
  ]);
});

test("a lookup returns evidence for composition without sending a map or forecast", async (t) => {
  const { readTool } = await server.ssrLoadModule("/demo/read-tools.ts");
  const results = [
    {
      name: "Kolkata",
      admin1: "West Bengal",
      country: "India",
      latitude: 22.57,
      longitude: 88.36,
      timezone: "Asia/Kolkata",
    },
  ];
  const daily = { time: ["2026-12-13"], temperature_2m_min: [20], temperature_2m_max: [28] };
  setup(t, [
    http(results),
    Response.json({ daily }),
    http(results),
    new Response(null, { status: 503 }),
  ]);
  const lookup = () =>
    readTool(
      "lookup_destination",
      { place: "Kolkata", weather: true },
      new AbortController().signal,
    );
  const result = await lookup();
  assert.deepEqual(Object.keys(result).sort(), ["data", "summary"]);
  assert.equal(result.data.places[0].region, "West Bengal, India");
  assert.deepEqual(result.data.days, [{ date: "2026-12-13", low: 20, high: 28 }]);
  const partial = await lookup();
  assert.equal(partial.data.places[0].name, "Kolkata");
  assert.deepEqual(partial.data.days, []);
  assert.match(partial.summary, /unavailable/);
});

test("travel helpers handle a half-hour offset, unknown currency and overspending", async () => {
  const { localTime, tripBudget, budgetInput } = await server.ssrLoadModule("/demo/travel.ts");
  const clock = localTime("Asia/Kolkata", new Date("2026-12-12T21:10:00Z"));
  assert.equal(clock.date, "2026-12-13");
  assert.equal(clock.time, "02:40");
  const result = tripBudget(budgetInput.parse({ total: 5000, nights: 3 }));
  assert.equal(result.perNight, 1666.66);
  assert.equal(result.currency, null);
  assert.equal(
    tripBudget(budgetInput.parse({ total: 36000, nights: 3, travelers: 2, fixedCosts: 6000 }))
      .perPersonPerNight,
    5000,
  );
  const over = tripBudget(budgetInput.parse({ total: 40, nights: 1, fixedCosts: 50 }));
  assert.equal(over.remaining, -10);
  assert.equal(over.perNight, 0);
  assert.equal(budgetInput.safeParse({ total: 5000, nights: 0 }).success, false);
});

test("photo tours request ten distinct credited images by default and honor explicit counts", async (t) => {
  const requests = [];
  const photos = Array.from({ length: 12 }, (_, i) => ({
    image_url: "https://example.org/" + i + ".jpg",
    title: "Stop " + i,
    thumbnail_url: "https://example.org/" + i + "-thumb.jpg",
    page_url: "https://example.org/photo/" + i,
  }));
  t.mock.method(globalThis, "fetch", async (_, opts) => {
    requests.push(JSON.parse(opts.body).num_results);
    return http([photos[0], { ...photos[0], image_url: photos[0].image_url + "#copy" }, ...photos]);
  });
  for (const count of [undefined, 2]) {
    const result = await searchThesys(
      "images",
      { query: "Bridge", count },
      new AbortController().signal,
    );
    assert.equal(result.length, count ?? 10);
    assert.equal(result[1].page, photos[1].page_url);
    assert.equal(result[1].thumbnail, photos[1].thumbnail_url);
    assert.equal(new Set(result.map((p) => p.src)).size, result.length);
  }
  assert.deepEqual(requests, [10, 2]);
});

test("one photo tour interleaves two requested views and deduplicates across sources", async (t) => {
  const photo = (id) => ({
    title: id,
    image_url: "https://example.org/" + id + ".jpg",
    page_url: "https://example.org/" + id,
  });
  const queries = [];
  t.mock.method(globalThis, "fetch", async (_, opts) => {
    const { query } = JSON.parse(opts.body);
    queries.push(query);
    return http((query === "day" ? ["a", "b", "c"] : ["d", "a", "e"]).map(photo));
  });
  const { readTool } = await server.ssrLoadModule("/demo/read-tools.ts");
  const result = await readTool(
    "search_images",
    { query: "day", alternateQuery: "night", count: 4 },
    new AbortController().signal,
  );
  assert.deepEqual(queries, ["day", "night"]);
  assert.equal(result.data.openuiReference, "searchPhotos");
  assert.equal(result.data.resultCount, 4);
  assert.deepEqual(
    result.data.results.map((p) => p.alt),
    ["a", "d", "b", "c"],
  );
  assert.equal(result.chatProgram, undefined);
});
