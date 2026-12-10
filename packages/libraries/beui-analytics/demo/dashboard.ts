import { OpenUIClient } from "@openuidev/server";
import { z } from "zod/v4";
import { dashboardConfig } from "../src/dashboard";
import { channels, report } from "./data";

export const range = z
  .object({ from: z.iso.date(), to: z.iso.date() })
  .refine((r) => r.from <= r.to);
export const category = z.enum(["All channels", ...channels]);
export const scope = z.object({ range, category });

function querySignups(args: Record<string, unknown>) {
  const { facts, evidence } = report(scope.parse(args));
  return { facts, evidence };
}
const dashboards = new OpenUIClient().defineDashboard({
  ...dashboardConfig,
  model: "anthropic/" + (process.env.ANTHROPIC_MODEL || "claude-haiku-5-5"),
  tools: {
    query_signups: {
      description:
        "Read synthetic visits, signups and activations in the inclusive date range and selected channel.",
      parameters: z.toJSONSchema(scope),
      execute: querySignups,
    },
  },
});

export async function runSignupQuery(filters: z.infer<typeof scope>, signal: AbortSignal) {
  // The interpreter dispatches this registered data tool locally.
  return (await dashboards.interpreter.execute(
    { name: "query_signups", arguments: filters },
    { userId: "beui-local-demo" },
    { signal },
  )) as ReturnType<typeof querySignups>;
}
