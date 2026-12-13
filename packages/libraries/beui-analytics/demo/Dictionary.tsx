import { Suspense, useState } from "react";
import { taskGroups, type TaskName } from "../src/lib/component-groups";
import { Button } from "../src/vendor/components/motion/button";
import { catalog } from "./catalog";
import { findBlocks, findComponents, uses } from "./component-guide";
import entries from "./dictionary.json";
import { examplePrompts } from "./examples";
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
export function Dictionary({
  onAsk,
  onDraft,
}: {
  onAsk: (q: string) => void;
  onDraft: (q: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All");
  const [active, setActive] = useState<TaskName | null>(null);
  const [limit, setLimit] = useState(8);
  const matches = findComponents(query).filter((e) =>
    filter === "Dashboard block"
      ? e.integration.dashboard.length > 0
      : filter === "All" || e.integration.status === filter,
  );
  const blocks = findBlocks(query).filter(
    (b) =>
      filter === "All" ||
      (filter === "Dashboard block" && b.dashboard) ||
      (filter === "Chat block" && b.chat),
  );
  const groups = taskGroups
    .map((g) => ({
      ...g,
      rows: matches.filter((e) => e.group === g.name),
      blocks: blocks.filter((b) => b.group === g.name),
    }))
    .filter((g) => g.rows.length || g.blocks.length);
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
        placeholder="Search by task, block or component"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setLimit(12);
        }}
      />
      <label className="flex items-center gap-2 text-sm">
        Integration{" "}
        <select
          value={filter}
          onChange={(event) => {
            setFilter(event.target.value);
            setLimit(12);
          }}
        >
          {["All", "Chat block", "Dashboard block", "App control", "Gallery preview"].map(
            (option) => (
              <option key={option}>{option}</option>
            ),
          )}
        </select>
      </label>
      {groups.map((group) => {
        const open = active === group.name;
        const panelId = "task-" + group.name.toLowerCase().replaceAll(" ", "-");
        return (
          <section key={group.name} className="rounded-xl border border-border">
            <h3>
              <button
                type="button"
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() => {
                  setActive(open ? null : group.name);
                  setLimit(8);
                }}
                className="flex w-full items-center justify-between gap-3 p-4 text-left"
              >
                <span>
                  <span className="block font-semibold">{group.name}</span>
                  <span className="text-xs font-normal text-muted-foreground">
                    {group.blocks.length} blocks · {group.rows.length} catalog entries
                  </span>
                </span>
                <span aria-hidden="true">{open ? "−" : "+"}</span>
              </button>
            </h3>
            <div id={panelId} hidden={!open} className="space-y-4 px-4 pb-4">
              {open && (
                <>
                  {group.blocks.length > 0 && (
                    <div>
                      <h4 className="mb-2 font-medium">OpenUI blocks</h4>
                      {group.blocks.map((block) => (
                        <details key={block.name} className="border-t border-border py-2">
                          <summary className="cursor-pointer text-sm">
                            {block.name}{" "}
                            <span className="text-xs text-muted-foreground">
                              {[block.chat && "Chat", block.dashboard && "Dashboard"]
                                .filter(Boolean)
                                .join(" · ")}
                            </span>
                          </summary>
                          <p className="my-2 text-sm">{block.description}</p>
                          <code className="block break-words text-xs">{block.signature}</code>
                          {block.example && (
                            <pre className="mt-2 whitespace-pre-wrap break-words text-xs">
                              {block.example}
                            </pre>
                          )}
                        </details>
                      ))}
                    </div>
                  )}
                  {group.rows.length > 0 && <h4 className="font-medium">beUI catalog</h4>}
                  <div className="grid gap-3 sm:grid-cols-2">
                    {group.rows.slice(0, limit).map((e) => (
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
                        <p className="text-xs text-muted-foreground">
                          {e.integration.status} ·{" "}
                          {e.integration.chat.join(", ") || e.integration.host || "Sample data"}
                          {e.integration.dashboard.length > 0 &&
                            " · Dashboard: " + e.integration.dashboard.join(", ")}
                        </p>
                        {examplePrompts[e.slug] && (
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => onDraft(examplePrompts[e.slug])}
                          >
                            Try example
                          </Button>
                        )}
                        {e.integration.chat.length > 0 && (
                          <details>
                            <summary className="cursor-pointer text-sm">Schema and example</summary>
                            {e.integration.signatures.map((signature, i) => (
                              <div key={signature} className="my-2 space-y-1">
                                <code className="block break-words text-xs">{signature}</code>
                                <pre className="whitespace-pre-wrap break-words text-xs">
                                  {e.integration.examples[i]}
                                </pre>
                              </div>
                            ))}
                          </details>
                        )}
                        {uses[e.slug] && (
                          <p className="text-sm text-muted-foreground">{uses[e.slug]}</p>
                        )}
                        {e.integration.chat.length > 0 && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              onDraft(
                                "Use " +
                                  e.integration.chat[0] +
                                  " for " +
                                  e.title +
                                  ". Here is my data: ",
                              )
                            }
                          >
                            Use with my data
                          </Button>
                        )}
                        {catalog.some((c) => c.slug === e.slug) && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => onAsk("Show me the " + e.title + " component in chat.")}
                          >
                            Preview in chat
                          </Button>
                        )}
                      </article>
                    ))}
                  </div>
                  {limit < group.rows.length && (
                    <Button variant="outline" onClick={() => setLimit((n) => n + 16)}>
                      Show more components
                    </Button>
                  )}
                </>
              )}
            </div>
          </section>
        );
      })}
      {groups.length === 0 && <p>No matching components.</p>}
    </section>
  );
}
