import { z } from "zod/v4";
import { webUrl } from "../src/shared/web-fields";
export const searchInput = z.object({
  query: z
    .string()
    .trim()
    .min(1)
    .max(2048)
    .describe("Specific search terms for the person’s request."),
  count: z
    .number()
    .int()
    .min(1)
    .max(10)
    .optional()
    .describe("Maximum result count, defaults to five."),
});
const photoCount = 10;
export const imageSearchInput = searchInput.extend({
  alternateQuery: searchInput.shape.query
    .optional()
    .describe(
      "Second complete query for a requested contrast, such as day and night views of the same landmark. Results are mixed into one set. Omit for a single subject.",
    ),
  count: searchInput.shape.count.describe(
    "Maximum photos. Omit for a full set of 10. Honor a requested quantity or use a smaller count for a brief illustration.",
  ),
});
export const webSearchInput = searchInput.extend({
  domains: z
    .array(
      z
        .string()
        .trim()
        .regex(/^(?:[a-z0-9-]+\.)+[a-z]{2,}$/i),
    )
    .min(1)
    .max(10)
    .optional()
    .describe(
      "Restrict to these host names when a person asks for specific sources. Omit for general research.",
    ),
  country: z
    .string()
    .regex(/^[A-Z]{2}$/)
    .optional()
    .describe("Two-letter country code for region-specific results."),
});
const page = z.object({ title: z.string(), url: webUrl, text: z.string().nullish() });
const image = z.object({
  title: z.string(),
  image_url: webUrl,
  thumbnail_url: webUrl.nullish().catch(undefined),
  page_url: webUrl,
  width: z.number().int().positive().nullish(),
  height: z.number().int().positive().nullish(),
});
export async function searchThesys(
  kind: "web" | "images",
  args: z.infer<typeof webSearchInput> & { alternateQuery?: string },
  signal: AbortSignal,
) {
  const key = process.env.THESYS_API_KEY_DEV;
  if (!key) throw new Error("The Thesys development search key is missing.");
  const limit = args.count ?? (kind === "images" ? photoCount : 5);
  async function fetchCandidates(query: string) {
    const request = {
      method: "POST",
      signal,
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + key },
      body: JSON.stringify({
        query,
        num_results: limit,
        ...(kind === "web" ? { include_domains: args.domains, user_location: args.country } : {}),
      }),
    };
    const url = "https://api.dev.thesys.dev/v1/search/" + kind;
    let response = await fetch(url, request);
    if (response.status === 500 && !signal.aborted) response = await fetch(url, request);
    if (!response.ok)
      throw new Error("Thesys " + kind + " search returned HTTP " + response.status + ".");
    const { results: candidates } = z
      .object({ results: z.array(z.unknown()) })
      .parse(await response.json());
    return candidates;
  }
  const alternate = args.alternateQuery;
  let candidates: unknown[];
  if (
    kind === "images" &&
    limit > 1 &&
    alternate &&
    alternate.toLowerCase() !== args.query.toLowerCase()
  ) {
    const [first, second] = await Promise.allSettled([
      fetchCandidates(args.query),
      fetchCandidates(alternate),
    ]);
    signal.throwIfAborted();
    if (first.status === "rejected" && second.status === "rejected") throw first.reason;
    const a = first.status === "fulfilled" ? first.value : [];
    const b = second.status === "fulfilled" ? second.value : [];
    // Alternate ranking positions so both views survive the overall limit.
    candidates = [];
    for (let i = 0; i < Math.max(a.length, b.length); i++) {
      if (i < a.length) candidates.push(a[i]);
      if (i < b.length) candidates.push(b[i]);
    }
  } else {
    candidates = await fetchCandidates(args.query);
  }
  if (kind === "web") {
    const pages = candidates
      .map((r) => page.safeParse(r))
      .flatMap((r) =>
        r.success
          ? [
              {
                title: r.data.title || new URL(r.data.url).hostname,
                url: r.data.url,
                text: r.data.text?.slice(0, 1400),
              },
            ]
          : [],
      )
      .slice(0, limit);
    return pages;
  }
  const seen = new Set<string>();
  const images = [];
  for (const candidate of candidates) {
    const parsed = image.safeParse(candidate);
    if (!parsed.success) continue;
    const data = parsed.data;
    const identity = new URL(data.image_url);
    identity.hash = "";
    if (seen.has(identity.href)) continue;
    seen.add(identity.href);
    images.push({
      alt: data.title.trim() || new URL(data.page_url).hostname,
      src: data.image_url,
      page: data.page_url,
      thumbnail: data.thumbnail_url ?? undefined,
      width: data.width ?? undefined,
      height: data.height ?? undefined,
    });
    if (images.length >= limit) break;
  }
  return images;
}
