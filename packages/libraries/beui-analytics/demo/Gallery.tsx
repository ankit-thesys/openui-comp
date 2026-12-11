import { Suspense, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../src/vendor/components/motion/card";
import { Tabs, TabsList, TabsTrigger } from "../src/vendor/components/motion/tabs";
import { catalog } from "./catalog";
import { Dictionary } from "./Dictionary";
export function Gallery({
  onAsk,
  onDraft,
}: {
  onAsk: (q: string) => void;
  onDraft: (q: string) => void;
}) {
  const [group, setGroup] = useState("Dictionary");
  const [limit, setLimit] = useState(8);
  return (
    <section aria-label="Component gallery" className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Component gallery</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {catalog.length} interactive examples from beUI.
        </p>
      </div>
      <Tabs
        value={group}
        onValueChange={(g) => {
          setGroup(g);
          setLimit(8);
        }}
        variant="segment"
      >
        <TabsList className="max-w-full overflow-x-auto">
          {[
            "Dictionary",
            "Charts",
            "Agents",
            "Controls",
            "Blocks",
            "Interactions",
            "Games",
            "Sounds",
          ].map((g) => (
            <TabsTrigger key={g} value={g}>
              {g}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      {group === "Dictionary" && <Dictionary onAsk={onAsk} onDraft={onDraft} />}
      <div className="gallery-grid">
        {catalog
          .filter((p) => p.group === group)
          .slice(0, limit)
          .map(({ slug, title, Preview }) => (
            <Card key={slug}>
              <CardHeader>
                <CardTitle as="h2">{title}</CardTitle>
              </CardHeader>
              <CardContent className="min-w-0 overflow-x-auto">
                <Suspense fallback={<p role="status">Loading {title}…</p>}>
                  <Preview />
                </Suspense>
              </CardContent>
            </Card>
          ))}
      </div>
      {catalog.filter((c) => c.group === group).length > limit && (
        <button onClick={() => setLimit((n) => n + 8)}>Show more previews</button>
      )}
    </section>
  );
}
