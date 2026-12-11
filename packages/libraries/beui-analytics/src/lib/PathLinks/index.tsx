"use client";
import { defineComponent } from "@openuidev/react-lang";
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
        <Breadcrumb aria-label={p.title}>
          <BreadcrumbList>
            {p.path.map((item, i) => (
              <BreadcrumbItem key={i}>
                {i > 0 && <BreadcrumbSeparator />}
                {i === p.path.length - 1 ? (
                  <BreadcrumbPage>{item.label}</BreadcrumbPage>
                ) : item.url ? (
                  <BreadcrumbLink href={item.url}>{item.label}</BreadcrumbLink>
                ) : (
                  <span>{item.label}</span>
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
