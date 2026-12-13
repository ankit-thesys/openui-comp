# @openuidev/dashboard-library

An OpenUI component library for dashboards: the components, prompt options and examples a model
uses to compose dashboards.

## Install

```sh
pnpm add @openuidev/dashboard-library
```

## Usage

Generate the system prompt with the CLI from a file that re-exports the library:

```ts
// src/lib/dashboard-library.ts
export { library, promptOptions } from "@openuidev/dashboard-library";
```

```sh
npx @openuidev/cli generate src/lib/dashboard-library.ts --out src/generated/system-prompt.txt
```

Send that file as the system message, then render the model's response:

```tsx
import { ThemeProvider, library } from "@openuidev/dashboard-library";
import { Renderer } from "@openuidev/react-lang";

export function DashboardMessage({ response }: { response: string }) {
  return (
    <ThemeProvider mode="dark">
      <Renderer response={response} library={library} />
    </ThemeProvider>
  );
}
```

`ThemeProvider` is optional. It sets the mode (light by default) and takes `lightTheme`
and `darkTheme` overrides.

`promptOptions` holds the generation rules and examples. To build your own options, spread its
`examples` and `additionalRules`, which are also exported on their own.

### Chart series colors

Pass `seriesPalette={["#4f46e5", "#f97316"]}` to `ThemeProvider` to alternate indigo and
orange in series order. To change colors in dark mode and keep the usual colors for
later series, use the object form.

```tsx
<ThemeProvider
  mode={mode}
  seriesPalette={{
    colors: ["#4f46e5", "#f97316"],
    darkColors: ["#a5b4fc", "#fdba74"],
    overflow: "fallback",
  }}
>
  <Renderer response={response} library={library} />
</ThemeProvider>
```

The default overflow is `"cycle"`. Missing or empty `darkColors` reuse `colors`.
Omit the prop or pass an empty array to keep existing colors.
The palette fills the eight dashboard series slots. Explicit theme overrides for
`series1` through `series8` win. Later series keep their muted color.

## Components

`Dashboard` is the root. 45 components in 10 groups:

| Group         | Components                                                                                                         |
| ------------- | ------------------------------------------------------------------------------------------------------------------ |
| Structure     | `Dashboard`, `Section`, `Row`, `Card`                                                                              |
| Filters       | `FilterBar`, `PeriodPicker`, `DateRangeFilter`, `ChipFilter`, `SelectFilter`, `MultiSelectFilter`, `CompareToggle` |
| Metrics       | `Kpis`, `Kpi`, `Trend`, `Progress`, `Split`, `States`, `Stat`, `KeyValues`, `KeyValue`, `Goal`                     |
| Tables        | `Table`, `Column`                                                                                                  |
| Trends        | `TimeSeries`, `Series`, `Reference`, `Marker`, `SmallMultiples`, `StatusTimeline`                                  |
| Comparison    | `Bars`, `Leaderboard`, `Dumbbell`, `Distribution`, `Intervals`                                                     |
| Composition   | `Donut`, `SegmentedBar`, `Treemap`, `Waterfall`                                                                    |
| Flow          | `Funnel`, `Flow`                                                                                                   |
| Relationships | `Scatter`, `Heatmap`, `Cohorts`                                                                                    |
| Maps          | `GeoMap`, `PointMap`                                                                                               |
