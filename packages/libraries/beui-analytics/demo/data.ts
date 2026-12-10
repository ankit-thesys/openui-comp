import type { AnalyticsFilters } from "../src";

export const asOf = "2026-12-08";
export const channels = ["Organic", "Paid search", "Referral", "Direct"];
export const defaults: AnalyticsFilters = {
  range: { from: "2026-12-01", to: asOf },
  category: "All channels",
};
const dayMs = 86_400_000;
const iso = (time: number) => new Date(time).toISOString().slice(0, 10);
const dateLabel = (date: string) =>
  new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(date));
const percent = (n: number) => (n * 100).toFixed(1) + "%";
export const presets = [
  { label: "Month to date", value: defaults.range },
  { label: "Last 7 days", value: { from: "2026-12-02", to: asOf } },
  { label: "November", value: { from: "2026-11-01", to: "2026-11-30" } },
];

function samples() {
  return Array.from({ length: 69 }, (_, day) =>
    channels.map((channel, i) => {
      const date = iso(Date.parse(asOf) - (68 - day) * dayMs);
      const visits = Math.round(
        [530, 420, 215, 170][i] * (1 + 0.14 * Math.sin(day * 0.6 + i) + day * 0.002),
      );
      const signups = Math.round(
        visits * ([0.34, 0.3, 0.42, 0.32][i] - (i === 1 && date >= "2026-12-01" ? 0.12 : 0)),
      );
      const activated = Math.round(
        signups * ([0.69, 0.53, 0.75, 0.68][i] + 0.025 * Math.cos(day + i)),
      );
      return { date, channel, visits, signups, activated };
    }),
  ).flat();
}
const records = samples();
type Row = (typeof records)[number];
const sum = (rows: Row[], key: "visits" | "signups" | "activated") =>
  rows.reduce((total, row) => total + row[key], 0);
export function report(filters: AnalyticsFilters) {
  const { from, to } = filters.range;
  const scoped = records.filter(
    (r) => filters.category === "All channels" || r.channel === filters.category,
  );
  const range = (start: string, end: string) =>
    scoped.filter((r) => r.date >= start && r.date <= end);
  const selected = range(from, to);
  const durationDays = (Date.parse(to) - Date.parse(from)) / dayMs + 1;
  const priorStart = iso(Date.parse(from) - durationDays * dayMs);
  const prior =
    priorStart >= records[0].date && to <= asOf
      ? range(priorStart, iso(Date.parse(from) - dayMs))
      : [];
  const visits = sum(selected, "visits"),
    signups = sum(selected, "signups"),
    activated = sum(selected, "activated");
  const rate = visits ? signups / visits : null;
  const priorVisits = sum(prior, "visits");
  const delta =
    rate !== null && priorVisits ? (rate - sum(prior, "signups") / priorVisits) * 100 : null;
  const dates = [...new Set(selected.map((r) => r.date))];
  const trend = dates.map((date) => {
    const rows = selected.filter((r) => r.date === date);
    return sum(rows, "signups") / sum(rows, "visits");
  });
  const grouped = channels
    .filter((c) => selected.some((r) => r.channel === c))
    .map((channel) => {
      const rows = selected.filter((r) => r.channel === channel);
      return {
        channel,
        visits: sum(rows, "visits"),
        signups: sum(rows, "signups"),
        activated: sum(rows, "activated"),
      };
    });
  const dailySignups = new Map(selected.map((row) => [row.date + "/" + row.channel, row.signups]));
  const channelSeries = grouped.map(({ channel }) => ({
    name: channel,
    values: dates.map((date) => dailySignups.get(date + "/" + channel) ?? null),
  }));
  const stages = visits
    ? [
        { label: "Visited", value: visits },
        { label: "Signed up", value: signups },
        { label: "Activated", value: activated },
      ]
    : [];
  const comparison =
    delta === null
      ? ""
      : (delta > 0 ? "+" : "") + delta.toFixed(1) + " pp vs. previous " + durationDays + " days";
  const facts = {
    period: from + " to " + to,
    category: filters.category,
    visits,
    signups,
    activated,
    visitToSignup: rate === null ? null : percent(rate),
    comparison,
    signupToActivation: signups ? percent(activated / signups) : null,
    channels: grouped.map((g) => ({
      ...g,
      signupRate: percent(g.signups / g.visits),
    })),
    dailySignupMix: dates.map((date, index) => {
      const totalSignups = channelSeries.reduce(
        (total, row) => total + (row.values[index] ?? 0),
        0,
      );
      return {
        date,
        totalSignups,
        channels: channelSeries.map(({ name, values }) => {
          const count = values[index];
          return {
            name,
            count,
            share: count !== null && totalSignups ? percent(count / totalSignups) : null,
          };
        }),
      };
    }),
    daily: dates.map((date, i) => [date, percent(trend[i])]),
  };
  const losses = [
    {
      from: "visit",
      to: "signup",
      count: visits - signups,
      rate: visits ? 1 - signups / visits : 0,
    },
    {
      from: "signup",
      to: "activation",
      count: signups - activated,
      rate: signups ? 1 - activated / signups : 0,
    },
  ];
  const topLoss = losses.sort((a, b) => b.rate - a.rate)[0];
  const ranked = grouped
    .map((g) => {
      const previous = prior.filter((r) => r.channel === g.channel);
      const previousVisits = sum(previous, "visits");
      const current = g.signups / g.visits;
      return {
        channel: g.channel,
        rate: percent(current),
        change: previousVisits ? (current - sum(previous, "signups") / previousVisits) * 100 : null,
      };
    })
    .sort((a, b) => (a.change ?? Infinity) - (b.change ?? Infinity));
  const evidence = {
    funnel: visits
      ? {
          visitToSignup: percent(signups / visits),
          change: comparison,
          largestStageDrop: topLoss.from + " to " + topLoss.to,
          lostPeople: topLoss.count,
          dropoff: percent(topLoss.rate),
        }
      : "No data for this selection.",
    channels: ranked.map((g) => ({
      ...g,
      change:
        g.change === null
          ? null
          : g.change.toFixed(1) + " percentage points versus previous period",
    })),
    trend: dates.length
      ? {
          first: [dates[0], percent(trend[0])],
          last: [dates.at(-1), percent(trend.at(-1)!)],
          lowest: percent(Math.min(...trend)),
          highest: percent(Math.max(...trend)),
        }
      : "No data for this selection.",
    details: grouped,
    unsupported:
      "This sample covers visits, signups and activations by date and acquisition channel.",
  };
  return { rate, comparison, trend, dates, grouped, stages, channelSeries, facts, evidence };
}
export const views = [
  "funnel",
  "channels",
  "trend",
  "details",
  "share",
  "volume",
  "flow",
  "mix",
] as const;
export type View = (typeof views)[number];
function call(name: string, ...args: unknown[]) {
  return name + "(" + args.map((a) => JSON.stringify(a)).join(", ") + ")";
}
export function program(
  views: View[],
  filters: AnalyticsFilters,
  expanded = false,
  boardTitle = "Acquisition overview",
) {
  const r = report(filters),
    nodes = new Map<string, string>();
  if (expanded) nodes.set("controls", "FilterBar()");
  for (const view of views) {
    if (view === "funnel") {
      nodes.set(
        "metric",
        call("Metric", "Visit to signup", r.rate, "percent", r.comparison, r.trend),
      );
      nodes.set("funnel", call("FunnelChart", "Conversion by stage", r.stages, "people"));
    }
    if (view === "channels") {
      nodes.set(
        "bars",
        call(
          "BarChart",
          "Signup rate by channel",
          r.grouped.map((g) => g.channel),
          [
            {
              name: "Signup rate (%)",
              values: r.grouped.map((g) => Number(((100 * g.signups) / g.visits).toFixed(1))),
            },
          ],
          "Percent of visitors",
        ),
      );
    }
    if (view === "channels" || view === "details") {
      nodes.set(
        "table",
        call(
          "DataTable",
          "Channel detail",
          ["Channel", "Visits", "Signups", "Activated"],
          r.grouped.map((g) => [g.channel, g.visits, g.signups, g.activated]),
        ),
      );
    }
    if (view === "share" || view === "volume") {
      const share = view === "share";
      nodes.set(
        view,
        call(
          share ? "DonutChart" : "Treemap",
          share ? "Share of signups" : "Traffic by channel",
          r.grouped.map((g) => ({ label: g.channel, value: share ? g.signups : g.visits })),
        ),
      );
    }
    if (view === "flow") {
      nodes.set(
        "flow",
        call(
          "SankeyChart",
          "Signup outcomes by channel",
          r.grouped.flatMap((g) => [
            { source: g.channel, target: "Activated", value: g.activated },
            { source: g.channel, target: "Awaiting activation", value: g.signups - g.activated },
          ]),
        ),
      );
    }
    if (view === "mix") {
      nodes.set(
        "composition",
        call(
          "CompositionChart",
          "Daily signup mix by channel",
          r.dates.map(dateLabel),
          r.channelSeries,
          "signups",
        ),
      );
    }
    if (view === "trend") {
      nodes.set(
        "line",
        call(
          "LineChart",
          "Signup rate over time",
          r.dates.map(dateLabel),
          [
            {
              name: "Signup rate (%)",
              values: r.trend.map((v) => Number((v * 100).toFixed(1))),
            },
          ],
          "Daily conversion · percent",
        ),
      );
    }
  }
  const titles: Record<View, string> = {
    funnel: "Signup conversion",
    channels: "Channel performance",
    trend: "Conversion trend",
    details: "Acquisition detail",
    share: "Signup mix",
    volume: "Traffic distribution",
    flow: "Activation flow",
    mix: "Signup mix over time",
  };
  const title = expanded ? boardTitle : (titles[views[0]] ?? "Analytics");
  return (
    "root = Dashboard(" +
    JSON.stringify(title) +
    ", [" +
    [...nodes.keys()].join(", ") +
    "])\n" +
    [...nodes.entries()].map(([id, code]) => id + " = " + code).join("\n")
  );
}
