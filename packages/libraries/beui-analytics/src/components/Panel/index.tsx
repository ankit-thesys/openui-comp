import type { ReactNode } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../../vendor/components/motion/card";
import { InlineMarkdownRenderer } from "../InlineMarkdownRenderer";

export function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card className="ba-panel">
      <CardHeader>
        <CardTitle as="h3">
          <InlineMarkdownRenderer content={title} />
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">{children}</CardContent>
    </Card>
  );
}
export const empty = (
  <p className="ba-empty" role="status">
    No data for this selection.
  </p>
);
