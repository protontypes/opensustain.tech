"use client";

import { useEffect, useState } from "react";

import { useTheme } from "./use-theme";

/**
 * Resolved values of the design tokens the ECharts charts need.
 *
 * ECharts draws to canvas and cannot read CSS custom properties, so every
 * colour in those options was hardcoded — which meant axis labels, gridlines
 * and tooltips kept their light-theme values in dark mode. Reading the tokens
 * once per theme keeps the canvas charts on the same palette as everything else.
 */
export type ChartTokens = {
  ink: string;
  inkStrong: string;
  muted: string;
  grid: string;
  border: string;
  primary: string;
  surface: string;
  tooltipBg: string;
  tooltipBorder: string;
  tooltipShadow: string;
  /** Fill for "no value" — the map's countries with no organizations. */
  nullFill: string;
  /** The action colour, for the one point or bar a chart calls out. Never data. */
  highlight: string;
};

const TOKEN_MAP: Record<keyof ChartTokens, string> = {
  ink: "--color-text",
  inkStrong: "--color-black",
  muted: "--color-text-secondary",
  grid: "--viz-grid-line",
  border: "--color-border",
  primary: "--color-primary",
  surface: "--color-card-bg",
  tooltipBg: "--viz-tooltip-bg",
  tooltipBorder: "--viz-tooltip-border",
  tooltipShadow: "--viz-tooltip-shadow",
  nullFill: "--viz-null",
  highlight: "--color-action",
};

/*
 * The light theme's values, for the server render and the first paint before
 * the tokens are read. They mirror :root in globals.css; change them together.
 */
const FALLBACK: ChartTokens = {
  ink: "#2a2223",
  inkStrong: "#2a2223",
  muted: "#5e5855",
  grid: "rgba(42, 34, 35, 0.1)",
  border: "#d8d5cf",
  primary: "#1d6164",
  surface: "#f9f8f6",
  tooltipBg: "rgba(249, 248, 246, 0.97)",
  tooltipBorder: "rgba(42, 34, 35, 0.18)",
  tooltipShadow: "0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)",
  nullFill: "#d3d0ca",
  highlight: "#10112d",
};

function read(): ChartTokens {
  if (typeof window === "undefined") return FALLBACK;
  const styles = getComputedStyle(document.documentElement);
  const out = {} as ChartTokens;
  for (const key of Object.keys(TOKEN_MAP) as (keyof ChartTokens)[]) {
    const value = styles.getPropertyValue(TOKEN_MAP[key]).trim();
    out[key] = value || FALLBACK[key];
  }
  return out;
}

/**
 * Resolves a category's hue to a literal colour.
 *
 * Canvas charts cannot read CSS custom properties, so without this they fell
 * back to the payload palette while the SVG sunbursts used the --viz-cat-*
 * tokens — two different colours for the same category on adjacent pages.
 */
export function resolveCategoryColors(
  names: string[],
  fallback: Record<string, string>,
): Record<string, string> {
  const out: Record<string, string> = {};
  const styles =
    typeof window === "undefined"
      ? null
      : getComputedStyle(document.documentElement);
  for (const name of names) {
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const token = styles?.getPropertyValue(`--viz-cat-${slug}`).trim();
    out[name] = token || fallback[name] || FALLBACK.primary;
  }
  return out;
}

export function useChartTokens(): ChartTokens {
  const theme = useTheme();
  const [tokens, setTokens] = useState<ChartTokens>(FALLBACK);
  useEffect(() => {
    setTokens(read());
  }, [theme]);
  return tokens;
}
