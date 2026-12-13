"use client";

import { createContext, useContext, useMemo, type CSSProperties, type ReactNode } from "react";
import { SERIES_COLORS } from "../../shared/colors";
import { defaultDarkTheme, defaultLightTheme, type Theme } from "./defaultThemes";

type ThemeMode = "light" | "dark";

/** Ordered categorical colors. An array is shorthand for cycling colors in both modes. */
export type SeriesPalette =
  | readonly string[]
  | {
      colors: readonly string[];
      /** An omitted or empty dark palette reuses colors. */
      darkColors?: readonly string[];
      /** Keep the chart's usual colors for positions past the list with "fallback". */
      overflow?: "cycle" | "fallback";
    };

type ThemeProps = {
  /** Fill the eight dashboard series slots, preserving explicit series1 through series8. */
  seriesPalette?: SeriesPalette;
  /** Active colour scheme. Defaults to the nearest dashboard ThemeProvider's mode, otherwise `"light"`. */
  mode?: ThemeMode;
  /** Partial overrides for light mode, merged onto the built-in light tokens. */
  lightTheme?: Theme;
  /** Partial overrides for dark mode. When omitted, `lightTheme` applies to both modes. */
  darkTheme?: Theme;
  children?: ReactNode;
};

/**
 * The provider's mode, and its tokens as inline CSS variables. A portal renders outside the
 * provider's element, so it puts `style` on its own root to carry the same tokens.
 */
export const ThemeContext = createContext<{ mode: ThemeMode; style: CSSProperties } | null>(null);

/** `seqInk1` → `--openui-dashboard-seq-ink-1`, `space2xl` → `--openui-dashboard-space-2xl`. */
export function tokenVariable(key: string) {
  return `--openui-dashboard-${key.replace(/[A-Z]|\d+/g, (part) => `-${part.toLowerCase()}`)}`;
}

/** Fill only the dashboard's existing series slots. Muted and scale tokens stay independent. */
function seriesTokens(palette: SeriesPalette | undefined, mode: ThemeMode): Theme {
  if (!palette) return {};
  const { colors, darkColors, overflow } = "colors" in palette ? palette : { colors: palette };
  const active = mode === "dark" && darkColors?.length ? darkColors : colors;
  if (!active.length) return {};

  const tokens: Theme = {};
  for (let i = 0; i < SERIES_COLORS.length; i++) {
    const color = active[overflow === "fallback" ? i : i % active.length];
    if (color !== undefined) tokens[`series${i + 1}` as keyof Theme] = color;
  }
  return tokens;
}

export function ThemeProvider({
  mode: suppliedMode,
  lightTheme,
  darkTheme,
  seriesPalette,
  children,
}: ThemeProps) {
  const parent = useContext(ThemeContext);
  const mode = suppliedMode ?? parent?.mode ?? "light";

  const value = useMemo(() => {
    const defaults = mode === "light" ? defaultLightTheme : defaultDarkTheme;
    const overrides: Theme | undefined = mode === "light" ? lightTheme : (darkTheme ?? lightTheme);
    const style: Record<string, string> = { colorScheme: mode };
    const series = seriesTokens(seriesPalette, mode);
    for (const [key, token] of Object.entries(defaults)) {
      const name = key as keyof Theme;
      style[tokenVariable(key)] = overrides?.[name] ?? series[name] ?? token;
    }
    return { mode, style: style as CSSProperties };
  }, [mode, lightTheme, darkTheme, seriesPalette]);

  return (
    <ThemeContext.Provider value={value}>
      <div data-dashboard-mode={mode} style={{ display: "contents", ...value.style }}>
        {children}
      </div>
    </ThemeContext.Provider>
  );
}

export function DashboardTheme({ children }: { children: ReactNode }) {
  return useContext(ThemeContext) ? <>{children}</> : <ThemeProvider>{children}</ThemeProvider>;
}
