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
  page_url: webUrl,
  width: z.number().int().positive().nullish(),
  height: z.number().int().positive().nullish(),
});
export async function searchThesys(
  kind: "web" | "images",
  args: z.infer<typeof webSearchInput>,
  signal: AbortSignal,
) {
  const key = process.env.THESYS_API_KEY_DEV;
  if (!key) throw new Error("The Thesys development search key is missing.");
  const request = {
    method: "POST",
    signal,
    headers: { "Content-Type": "application/json", Authorization: "Bearer " + key },
    body: JSON.stringify({
      query: args.query,
      num_results: args.count ?? 5,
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
  const limit = args.count ?? 5;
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
  const images = candidates
    .map((r) => image.safeParse(r))
    .flatMap((r) =>
      r.success
        ? [
            {
              alt: r.data.title || new URL(r.data.page_url).hostname,
              src: r.data.image_url,
              page: r.data.page_url,
              width: r.data.width ?? undefined,
              height: r.data.height ?? undefined,
            },
          ]
        : [],
    )
    .slice(0, limit);
  return images;
}
