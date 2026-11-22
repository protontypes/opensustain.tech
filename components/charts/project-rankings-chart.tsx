"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import type { EChartsOption } from "echarts";

import {
  buildTooltip,
  tooltipChrome,
} from "@/lib/charts/tooltip";
import { useAnalyticsPayload } from "@/lib/data/use-analytics-payload";
import { formatCompactNumber, formatDecimal, formatNumber } from "@/lib/format";
import { useChartTokens } from "@/lib/hooks/use-chart-tokens";
import { METRIC_ORDER } from "@/lib/sunburst/types";
import type {
  ProjectRankingRecord,
  ProjectRankingsPayload,
  RankingMetricId,
} from "@/lib/types";

import { metricCoverage } from "@/lib/charts/coverage";
import { METRIC_HELP } from "@/lib/charts/metric-help";
import { useChartExport } from "@/lib/charts/use-chart-export";
import { param, useUrlState } from "@/lib/hooks/use-url-state";

import { EChart } from "./echart";
import { ExportMenu } from "./export-menu";
import { useProjectFilters } from "./project-filters";

// Streamlit reaches 300; capping at 100 put a third of its range out of
// reach. The payload states its own default, which was ignored for a 25.
const TOP_N_CHOICES = [10, 15, 25, 50, 100, 300];

function metricValue(record: ProjectRankingRecord, metric: RankingMetricId) {
  const value = record[metric];
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

function formatMetric(metric: RankingMetricId, value: number) {
  if (metric === "dds") return formatDecimal(value, 3, true);
  if (metric === "score" || metric === "total_score_combined") {
    return formatDecimal(value, 2, true);
  }
  return formatNumber(value);
}

export function ProjectRankingsChart() {
  // Shared with the page's other charts over the same records: one fetch.
  const { data: payload, error } =
    useAnalyticsPayload<ProjectRankingsPayload>("projectRankings");
  const [metric, setMetric] = useState<RankingMetricId>("total_score_combined");
  const [topN, setTopN] = useState(15);
  // Categories and subcategories come from the page's filter bar.
  const filters = useProjectFilters();
  // Seeded from the payload once it lands, since these fetch client-side.
  const seeded = useRef(false);
  const { params, write } = useUrlState();

  /** Sets a control and records it in the address bar, dropping defaults. */
  const setAndRecord = useCallback(
    (patch: {
      rank?: RankingMetricId;
      top?: number;
      active?: boolean;
    }) => {
      const url: Record<string, string | null> = {};
      if (patch.rank !== undefined) {
        setMetric(patch.rank);
        url.rank = patch.rank === "total_score_combined" ? null : patch.rank;
      }
      if (patch.top !== undefined) {
        seeded.current = true;
        setTopN(patch.top);
        url.top = String(patch.top);
      }
      if (patch.active !== undefined) {
        setActiveOnly(patch.active);
        url.active = patch.active ? null : "0";
      }
      write(url);
    },
    [write],
  );

  // The URL wins over the payload default, and over Back/Forward.
  useEffect(() => {
    if (!params) return;
    const rank = params.get("rank");
    const top = Number(params.get("top"));
    const active = params.get("active");
    if (rank) setMetric(rank as RankingMetricId);
    if (Number.isFinite(top) && top > 0) {
      seeded.current = true;
      setTopN(top);
    }
    if (active) setActiveOnly(active !== "0");
  }, [params]);
  const [activeOnly, setActiveOnly] = useState(true);
  const tokens = useChartTokens();

  // Never more than 15 by default: the payload's own default drew ~50 bars,
  // a 1,650px chart with its axis only at the bottom. "Show" offers the rest.
  useEffect(() => {
    if (!payload || seeded.current || !payload.default_top_n) return;
    seeded.current = true;
    setTopN(Math.min(payload.default_top_n, 15));
  }, [payload]);

  // Sparse metrics were drawn as zero: ranking by citations gave eighteen
  // empty bars out of twenty-five, which reads as "these projects scored zero"
  // rather than "these projects do not report this".
  const eligible = useMemo(() => {
    if (!payload) return [];
    return payload.records
      .filter((record) => (activeOnly ? record.is_active_last_365d : true))
      .filter((record) => filters.matches(record.category, record.sub_category));
  }, [payload, activeOnly, filters]);

  const coverage = useMemo(
    () => metricCoverage(eligible, (record) => metricValue(record, metric)),
    [eligible, metric],
  );

  const help = METRIC_HELP[metric];

  const top = useMemo(() => {
    return eligible
      .filter((record) => metricValue(record, metric) > 0)
      .sort((a, b) => metricValue(b, metric) - metricValue(a, metric))
      .slice(0, topN);
  }, [eligible, metric, topN]);

  // A fixed grid gutter is wider than the whole chart box on a phone.
  const [width, setWidth] = useState(0);
  const gutter =
    width > 0 ? Math.max(72, Math.min(210, width * 0.34)) : 210;

  const { chartRef, onExport } = useChartExport(
    "project-rankings",
    () => ({
      columns: ["project", "category", "sub_category", metric, "active", "url"],
      rows: top.map((record) => [
        record.name,
        record.category,
        record.sub_category,
        metricValue(record, metric),
        record.is_active_last_365d,
        record.url,
      ]),
    }),
    [
      metric,
      filters.exportPart,
      `top-${topN}`,
      activeOnly && "active-only",
    ],
  );

  const option: EChartsOption = useMemo(() => {
    const ordered = [...top].reverse();
    return {
      animationDuration: 400,
      grid: { left: gutter + 16, right: Math.min(72, gutter * 0.4), top: 12, bottom: 32 },
      tooltip: {
        ...tooltipChrome(tokens),
        formatter: (params: unknown) => {
          const record = (params as { data?: { record?: ProjectRankingRecord } })
            .data?.record;
          if (!record) return "";
          return buildTooltip(tokens, {
            title: record.name,
            subtitle: `${record.category} › ${record.sub_category}`,
            body: record.description || undefined,
            // All nine, as the reference does — four of them were unreachable
            // anywhere on this route while sitting on the fetched record.
            rows: METRIC_ORDER.map((id) => ({
              label: payload?.metric_labels[id] ?? id,
              value: formatMetric(id, metricValue(record, id)),
              strong: id === metric,
            })),
            note: "Click to open the repository",
          });
        },
      },
      xAxis: {
        type: "value",
        axisLabel: { color: tokens.muted },
        splitLine: { lineStyle: { color: tokens.grid } },
      },
      yAxis: {
        type: "category",
        data: ordered.map((record) => record.name),
        axisLabel: { width: Math.max(56, gutter - 8), overflow: "truncate", color: tokens.ink },
        axisLine: { lineStyle: { color: tokens.border } },
        axisTick: { show: false },
      },
      series: [
        {
          type: "bar",
          barWidth: 16,
          // Only what the tooltip needs — the old chart spread the whole
          // record, descriptions included, into every data point.
          data: ordered.map((record) => ({
            value: metricValue(record, metric),
            url: record.url,
            record,
            itemStyle: {
              color: tokens.primary,
              borderRadius: [0, 2, 2, 0],
            },
          })),
          label: {
            show: true,
            position: "right",
            color: tokens.ink,
            formatter: (params: { value?: unknown }) =>
              formatMetric(metric, Number(params.value ?? 0)),
          },
        },
      ],
    };
  }, [top, metric, tokens, payload, gutter]);

  if (error) {
    return (
      <div className="viz-state viz-state--error" role="alert">
        <p>Project rankings could not be loaded ({error}). Reload the page to try again.</p>
      </div>
    );
  }

  return (
    <div className="viz-root">
      <div className="viz-toolbar">
        <div className="viz-toolbar__controls">
          <div
            className="viz-segmented"
            role="group"
            aria-label="Project activity filter"
          >
            <button
              type="button"
              aria-pressed={!activeOnly}
              onClick={() => setAndRecord({ active: false })}
            >
              All
            </button>
            <button
              type="button"
              aria-pressed={activeOnly}
              onClick={() => setAndRecord({ active: true })}
            >
              Active
            </button>
          </div>

          <label className="viz-field viz-field--select">
            <span className="viz-field__label">Rank by</span>
            <select
              value={metric}
              onChange={(event) =>
                setAndRecord({ rank: event.target.value as RankingMetricId })
              }
            >
              {METRIC_ORDER.map((id) => (
                <option key={id} value={id}>
                  {payload?.metric_labels[id] ?? id}
                </option>
              ))}
            </select>
          </label>

          <label className="viz-field viz-field--select">
            <span className="viz-field__label">Show</span>
            <select
              value={topN}
              onChange={(event) =>
                setAndRecord({ top: Number(event.target.value) })
              }
            >
              {TOP_N_CHOICES.map((choice) => (
                <option key={choice} value={choice}>
                  Top {choice}
                </option>
              ))}
            </select>
          </label>

          <ExportMenu onExport={onExport} />
        </div>
      </div>

      {help ? (
        <p className="viz-chart__help">
          {help.text}
          {help.href ? (
            <>
              {" "}
              <a href={help.href} target="_blank" rel="noreferrer">
                {help.hrefLabel ?? "More"}
              </a>
              .
            </>
          ) : null}
        </p>
      ) : null}

      {/* Only worth saying when the metric is actually sparse. */}
      {coverage.sparse && coverage.total > 0 ? (
        <p className="viz-chart__note" role="status">
          {formatNumber(coverage.covered)} of {formatNumber(coverage.total)}{" "}
          projects report {payload?.metric_labels[metric] ?? metric}. The rest
          are left out rather than drawn as zero.
        </p>
      ) : null}

      {!payload ? (
        <div className="viz-state" aria-busy="true" aria-live="polite">
          <p className="viz-state__label">Loading rankings…</p>
        </div>
      ) : top.length === 0 ? (
        <div className="viz-state">
          <p className="viz-state__label">
            {eligible.length > 0
              ? `None of these ${formatNumber(eligible.length)} projects report ${
                  payload.metric_labels[metric] ?? metric
                }.`
              : "No projects match these filters."}
          </p>
          {eligible.length === 0 && filters.active ? (
            <button type="button" className="viz-button" onClick={filters.reset}>
              Reset filters
            </button>
          ) : null}
        </div>
      ) : (
        <EChart
          instanceRef={chartRef}
          onWidth={setWidth}
        label={`Bar chart: top ${top.length} projects by ${payload?.metric_labels[metric] ?? metric}`}
          option={option}
          height={Math.max(360, top.length * 28 + 60)}
          onClick={(params) => {
            const data = params.data as { url?: string } | undefined;
            if (data?.url) {
              window.open(data.url, "_blank", "noopener,noreferrer");
            }
          }}
        />
      )}
    </div>
  );
}
