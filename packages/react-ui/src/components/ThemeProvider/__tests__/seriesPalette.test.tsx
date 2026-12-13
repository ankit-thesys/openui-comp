import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { useChartPalette } from "../../Charts/utils/paletteUtils";
import { ThemeProvider, type ThemeProps } from "../ThemeProvider";

const brand = ["#4f46e5", "#f97316"] as const;
const ramp = ["#111", "#222", "#333", "#444", "#555", "#666"];

function chartColors(
  props: ThemeProps,
  options: Partial<Parameters<typeof useChartPalette>[0]> = {},
) {
  let colors: string[] = [];
  function Probe() {
    colors = useChartPalette({ themePaletteName: "barChartPalette", dataLength: 2, ...options });
    return null;
  }
  renderToString(
    <ThemeProvider {...props}>
      <Probe />
    </ThemeProvider>,
  );
  return colors;
}

describe("ThemeProvider seriesPalette", () => {
  it("keeps middle-out selection for missing or empty palettes", () => {
    const lightTheme = { defaultChartPalette: ramp };
    expect(chartColors({ lightTheme })).toEqual(["#333", "#555"]);
    expect(chartColors({ lightTheme, seriesPalette: [] })).toEqual(["#333", "#555"]);
    expect(chartColors({ lightTheme, seriesPalette: { colors: [] } })).toEqual(["#333", "#555"]);
  });

  it("uses the first colors, then cycles across all series", () => {
    const props = { seriesPalette: brand, lightTheme: { defaultChartPalette: ramp } };
    expect(chartColors(props, { dataLength: 1 })).toEqual([brand[0]]);
    expect(chartColors(props, { dataLength: 5 })).toEqual([...brand, ...brand, brand[0]]);
    expect(chartColors(props, { themePaletteName: "defaultChartPalette" })).toEqual(brand);
    expect(chartColors(props, { dataLength: 0 })).toEqual([]);
  });

  it("resolves the dark palette separately and reuses the light colors when needed", () => {
    const seriesPalette = { colors: brand, darkColors: ["#fff"] };
    expect(chartColors({ seriesPalette })).toEqual(brand);
    expect(chartColors({ seriesPalette, mode: "dark" })).toEqual(["#fff", "#fff"]);
    expect(chartColors({ seriesPalette: brand, mode: "dark" })).toEqual(brand);
    expect(chartColors({ seriesPalette: { colors: brand, darkColors: [] }, mode: "dark" })).toEqual(
      brand,
    );
  });

  it("keeps each fallback position from the original full chart", () => {
    const props: ThemeProps = {
      lightTheme: { defaultChartPalette: ramp },
      seriesPalette: { colors: brand, overflow: "fallback" },
    };
    expect(chartColors(props, { dataLength: 3 })).toEqual([...brand, "#555"]);
    expect(chartColors(props, { dataLength: 3, order: "input" })).toEqual([...brand, "#333"]);
  });

  it("respects chart-specific and custom palettes, including legacy input order", () => {
    const props = { lightTheme: { barChartPalette: ramp }, seriesPalette: brand };
    expect(chartColors(props)).toEqual(["#333", "#555"]);
    expect(chartColors(props, { customPalette: ["#aaa"] })).toEqual(["#aaa", "#aaa"]);
    expect(chartColors(props, { order: "input" })).toEqual(ramp.slice(0, 2));
    expect(
      chartColors({ ...props, lightTheme: { barChartPalette: [] } }, { customPalette: [] }),
    ).toEqual(brand);
    expect(chartColors(props, { themePaletteName: "lineChartPalette" })).toEqual(brand);
  });
});
