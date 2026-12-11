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
  args: z.infer<typeof searchInput>,
  signal: AbortSignal,
) {
  const key = process.env.THESYS_API_KEY_DEV;
  if (!key) throw new Error("The Thesys development search key is missing.");
  const request = {
    method: "POST",
    signal,
    headers: { "Content-Type": "application/json", Authorization: "Bearer " + key },
    body: JSON.stringify({ query: args.query, num_results: args.count ?? 5 }),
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
          ? [{ title: r.data.title, url: r.data.url, text: r.data.text?.slice(0, 1400) }]
          : [],
      )
      .slice(0, limit);
    return {
      rows: pages,
      block: "SourceList",
      items: pages.map((p) => ({ label: p.title || new URL(p.url).hostname, url: p.url })),
    };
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
  return { rows: images, block: "ImageGallery", items: images };
}
