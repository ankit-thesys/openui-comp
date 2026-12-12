"use client";
import { defineComponent } from "@openuidev/react-lang";
import { InlineMarkdownRenderer } from "../../components/InlineMarkdownRenderer";
import { Card, CardContent, CardHeader, CardTitle } from "../../vendor/components/motion/card";
import { StayComparisonSchema } from "./schema";
export const StayComparison = defineComponent({
  name: "StayComparison",
  description:
    "Compare neighborhoods or accommodation styles against the traveler's priorities. Use for deciding where to stay before booking.",
  props: StayComparisonSchema,
  component: ({ props: p }) => (
    <Card>
      <CardHeader>
        <CardTitle>
          Where to stay in <InlineMarkdownRenderer content={p.city} />
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {p.options?.map((option, i) => (
          <div key={i} className="border-t border-border pt-3">
            <h4 className="font-semibold">
              <InlineMarkdownRenderer content={option.name} />
            </h4>
            <p>
              <InlineMarkdownRenderer content={option.bestFor} />
            </p>
            <p className="text-sm text-muted-foreground">
              <InlineMarkdownRenderer content={option.tradeoff} />
            </p>
          </div>
        ))}
      </CardContent>
    </Card>
  ),
});
export * from "./schema";
