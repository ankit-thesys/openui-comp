"use client";
import { defineComponent } from "@openuidev/react-lang";
import { InlineMarkdownRenderer } from "../../components/InlineMarkdownRenderer";
import { markdownText } from "../../components/InlineMarkdownRenderer/markdownText";
import { Panel } from "../../components/Panel";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "../../vendor/components/motion/breadcrumb";
import { PathLinksSchema } from "./schema";
export const PathLinks = defineComponent({
  name: "PathLinks",
  description: "Show a known hierarchy as breadcrumbs, with links to provided parent locations.",
  props: PathLinksSchema,
  component: ({ props }) => {
    const parsed = PathLinksSchema.safeParse(props);
    if (!parsed.success) return null;
    const p = parsed.data;
    return (
      <Panel title={p.title}>
        <Breadcrumb aria-label={markdownText(p.title)}>
          <BreadcrumbList>
            {p.path.map((item, i) => (
              <BreadcrumbItem key={i}>
                {i > 0 && <BreadcrumbSeparator />}
                {i === p.path.length - 1 ? (
                  <BreadcrumbPage>
                    <InlineMarkdownRenderer content={item.label} links={false} />
                  </BreadcrumbPage>
                ) : item.url ? (
                  <BreadcrumbLink href={item.url}>
                    <InlineMarkdownRenderer content={item.label} links={false} />
                  </BreadcrumbLink>
                ) : (
                  <span>
                    <InlineMarkdownRenderer content={item.label} links={false} />
                  </span>
                )}
              </BreadcrumbItem>
            ))}
          </BreadcrumbList>
        </Breadcrumb>
      </Panel>
    );
  },
});
export * from "./schema";
