import { createParser } from "@openuidev/react-lang";
import assert from "node:assert/strict";
import test from "node:test";
import chat from "../src/generated/chat.spec.json" with { type: "json" };
import dashboard from "../src/generated/dashboard.spec.json" with { type: "json" };

const xy = [["Jan", "Feb"], [{ name: "Orders", values: [3, 8] }], "orders"];
const parts = [
  [
    { label: "North", value: 2 },
    { label: "South", value: 8 },
  ],
];
export const chartCases = {
  BarChart: xy,
  LineChart: xy,
  CompositionChart: xy,
  DonutChart: parts,
  Treemap: parts,
  FunnelChart: [parts[0], "people"],
  SankeyChart: [[{ source: "Start", target: "End", value: 2 }]],
  Sparkline: [
    [2, 3, 1],
    ["Mon", "Tue", "Wed"],
  ],
  BumpChart: [
    ["May", "June"],
    [
      { name: "North", ranks: [1, 2] },
      { name: "South", ranks: [2, 1] },
    ],
  ],
  CandlestickChart: [[{ label: "Monday", open: 3, close: 4, low: 2, high: 5, volume: 45 }]],
  HeatCalendar: [
    "events",
    [
      { date: "2026-12-07", count: 3 },
      { date: "2026-12-08", count: 6 },
    ],
  ],
  OrderBook: [[{ price: 99, size: 5 }], [{ price: 101, size: 4 }], "ABC", "USD"],
  LiquidityHeatmap: ["units", [{ label: "09:00", levels: [{ price: 100, size: 4 }], price: 100 }]],
  PriceTargetFan: [
    100,
    [
      { key: "High", price: 120, analysts: 2 },
      { key: "Mean", price: 110, analysts: 4 },
      { key: "Low", price: 90, analysts: 2 },
    ],
    [{ date: "2026-12-08", price: 98 }],
    "Q1",
  ],
  StatusBar: [
    [
      { label: "Monday", status: "operational" },
      { label: "Tuesday", status: "degraded", description: "Search delay" },
    ],
  ],
  ReturnsCalendar: [[{ year: 2025, months: [1, -3, 2, 4, -2, 1, 0, 3, 4, 2, -1, 5] }]],
  VolumeProfile: [
    "units",
    [
      { priceLow: 90, priceHigh: 95, volume: 40 },
      { priceLow: 95, priceHigh: 100, volume: 60 },
    ],
  ],
};
export function chartProgram(root) {
  const ids = Object.keys(chartCases).map((_, i) => "plot" + i);
  const children = "[" + ids.join(",") + "]";
  return [
    root === "Conversation"
      ? "root = Conversation(" + children + ")"
      : 'root = Dashboard("Chart coverage", ' + children + ")",
    ...Object.entries(chartCases).map(
      ([name, args], i) =>
        ids[i] + " = " + name + "(" + [name, ...args].map((x) => JSON.stringify(x)).join(",") + ")",
    ),
  ].join("\n");
}
for (const spec of [chat, dashboard]) {
  test(spec.root + " accepts all 17 data-backed charts with matching argument signatures", () => {
    const parsed = createParser(spec.schema, spec.root).parse(chartProgram(spec.root));
    assert.deepEqual(parsed.meta.errors, []);
    assert.deepEqual(parsed.meta.unresolved, []);
    assert.equal(parsed.meta.incomplete, false);
    const nodes = parsed.root.props[spec.root === "Conversation" ? "blocks" : "children"];
    assert.deepEqual(
      nodes.map((n) => n.typeName),
      Object.keys(chartCases),
    );
    for (const node of nodes) {
      assert.equal(
        chat.components[node.typeName].signature,
        dashboard.components[node.typeName].signature,
      );
      assert.equal(node.props.title, node.typeName);
    }
  });
}
