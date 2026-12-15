import { defineComponent } from "@openuidev/react-lang";
import type { ReactNode } from "react";
import { z } from "zod/v4";
import { Panel } from "../components/Panel";
export function definePlot<S extends z.ZodObject>(
  name: string,
  schema: S,
  description: string,
  render: (p: z.output<S>) => ReactNode,
) {
  return defineComponent({
    name,
    description,
    props: schema,
    component: ({ props }) => {
      const parsed = schema.safeParse(props);
      return (
        <Panel title={String((props as Record<string, unknown>).title ?? name)}>
          {parsed.success ? (
            render(parsed.data)
          ) : (
            <p role="status">{parsed.error.issues[0]?.message}</p>
          )}
        </Panel>
      );
    },
  });
}
