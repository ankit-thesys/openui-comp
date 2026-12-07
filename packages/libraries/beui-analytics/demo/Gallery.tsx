import { Suspense, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../src/vendor/components/motion/card";
import { Tabs, TabsList, TabsTrigger } from "../src/vendor/components/motion/tabs";
import { catalog } from "./catalog";
export function Gallery() {
  const [group, setGroup] = useState("Charts");
  return (
    <section aria-label="Component gallery" className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Component gallery</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {catalog.length} interactive examples from beUI.
        </p>
      </div>
      <Tabs value={group} onValueChange={setGroup} variant="segment">
        <TabsList>
          {["Charts", "Agents", "Controls", "Blocks"].map((g) => (
            <TabsTrigger key={g} value={g}>
              {g}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      <div className="gallery-grid">
        {catalog
          .filter((p) => p.group === group)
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
    </section>
  );
}
