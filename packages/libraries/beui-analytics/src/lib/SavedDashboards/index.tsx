"use client";
import { defineComponent } from "@openuidev/react-lang";
import { InlineMarkdownRenderer } from "../../components/InlineMarkdownRenderer";
import { Panel } from "../../components/Panel";
import { SavedDashboardsSchema } from "./schema";
export const SavedDashboards = defineComponent({
  name: "SavedDashboards",
  description:
    "Open actual saved dashboards from the Thesys development workspace. Use only exact id and name pairs from list_dashboards.",
  props: SavedDashboardsSchema,
  component: ({ props }) => {
    const parsed = SavedDashboardsSchema.safeParse(props);
    if (!parsed.success) return null;
    return (
      <Panel title="Saved dashboards">
        {parsed.data.dashboards.length ? (
          <ul>
            {parsed.data.dashboards.map((d) => (
              <li key={d.id}>
                <a
                  className="underline"
                  href={"?page=Dashboard&artifact=" + encodeURIComponent(d.id)}
                >
                  <InlineMarkdownRenderer content={d.name} links={false} />
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <p>No saved dashboards matched.</p>
        )}
      </Panel>
    );
  },
});
export * from "./schema";
