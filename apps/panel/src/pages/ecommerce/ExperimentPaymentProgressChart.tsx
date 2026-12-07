import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import {
  TkAlert,
  TkBadge,
  TkButton,
  TkCluster,
  TkEmptyState,
  TkField,
  TkKeyValueList,
  TkLoadingState,
  TkPanel,
  TkSegmented,
  TkText,
  TkToolbar,
} from "../../components/design-system/index.js";
import {
  TK_CHART_COLOR,
  TkChartSwatch,
  tkChartSeriesColor,
} from "../../components/design-system/index.js";
import { formatLocalizedDateTime } from "../../lib/format-datetime.js";
import {
  Area,
  CartesianGrid,
  Line,
  LineChart,
  ReferenceArea,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { experimentSeriesColor } from "./experiment-chart-colors.js";

const RELIABLE_CI_WIDTH = 0.1;
const RELIABLE_COVERAGE = 0.8;
const RELIABLE_ASSIGNED_UNITS = 100;
const FLOAT_TOLERANCE = 1e-9;
/** Id of the time-window choice that shows the whole observation period. */
const FULL_WINDOW = "full";

interface ExperimentPaymentProgressChartProps {
  experimentId: string;
  curve?: GQL.CsExperimentTimeToEventCurveView;
  exposedUnits: number;
  loading: boolean;
  failed: boolean;
  onRetry: () => void;
}

type CurvePoint = GQL.CsExperimentTimeToEventCurvePointView;
type CurveSeries = GQL.CsExperimentTimeToEventCurveSeriesView;

interface ChartRow {
  elapsedMinutes: number;
  points: Record<string, CurvePoint | undefined>;
  [key: string]: number | Record<string, CurvePoint | undefined> | null;
}

type CurveAnchorSeries = Pick<CurveSeries, "seriesKey" | "stages">;

interface CurveTimeDomain {
  start: number;
  end: number;
}

type CurveDomainSeries = Pick<CurveSeries, "seriesKey"> & {
  points: Array<
    Pick<CurvePoint, "elapsedMinutes" | "estimate"> &
      Partial<Pick<CurvePoint, "confidenceIntervalHigh" | "confidenceIntervalLow">>
  >;
};

export function isCurvePointReliable(
  point: Pick<
    CurvePoint,
    "assignedUnits" | "confidenceIntervalHigh" | "confidenceIntervalLow" | "coverageRate"
  >,
): boolean {
  return (
    point.assignedUnits >= RELIABLE_ASSIGNED_UNITS &&
    point.confidenceIntervalHigh - point.confidenceIntervalLow <=
      RELIABLE_CI_WIDTH + FLOAT_TOLERANCE &&
    point.coverageRate + FLOAT_TOLERANCE >= RELIABLE_COVERAGE
  );
}

export function defaultVisibleCurveSeries(
  series: Array<Pick<CurveSeries, "seriesKey" | "seriesRole">>,
): string[] {
  return [...series]
    .sort(
      (left, right) =>
        Number(right.seriesRole === "CONTROL") - Number(left.seriesRole === "CONTROL"),
    )
    .slice(0, 6)
    .map((item) => item.seriesKey);
}

export function sortCurveTooltipSeries(
  series: CurveSeries[],
  points: Record<string, Pick<CurvePoint, "estimate"> | undefined>,
): CurveSeries[] {
  return [...series]
    .filter((item) => points[item.seriesKey] != null)
    .sort((left, right) => {
      const estimateDifference =
        (points[right.seriesKey]?.estimate ?? Number.NEGATIVE_INFINITY) -
        (points[left.seriesKey]?.estimate ?? Number.NEGATIVE_INFINITY);
      return estimateDifference || left.seriesKey.localeCompare(right.seriesKey);
    });
}

export function curveYAxisDomain(
  series: CurveDomainSeries[],
  visibleKeys: string[],
): [number, number] {
  const visible = new Set(visibleKeys);
  const values = series.flatMap((item) =>
    visible.has(item.seriesKey)
      ? item.points
          .filter((point) => point.elapsedMinutes > 0 && Number.isFinite(point.estimate))
          .map((point) => point.estimate * 100)
      : [],
  );
  if (!values.length) return [0, 100];

  const minimum = Math.min(...values);
  const maximum = Math.max(...values);
  const padding = Math.max(0.5, (maximum - minimum) * 0.15);
  let lower = Math.max(0, Math.floor((minimum - padding) * 2) / 2);
  let upper = Math.min(100, Math.ceil((maximum + padding) * 2) / 2);
  if (upper - lower < 1) {
    lower = Math.max(0, Math.floor((minimum - 0.5) * 2) / 2);
    upper = Math.min(100, Math.ceil((maximum + 0.5) * 2) / 2);
  }
  return upper > lower ? [lower, upper] : [Math.max(0, lower - 0.5), Math.min(100, upper + 0.5)];
}

export function firstPositiveCurveMinute(points: Array<{ elapsedMinutes: number }>): number {
  const positive = points
    .map((point) => point.elapsedMinutes)
    .filter((minute) => Number.isFinite(minute) && minute > 0);
  return positive.length ? Math.min(...positive) : 1;
}

export function normalizeCurveTimeDomain(
  start: number,
  end: number,
  minimum: number,
  maximum: number,
): CurveTimeDomain | null {
  if (![start, end, minimum, maximum].every(Number.isFinite) || maximum <= minimum) return null;
  const lower = Math.max(minimum, Math.min(start, end));
  const upper = Math.min(maximum, Math.max(start, end));
  if (upper - lower < 1) return null;
  if (lower <= minimum && upper >= maximum) return null;
  return { start: lower, end: upper };
}

export function curveTimeWindowPresets(maximum: number): number[] {
  return [30, 60, 360, 1_440].filter((minutes) => minutes < maximum);
}

function activeChartMinute(event: unknown): number | null {
  if (!event || typeof event !== "object" || !("activeLabel" in event)) return null;
  const value = Number((event as { activeLabel?: unknown }).activeLabel);
  return Number.isFinite(value) ? value : null;
}

export function curveInterpolationType(
  estimator: GQL.CsExperimentCurveEstimator | undefined,
): "monotoneX" | "stepAfter" {
  return estimator === GQL.CsExperimentCurveEstimator.AalenJohansen ? "stepAfter" : "monotoneX";
}

export function withPreReachoutInterpolationAnchor(
  rows: ChartRow[],
  series: CurveAnchorSeries[],
  estimator: GQL.CsExperimentCurveEstimator | undefined,
): ChartRow[] {
  if (estimator !== GQL.CsExperimentCurveEstimator.SharedShapeConstrainedHazard) return rows;
  const firstReachout = Math.min(
    ...series.flatMap((item) => item.stages.map((stage) => stage.delayMinutes)),
  );
  if (!Number.isFinite(firstReachout)) return rows;

  const previous = [...rows]
    .reverse()
    .find((row) => row.elapsedMinutes > 0 && row.elapsedMinutes < firstReachout);
  const split = rows.find((row) => row.elapsedMinutes === firstReachout);
  if (!previous || !split) return rows;

  const anchorMinute = firstReachout - 0.000001;
  if (anchorMinute <= previous.elapsedMinutes) return rows;
  const anchor: ChartRow = { elapsedMinutes: anchorMinute, points: {} };
  for (const item of series) {
    for (const suffix of ["reliable", "uncertain", "ciBase", "ciSpan"] as const) {
      const key = `${item.seriesKey}:${suffix}`;
      const value = previous[key];
      if (typeof value === "number") anchor[key] = value;
    }
  }
  return [...rows, anchor].sort((left, right) => left.elapsedMinutes - right.elapsedMinutes);
}

function curveColor(index: number, series: CurveSeries): string {
  return series.seriesRole === "CONTROL" ? TK_CHART_COLOR.reference : experimentSeriesColor(index);
}

export function curveLinePresentation(
  seriesRole: CurveSeries["seriesRole"],
  reliable: boolean,
  focused: boolean,
): { strokeWidth: number; strokeDasharray?: string; strokeOpacity: number } {
  if (seriesRole === "CONTROL") {
    return {
      strokeWidth: focused ? 3.4 : 3,
      strokeDasharray: "12 5",
      strokeOpacity: reliable ? 1 : 0.88,
    };
  }
  if (reliable) return { strokeWidth: focused ? 2.7 : 1.9, strokeOpacity: 1 };
  return {
    strokeWidth: focused ? 2.3 : 1.9,
    strokeDasharray: "5 4",
    strokeOpacity: focused ? 0.78 : 0.62,
  };
}

export function ExperimentPaymentProgressChart({
  experimentId,
  curve,
  exposedUnits,
  loading,
  failed,
  onRetry,
}: ExperimentPaymentProgressChartProps) {
  const { t, i18n } = useTranslation();
  const locale = i18n.resolvedLanguage || i18n.language;
  const [search, setSearch] = useState("");
  const [visibleKeys, setVisibleKeys] = useState<string[]>([]);
  const [focusedKey, setFocusedKey] = useState("");
  const [timeDomain, setTimeDomain] = useState<CurveTimeDomain | null>(null);
  const [selectionStart, setSelectionStart] = useState<number | null>(null);
  const [selectionEnd, setSelectionEnd] = useState<number | null>(null);
  const initializedExperimentRef = useRef<string | null>(null);
  const formatElapsed = (minutes: number): string => {
    if (minutes < 60)
      return t("ecommerce.customerServiceExperiments.duration.minute", { count: minutes });
    return t("ecommerce.customerServiceExperiments.duration.hour", {
      count: Number((minutes / 60).toFixed(Number.isInteger(minutes / 60) ? 0 : 1)),
    });
  };
  const orderedSeries = useMemo(
    () =>
      [...(curve?.series ?? [])].sort((left, right) => {
        if (left.seriesRole === "CONTROL") return -1;
        if (right.seriesRole === "CONTROL") return 1;
        return left.label.localeCompare(right.label);
      }),
    [curve],
  );
  const displayLabel = (series: CurveSeries): string => {
    if (series.seriesRole === "CONTROL")
      return t("ecommerce.customerServiceExperiments.curve.controlLabel");
    if (series.seriesKey.trim().toUpperCase() === "PRODUCTION_CONFIG")
      return t("ecommerce.customerServiceExperiments.terms.productionConfig");
    if (
      series.seriesRole === "TREATMENT" ||
      series.seriesKey.trim().toUpperCase() === "TREATMENT" ||
      series.label.trim().toUpperCase() === "TREATMENT"
    )
      return t("ecommerce.customerServiceExperiments.terms.treatment");
    return series.label;
  };

  useEffect(() => {
    const keys = orderedSeries.map((series) => series.seriesKey);
    setVisibleKeys((current) => {
      const retained = current.filter((key) => keys.includes(key));
      if (retained.length) return retained;
      return defaultVisibleCurveSeries(orderedSeries);
    });
    setFocusedKey((current) => (keys.includes(current) ? current : (keys[0] ?? "")));
  }, [orderedSeries]);

  useEffect(() => {
    if (curve?.experimentId !== experimentId || initializedExperimentRef.current === experimentId)
      return;
    initializedExperimentRef.current = experimentId;
    setSearch("");
    setVisibleKeys(defaultVisibleCurveSeries(orderedSeries));
    setFocusedKey(
      orderedSeries.find((series) => series.seriesRole === "CONTROL")?.seriesKey ??
        orderedSeries[0]?.seriesKey ??
        "",
    );
    setTimeDomain(null);
    setSelectionStart(null);
    setSelectionEnd(null);
  }, [experimentId, curve?.experimentId, orderedSeries]);

  const rows = useMemo(() => {
    const byMinute = new Map<number, ChartRow>();
    for (const series of orderedSeries) {
      let previousReliable: boolean | undefined;
      for (const point of series.points) {
        const row: ChartRow = byMinute.get(point.elapsedMinutes) ?? {
          elapsedMinutes: point.elapsedMinutes,
          points: {},
        };
        row.points[series.seriesKey] = point;
        const percent = point.estimate * 100;
        const reliable = isCurvePointReliable(point);
        row[`${series.seriesKey}:${reliable ? "reliable" : "uncertain"}`] = percent;
        // Share the transition point so reliable and directional segments meet
        // without connectNulls drawing either style across the other segment.
        if (previousReliable !== undefined && previousReliable !== reliable) {
          row[`${series.seriesKey}:${previousReliable ? "reliable" : "uncertain"}`] = percent;
        }
        previousReliable = reliable;
        row[`${series.seriesKey}:ciBase`] = point.confidenceIntervalLow * 100;
        row[`${series.seriesKey}:ciSpan`] =
          (point.confidenceIntervalHigh - point.confidenceIntervalLow) * 100;
        byMinute.set(point.elapsedMinutes, row);
      }
    }
    return [...byMinute.values()].sort((left, right) => left.elapsedMinutes - right.elapsedMinutes);
  }, [orderedSeries]);
  const visibleSeries = orderedSeries.filter((series) => visibleKeys.includes(series.seriesKey));
  const filteredSeries = orderedSeries.filter((series) =>
    displayLabel(series).toLowerCase().includes(search.trim().toLowerCase()),
  );
  const interpolationType = curveInterpolationType(curve?.estimator);
  const firstElapsedMinute = firstPositiveCurveMinute(rows);
  const chartRows = rows.filter((row) => row.elapsedMinutes >= firstElapsedMinute);
  const renderedChartRows = withPreReachoutInterpolationAnchor(
    chartRows,
    orderedSeries,
    curve?.estimator,
  );
  const maximumElapsedMinute = Math.max(firstElapsedMinute, curve?.maxElapsedMinutes ?? 0);
  const normalizedTimeDomain = timeDomain
    ? normalizeCurveTimeDomain(
        timeDomain.start,
        timeDomain.end,
        firstElapsedMinute,
        maximumElapsedMinute,
      )
    : null;
  const xDomain: [number, number] = normalizedTimeDomain
    ? [normalizedTimeDomain.start, normalizedTimeDomain.end]
    : [firstElapsedMinute, maximumElapsedMinute];
  const yDomain = curveYAxisDomain(
    orderedSeries.map((series) => ({
      ...series,
      points: series.points.filter(
        (point) => point.elapsedMinutes >= xDomain[0] && point.elapsedMinutes <= xDomain[1],
      ),
    })),
    visibleKeys,
  );
  const timeWindowPresets = curveTimeWindowPresets(maximumElapsedMinute);
  const focused =
    orderedSeries.find(
      (series) => series.seriesKey === focusedKey && visibleKeys.includes(series.seriesKey),
    ) ?? visibleSeries[0];
  const focusedEndpoint = focused?.points.at(-1);

  function finishTimeSelection(endMinute: number | null) {
    if (selectionStart != null && endMinute != null) {
      if (Math.abs(endMinute - selectionStart) >= 1) {
        setTimeDomain(
          normalizeCurveTimeDomain(
            selectionStart,
            endMinute,
            firstElapsedMinute,
            maximumElapsedMinute,
          ),
        );
      }
    }
    setSelectionStart(null);
    setSelectionEnd(null);
  }

  useEffect(() => {
    if (selectionStart == null) return;
    const cancelSelection = () => {
      setSelectionStart(null);
      setSelectionEnd(null);
    };
    const commitOrCancel = () => {
      if (selectionEnd != null && Math.abs(selectionEnd - selectionStart) >= 1) {
        setTimeDomain(
          normalizeCurveTimeDomain(
            selectionStart,
            selectionEnd,
            firstElapsedMinute,
            maximumElapsedMinute,
          ),
        );
      }
      cancelSelection();
    };
    window.addEventListener("pointerup", commitOrCancel);
    window.addEventListener("mouseup", commitOrCancel);
    window.addEventListener("pointercancel", cancelSelection);
    window.addEventListener("blur", cancelSelection);
    return () => {
      window.removeEventListener("pointerup", commitOrCancel);
      window.removeEventListener("mouseup", commitOrCancel);
      window.removeEventListener("pointercancel", cancelSelection);
      window.removeEventListener("blur", cancelSelection);
    };
  }, [selectionStart, selectionEnd, firstElapsedMinute, maximumElapsedMinute]);

  if (loading && !curve) return <TkLoadingState label={t("common.loading")} />;
  if (failed)
    return (
      <TkAlert
        tone="danger"
        title={t("ecommerce.customerServiceExperiments.curve.loadFailed")}
        actions={
          <TkButton size="sm" onClick={onRetry}>
            {t("ecommerce.customerServiceExperiments.curve.retry")}
          </TkButton>
        }
      />
    );
  if (!curve?.series.length)
    return (
      <TkEmptyState
        title={t("ecommerce.customerServiceExperiments.curve.preparingTitle")}
        description={t("ecommerce.customerServiceExperiments.curve.preparingBody")}
      />
    );

  const activeWindow = !normalizedTimeDomain
    ? FULL_WINDOW
    : normalizedTimeDomain.start === firstElapsedMinute &&
        timeWindowPresets.includes(normalizedTimeDomain.end)
      ? String(normalizedTimeDomain.end)
      : "";

  return (
    <div className="cs-experiment-curve">
      <TkCluster justify="between">
        <TkCluster>
          <TkBadge tone={curve.dataStatus === "FINAL" ? "success" : "warning"}>
            {t(`ecommerce.customerServiceExperiments.dataStatus.${curve.dataStatus}`)}
          </TkBadge>
          <TkText tone="muted" size="supporting">
            {t("ecommerce.customerServiceExperiments.curve.asOf", {
              time: formatLocalizedDateTime(curve.asOf, locale),
            })}
          </TkText>
        </TkCluster>
        <TkText tone="muted" size="supporting">
          <output aria-live="polite">
            {t("ecommerce.customerServiceExperiments.curve.focusedScale", {
              low: yDomain[0],
              high: yDomain[1],
            })}
          </output>
        </TkText>
      </TkCluster>
      <TkCluster justify="between">
        <TkCluster>
          <TkText tone="muted" size="supporting">
            {t("ecommerce.customerServiceExperiments.curve.timeWindow")}
          </TkText>
          <TkSegmented
            size="sm"
            label={t("ecommerce.customerServiceExperiments.curve.timeWindow")}
            value={activeWindow}
            onChange={(value) =>
              setTimeDomain(
                value === FULL_WINDOW ? null : { start: firstElapsedMinute, end: Number(value) },
              )
            }
            items={[
              ...timeWindowPresets.map((minutes) => ({
                id: String(minutes),
                label: formatElapsed(minutes),
              })),
              {
                id: FULL_WINDOW,
                label: t("ecommerce.customerServiceExperiments.curve.fullWindow"),
              },
            ]}
          />
        </TkCluster>
        <TkCluster>
          <TkText size="supporting">
            <output aria-live="polite">
              {formatElapsed(xDomain[0])}–{formatElapsed(xDomain[1])}
            </output>
          </TkText>
          {normalizedTimeDomain ? (
            <TkButton size="sm" variant="ghost" onClick={() => setTimeDomain(null)}>
              {t("ecommerce.customerServiceExperiments.curve.resetWindow")}
            </TkButton>
          ) : (
            <TkText tone="muted" size="supporting">
              {t("ecommerce.customerServiceExperiments.curve.dragHint")}
            </TkText>
          )}
        </TkCluster>
      </TkCluster>
      {exposedUnits === 0 ? (
        <TkAlert
          tone="warning"
          role="status"
          title={t("ecommerce.customerServiceExperiments.curve.noExposureTitle")}
        >
          {t("ecommerce.customerServiceExperiments.curve.noExposureBody")}
        </TkAlert>
      ) : null}
      {orderedSeries.length > 6 ? (
        <TkToolbar variant="open">
          <TkField
            label={t("ecommerce.customerServiceExperiments.curve.searchVariants")}
            hideLabel
            type="search"
            width="md"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={t("ecommerce.customerServiceExperiments.curve.searchVariants")}
          />
          <TkButton
            size="sm"
            variant="ghost"
            onClick={() => setVisibleKeys(orderedSeries.map((series) => series.seriesKey))}
          >
            {t("ecommerce.customerServiceExperiments.curve.selectAll")}
          </TkButton>
          <TkButton size="sm" variant="ghost" onClick={() => setVisibleKeys([])}>
            {t("ecommerce.customerServiceExperiments.curve.clear")}
          </TkButton>
        </TkToolbar>
      ) : null}
      <TkCluster>
        {filteredSeries.map((series) => {
          const index = orderedSeries.findIndex((item) => item.seriesKey === series.seriesKey);
          const shown = visibleKeys.includes(series.seriesKey);
          return (
            <TkButton
              key={series.seriesKey}
              size="sm"
              variant={shown ? "secondary" : "ghost"}
              aria-pressed={shown}
              leadingIcon={
                <TkChartSwatch
                  color={curveColor(index, series)}
                  dashed={series.seriesRole === "CONTROL"}
                />
              }
              onClick={() => {
                setFocusedKey(series.seriesKey);
                setVisibleKeys((keys) =>
                  keys.includes(series.seriesKey)
                    ? keys.filter((key) => key !== series.seriesKey)
                    : [...keys, series.seriesKey],
                );
              }}
            >
              {displayLabel(series)}
              {series.seriesRole === "CONTROL" ? (
                <TkBadge tone="neutral">
                  {t("ecommerce.customerServiceExperiments.curve.baselineBadge")}
                </TkBadge>
              ) : null}
            </TkButton>
          );
        })}
      </TkCluster>
      <div className="cs-experiment-curve-chart">
        <ResponsiveContainer width="100%" height={380}>
          <LineChart
            data={renderedChartRows}
            margin={{ top: 18, right: 18, left: 4, bottom: 12 }}
            onMouseDown={(event) => {
              const minute = activeChartMinute(event);
              if (minute == null) return;
              setSelectionStart(minute);
              setSelectionEnd(minute);
            }}
            onMouseMove={(event) => {
              if (selectionStart == null) return;
              const minute = activeChartMinute(event);
              if (minute != null) setSelectionEnd(minute);
            }}
            onMouseUp={(event) => finishTimeSelection(activeChartMinute(event))}
          >
            <CartesianGrid strokeDasharray="2 6" vertical={false} stroke={TK_CHART_COLOR.grid} />
            <XAxis
              type="number"
              dataKey="elapsedMinutes"
              domain={xDomain}
              allowDataOverflow
              tickFormatter={formatElapsed}
              tick={{ fontSize: 11 }}
            />
            <YAxis
              domain={yDomain}
              allowDataOverflow
              tickCount={5}
              tickFormatter={(value) => `${value}%`}
              tick={{ fontSize: 11 }}
              width={52}
            />
            {focused ? (
              <>
                <Area
                  dataKey={`${focused.seriesKey}:ciBase`}
                  stackId="focused-ci"
                  stroke="none"
                  fill="transparent"
                />
                <Area
                  dataKey={`${focused.seriesKey}:ciSpan`}
                  stackId="focused-ci"
                  stroke="none"
                  fill={TK_CHART_COLOR.band}
                />
                {focused.stages
                  .filter(
                    (stage) => stage.delayMinutes >= xDomain[0] && stage.delayMinutes <= xDomain[1],
                  )
                  .map((stage) => (
                    <ReferenceLine
                      key={`${focused.seriesKey}:${stage.stageIndex}:${stage.delayMinutes}`}
                      x={stage.delayMinutes}
                      stroke={TK_CHART_COLOR.reference}
                      strokeDasharray="3 5"
                      label={{
                        value: formatElapsed(stage.delayMinutes),
                        fill: TK_CHART_COLOR.axis,
                        fontSize: 9,
                      }}
                    />
                  ))}
              </>
            ) : null}
            {selectionStart != null && selectionEnd != null ? (
              <ReferenceArea
                x1={Math.min(selectionStart, selectionEnd)}
                x2={Math.max(selectionStart, selectionEnd)}
                fill={tkChartSeriesColor(0)}
                fillOpacity={0.12}
                stroke={tkChartSeriesColor(0)}
                strokeOpacity={0.5}
              />
            ) : null}
            <Tooltip
              content={({ label }) => {
                const row = rows.find((item) => item.elapsedMinutes === Number(label));
                const tooltipSeries = row ? sortCurveTooltipSeries(visibleSeries, row.points) : [];
                return row ? (
                  <TkPanel variant="raised" padding="sm" className="cs-experiment-curve-tooltip">
                    <strong>{formatElapsed(row.elapsedMinutes)}</strong>
                    {tooltipSeries.map((series) => {
                      const point = row.points[series.seriesKey];
                      if (!point) return null;
                      const reliable = isCurvePointReliable(point);
                      return (
                        <div key={series.seriesKey}>
                          <div>
                            <strong>{displayLabel(series)}</strong>{" "}
                            {t("ecommerce.customerServiceExperiments.curve.pointEstimate", {
                              value: (point.estimate * 100).toFixed(1),
                            })}
                            {!reliable ? (
                              <TkText tone="muted">
                                {" · "}
                                {t("ecommerce.customerServiceExperiments.curve.directionalOnly")}
                              </TkText>
                            ) : null}
                          </div>
                          <TkText as="div" tone="muted" size="supporting">
                            {t(
                              curve.estimator === GQL.CsExperimentCurveEstimator.AalenJohansen
                                ? "ecommerce.customerServiceExperiments.curve.rawIntervalLabel"
                                : "ecommerce.customerServiceExperiments.curve.modelIntervalLabel",
                            )}{" "}
                            {(point.confidenceIntervalLow * 100).toFixed(1)}–
                            {(point.confidenceIntervalHigh * 100).toFixed(1)}%
                          </TkText>
                          <TkText as="div" tone="muted" size="supporting">
                            {t("ecommerce.customerServiceExperiments.curve.tooltipCounts", {
                              assigned: point.assignedUnits,
                              paid: point.cumulativePaidUnits,
                              cancelled: point.cumulativeCancelledUnits,
                              censored: point.censoredUnits,
                              risk: point.atRiskUnits,
                              coverage: (point.coverageRate * 100).toFixed(0),
                            })}
                          </TkText>
                        </div>
                      );
                    })}
                  </TkPanel>
                ) : null;
              }}
            />
            {visibleSeries.map((series) => {
              const color = curveColor(
                orderedSeries.findIndex((item) => item.seriesKey === series.seriesKey),
                series,
              );
              const presentation = curveLinePresentation(
                series.seriesRole,
                true,
                series.seriesKey === focusedKey,
              );
              return (
                <Line
                  key={`${series.seriesKey}:reliable`}
                  type={interpolationType}
                  dataKey={`${series.seriesKey}:reliable`}
                  stroke={color}
                  strokeWidth={presentation.strokeWidth}
                  strokeDasharray={presentation.strokeDasharray}
                  strokeOpacity={presentation.strokeOpacity}
                  dot={false}
                  isAnimationActive={false}
                  onMouseEnter={() => setFocusedKey(series.seriesKey)}
                />
              );
            })}
            {visibleSeries.map((series) => {
              const presentation = curveLinePresentation(
                series.seriesRole,
                false,
                series.seriesKey === focusedKey,
              );
              return (
                <Line
                  key={`${series.seriesKey}:uncertain`}
                  type={interpolationType}
                  dataKey={`${series.seriesKey}:uncertain`}
                  stroke={curveColor(
                    orderedSeries.findIndex((item) => item.seriesKey === series.seriesKey),
                    series,
                  )}
                  strokeWidth={presentation.strokeWidth}
                  strokeDasharray={presentation.strokeDasharray}
                  strokeOpacity={presentation.strokeOpacity}
                  dot={false}
                  isAnimationActive={false}
                  onMouseEnter={() => setFocusedKey(series.seriesKey)}
                />
              );
            })}
          </LineChart>
        </ResponsiveContainer>
      </div>
      <TkPanel variant="subtle" padding="sm" className="cs-experiment-curve-notes">
        <TkText as="p" tone="secondary" size="supporting" measure>
          {t(
            curve.estimator === GQL.CsExperimentCurveEstimator.AalenJohansen
              ? "ecommerce.customerServiceExperiments.curve.rawAxisNote"
              : "ecommerce.customerServiceExperiments.curve.modelAxisNote",
          )}
        </TkText>
        <TkText as="p" tone="secondary" size="supporting" measure>
          {t("ecommerce.customerServiceExperiments.curve.reliabilityNote")}
        </TkText>
        {focusedEndpoint && focused ? (
          <TkKeyValueList
            columns="single"
            items={[
              {
                id: "endpoint",
                label: displayLabel(focused),
                value: isCurvePointReliable(focusedEndpoint)
                  ? `${t("ecommerce.customerServiceExperiments.curve.endpointCancelled", {
                      value: (
                        (focusedEndpoint.cumulativeCancelledUnits / focusedEndpoint.assignedUnits) *
                        100
                      ).toFixed(1),
                    })} · ${t("ecommerce.customerServiceExperiments.curve.endpointStillUnpaid", {
                      value: (
                        (focusedEndpoint.censoredUnits / focusedEndpoint.assignedUnits) *
                        100
                      ).toFixed(1),
                    })}`
                  : t("ecommerce.customerServiceExperiments.curve.endpointDirectional"),
              },
            ]}
          />
        ) : null}
        <div>
          <TkText as="div" size="supporting">
            <strong>{t("ecommerce.customerServiceExperiments.curve.glossaryTitle")}</strong>
          </TkText>
          <TkText as="p" tone="muted" size="supporting" measure>
            {t("ecommerce.customerServiceExperiments.curve.censoredDefinition")}
          </TkText>
          <TkText as="p" tone="muted" size="supporting" measure>
            {t("ecommerce.customerServiceExperiments.curve.atRiskDefinition")}
          </TkText>
          <TkText as="p" tone="muted" size="supporting" measure>
            {t("ecommerce.customerServiceExperiments.curve.coverageDefinition")}
          </TkText>
        </div>
      </TkPanel>
    </div>
  );
}
