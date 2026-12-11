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
  const { facts, evidence, rate, stages, grouped, dates, trend } = report(scope.parse(args));
  return { facts, evidence, rate, stages, grouped, dates, trend };
}
export const owner = { userId: "beui-artifact-studio" };
export const cloud = new OpenUIClient({
  baseUrl: "https://api.dev.thesys.dev",
  apiKey: process.env.THESYS_API_KEY_DEV,
});
export const suppliedDashboards = cloud.defineDashboard({
  ...dashboardConfig,
  model: process.env.OPENUI_DASHBOARD_MODEL || "anthropic/claude-sonnet-5.5",
  tools: {},
});
export const dashboards = cloud.defineDashboard({
  ...dashboardConfig,
  promptOptions: {
    ...dashboardConfig.promptOptions,
    preamble:
      dashboardConfig.promptOptions.preamble +
      " When the request is about demo signups, this workspace has synthetic signup activity through December 8, 2026. Use the requested dates. For the sample week, use December 1–8, 2026.",
    examples: [
      `root = Dashboard("Signup conversion", [channel, conversion, funnel])
$channel = "All channels"
channel = SegmentFilter("Channel", $channel, ["All channels","Organic","Paid search","Referral","Direct"])
data = Query("query_signups", {range:{from:"2026-12-01",to:"2026-12-08"},category:$channel}, {rate:null,stages:[]})
conversion = Metric("Visits that became signups", data.rate, "percent")
funnel = FunnelChart("From visit to activation", data.stages, "people")`,
      ...dashboardConfig.promptOptions.examples,
    ],
  },
  model: process.env.OPENUI_DASHBOARD_MODEL || "anthropic/claude-sonnet-5.5",
  tools: {
    query_signups: {
      description:
        "Read demo acquisition events through 2026-12-08. Returns facts.visits, facts.signups and facts.activated as counts, rate as a fraction, stages as [{label,value}], grouped as [{channel,visits,signups,activated}], and parallel dates and trend arrays. Pass range {from,to} and category All channels for combined counts.",
      parameters: z.toJSONSchema(scope),
      execute: querySignups,
    },
  },
});

export async function runSignupQuery(filters: z.infer<typeof scope>, signal: AbortSignal) {
  // The interpreter dispatches this registered data tool locally.
  return (await dashboards.interpreter.execute(
    { name: "query_signups", arguments: filters },
    owner,
    { signal },
  )) as ReturnType<typeof querySignups>;
}
