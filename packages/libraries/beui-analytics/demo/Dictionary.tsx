import { Suspense, useState } from "react";
import { Button } from "../src/vendor/components/motion/button";
import { catalog } from "./catalog";
import { findComponents, uses } from "./component-guide";
import entries from "./dictionary.json";
export function ComponentSamples({ slugs }: { slugs: string[] }) {
  const [page, setPage] = useState(0);
  return (
    <div className="space-y-4">
      {slugs.slice(page * 4, page * 4 + 4).map((slug) => {
        const component = catalog.find((c) => c.slug === slug);
        if (!component) return null;
        const Preview = component.Preview;
        return (
          <section key={slug} className="space-y-3 rounded-xl border border-border p-4">
            <h3 className="font-medium">{component.title}</h3>
            <Suspense fallback={<p>Loading {component.title}…</p>}>
              <Preview />
            </Suspense>
          </section>
        );
      })}
      {slugs.length > 4 && (
        <div className="flex items-center gap-3">
          <Button
            size="sm"
            variant="outline"
            disabled={page === 0}
            onClick={() => setPage((n) => n - 1)}
          >
            Previous previews
          </Button>
          <span>
            {page + 1} / {Math.ceil(slugs.length / 4)}
          </span>
          <Button
            size="sm"
            variant="outline"
            disabled={(page + 1) * 4 >= slugs.length}
            onClick={() => setPage((n) => n + 1)}
          >
            Next previews
          </Button>
        </div>
      )}
    </div>
  );
}
export function Dictionary({ onAsk }: { onAsk: (q: string) => void }) {
  const [query, setQuery] = useState(""),
    [limit, setLimit] = useState(12);
  const rows = findComponents(query);
  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold">Component dictionary</h2>
      <p className="text-sm text-muted-foreground">
        {entries.length} upstream entries · {catalog.length} interactive previews in this app
      </p>
      <input
        className="w-full rounded-md border border-border bg-background px-3 py-2"
        type="search"
        aria-label="Search component dictionary"
        placeholder="Search components or use cases"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setLimit(12);
        }}
      />
      <div className="grid gap-3 sm:grid-cols-2">
        {rows.slice(0, limit).map((e) => (
          <article
            key={e.category + "/" + e.slug}
            className="space-y-2 rounded-lg border border-border p-4"
          >
            <a
              className="font-medium underline underline-offset-4"
              href={e.url}
              target="_blank"
              rel="noreferrer"
            >
              {e.title}
            </a>
            <p className="text-sm">{e.description}</p>
            {uses[e.slug] && <p className="text-sm text-muted-foreground">{uses[e.slug]}</p>}
            {catalog.some((c) => c.slug === e.slug) && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => onAsk("Show me the " + e.title + " component in chat.")}
              >
                Try in chat
              </Button>
            )}
          </article>
        ))}
      </div>
      {rows.length === 0 && <p>No matching components.</p>}
      {limit < rows.length && (
        <Button variant="outline" onClick={() => setLimit((n) => n + 24)}>
          Show more components
        </Button>
      )}
    </section>
  );
}
