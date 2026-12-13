import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ThemeProvider } from "../dist/index.mjs";

function render(props) {
  return renderToStaticMarkup(createElement(ThemeProvider, props));
}

const colors = ["#4f46e5", "#f97316"];

test("empty palettes leave all dashboard tokens unchanged", () => {
  assert.equal(render({ seriesPalette: [] }), render({}));
  assert.equal(render({ seriesPalette: { colors: [] } }), render({}));
});

test("cycling respects slot overrides and stops at the eighth color", () => {
  const html = render({ seriesPalette: colors, lightTheme: { series2: "#aaa" } });
  assert.match(html, /--openui-dashboard-series-1:#4f46e5/);
  assert.match(html, /--openui-dashboard-series-2:#aaa/);
  assert.match(html, /--openui-dashboard-series-3:#4f46e5/);
  assert.match(html, /--openui-dashboard-series-8:#f97316/);
  assert.doesNotMatch(html, /--openui-dashboard-series-9:/);
});

test("fallback is equivalent to setting individual series tokens", () => {
  assert.equal(
    render({ seriesPalette: { colors, overflow: "fallback" } }),
    render({ lightTheme: { series1: colors[0], series2: colors[1] } }),
  );
});

test("dark mode uses dark colors when supplied, preserving explicit dark slots", () => {
  const dark = { mode: "dark", darkTheme: { series1: "#aaa" } };
  const html = render({ ...dark, seriesPalette: { colors, darkColors: ["#ddd"] } });
  assert.match(html, /--openui-dashboard-series-1:#aaa/);
  assert.match(html, /--openui-dashboard-series-2:#ddd/);
  assert.equal(
    render({ ...dark, seriesPalette: { colors, darkColors: [] } }),
    render({ ...dark, seriesPalette: colors }),
  );
});
