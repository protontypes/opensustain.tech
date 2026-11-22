"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

import type { EChartsOption, SetOptionOpts } from "echarts";
import * as echarts from "echarts/core";
import {
  GridComponent,
  LegendComponent,
  TooltipComponent,
  VisualMapComponent,
} from "echarts/components";
import { BarChart, HeatmapChart, ScatterChart, SunburstChart } from "echarts/charts";
import { CanvasRenderer } from "echarts/renderers";

/**
 * Canvas text cannot read CSS, so ECharts drew every axis, label and legend in
 * its own default sans. The site's interface face, read once from the page, is
 * the default for every chart; an option's own textStyle still wins.
 */
function withSiteFont(option: EChartsOption): EChartsOption {
  if (typeof document === "undefined") return option;
  const fontFamily = getComputedStyle(document.body).fontFamily;
  const own = (option.textStyle ?? {}) as Record<string, unknown>;
  // 13px, the site's smallest text step, instead of ECharts' 12px default.
  // Axes carry their own 12px default, so they take it separately; an axis
  // that sets its own size keeps it.
  const sized = (axis: unknown) => {
    if (!axis || typeof axis !== "object") return axis;
    const value = axis as Axis;
    return { ...value, axisLabel: { fontSize: 13, ...value.axisLabel } };
  };
  const each = (axes: unknown) => (Array.isArray(axes) ? axes.map(sized) : sized(axes));
  return {
    ...option,
    textStyle: { fontFamily, fontSize: 13, ...own },
    ...(option.xAxis ? { xAxis: each(option.xAxis) } : {}),
    ...(option.yAxis ? { yAxis: each(option.yAxis) } : {}),
  } as EChartsOption;
}

echarts.use([
  GridComponent,
  LegendComponent,
  TooltipComponent,
  VisualMapComponent,
  BarChart,
  HeatmapChart,
  ScatterChart,
  SunburstChart,
  CanvasRenderer,
]);

/**
 * Registers a GeoJSON map under `name`, once per page load.
 *
 * ECharts ships no map data and `registerMap` is global, so this is here rather
 * than in a chart component that may mount more than once. The map *chart* is
 * deliberately not registered here: `echarts.use` in this module puts the code
 * in every route that draws any chart, and pulling MapChart in cost /projects
 * and /topics 18 KB for a chart neither of them has. organizations-map.tsx
 * registers it, so it lands only in the route that needs it.
 */
export function registerMap(name: string, geoJson: unknown): void {
  if (echarts.getMap(name)) return;
  echarts.registerMap(name, geoJson as Parameters<typeof echarts.registerMap>[1]);
}

/** Replace rather than merge, so removed series and filtered data disappear. */
const DEFAULT_SET_OPTION: SetOptionOpts = { notMerge: true, lazyUpdate: true };

export type EChartHandle = echarts.EChartsType;

type EChartProps = {
  option: EChartsOption;
  className?: string;
  height?: number;
  onClick?: (params: Record<string, unknown>) => void;
  setOptionOpts?: SetOptionOpts;
  /** Filled with the live instance, so the caller can export the canvas. */
  instanceRef?: RefObject<EChartHandle | null>;
  /**
   * What this chart shows. ECharts paints to a canvas, which carries no
   * structure at all, so without a name a screen reader announces nothing.
   */
  label: string;
  /**
   * The container's measured width. ECharts grids are absolute pixels, so a
   * chart reserving 240px for its y-axis labels overflows a 320px phone; the
   * caller scales its own layout from this.
   */
  onWidth?: (width: number) => void;
};

/** Below this the value axis keeps three ticks, in compact numbers. */
const NARROW = 480;

const compact = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });

type Axis = { type?: string; splitNumber?: number; axisLabel?: Record<string, unknown> };

/**
 * Value axes, fitted to the box. ECharts packs ticks by its own default count,
 * so at 390px a 0–1,800 axis printed as "0 300600900 1,200": hideOverlap drops
 * the colliding ones everywhere, and a narrow chart gets fewer, shorter ticks
 * (every bar already carries its exact value as a label). An axis with its own
 * formatter (a percentage, a year) keeps it.
 */
function fitValueAxes(option: EChartsOption, narrow: boolean): EChartsOption {
  const fit = (axis: unknown) => {
    if (!axis || typeof axis !== "object") return axis;
    const value = axis as Axis;
    if (value.type !== "value") return axis;
    const axisLabel: Record<string, unknown> = { hideOverlap: true, ...value.axisLabel };
    if (!narrow) return { ...value, axisLabel };
    return {
      ...value,
      splitNumber: value.splitNumber ?? 3,
      axisLabel: {
        ...axisLabel,
        formatter: axisLabel.formatter ?? ((tick: number) => compact.format(tick)),
      },
    };
  };
  const each = (axes: unknown) => (Array.isArray(axes) ? axes.map(fit) : fit(axes));
  return {
    ...option,
    ...(option.xAxis ? { xAxis: each(option.xAxis) } : {}),
    ...(option.yAxis ? { yAxis: each(option.yAxis) } : {}),
  } as EChartsOption;
}

export function EChart({
  option,
  className,
  height = 520,
  onClick,
  setOptionOpts,
  instanceRef,
  label,
  onWidth,
}: EChartProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const chartRef = useRef<echarts.EChartsType | null>(null);
  // Held in a ref so a parent's inline arrow does not churn the subscription
  // on every render, and so the cleanup can never run against a disposed chart.
  const onClickRef = useRef(onClick);
  onClickRef.current = onClick;
  const onWidthRef = useRef(onWidth);
  onWidthRef.current = onWidth;
  const [narrow, setNarrow] = useState(false);

  useEffect(() => {
    if (!containerRef.current) {
      return;
    }

    const chart = echarts.init(containerRef.current, undefined, {
      renderer: "canvas",
    });
    chartRef.current = chart;
    if (instanceRef) instanceRef.current = chart;

    const handler = (params: unknown) => {
      if (typeof params === "object" && params !== null) {
        onClickRef.current?.(params as Record<string, unknown>);
      }
    };
    chart.on("click", handler);

    const resizeObserver = new ResizeObserver((entries) => {
      chart.resize();
      const width = entries[0]?.contentRect.width;
      if (width) {
        setNarrow(width < NARROW);
        onWidthRef.current?.(width);
      }
    });
    resizeObserver.observe(containerRef.current);

    // Measure once here too. getBoundingClientRect forces layout and always
    // answers, where the observer's first callback is only delivered once the
    // page renders a frame — so a chart that mounts in a background tab would
    // otherwise sit on its fallback width indefinitely.
    const initial = containerRef.current.getBoundingClientRect().width;
    if (initial) {
      setNarrow(initial < NARROW);
      onWidthRef.current?.(initial);
    }

    return () => {
      resizeObserver.disconnect();
      chart.dispose();
      chartRef.current = null;
      if (instanceRef) instanceRef.current = null;
    };
  }, []);

  // The single owner of setOption. The init effect deliberately does not call
  // it: doing both built every chart twice, the second time with a stale
  // closure over `option` from the empty-dependency init effect.
  useEffect(() => {
    chartRef.current?.setOption(
      withSiteFont(fitValueAxes(option, narrow)),
      setOptionOpts ?? DEFAULT_SET_OPTION,
    );
  }, [option, setOptionOpts, narrow]);

  return (
    <div
      ref={containerRef}
      className={["chart-frame", className].filter(Boolean).join(" ")}
      style={{ height }}
      role="img"
      aria-label={label}
    />
  );
}
