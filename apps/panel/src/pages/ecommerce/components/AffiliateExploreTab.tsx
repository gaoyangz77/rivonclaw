import { LoadedListBackToTop } from "../../../components/navigation/LoadedListBackToTop.js";
import { useMemo, useState } from "react";
import { useLazyQuery, useQuery } from "@apollo/client/react";
import type { GQL } from "@rivonclaw/core";
import { useTranslation } from "react-i18next";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AFFILIATE_BI_CATALOG_QUERY,
  AFFILIATE_BI_DATA_QUERY,
  AFFILIATE_BI_DIMENSION_VALUES_QUERY,
} from "../../../api/affiliate-analytics-queries.js";
import { ProductTableCell } from "../../../components/ecommerce/ProductTableCell.js";
import {
  TkAlert,
  TkBadge,
  TkButton,
  TkCheckbox,
  TkChoiceSelect,
  TkCluster,
  TkEmptyState,
  TkField,
  TkFilterBar,
  TkFormGroup,
  TkMetric,
  TkPanel,
  TkPanelBody,
  TkPanelFooter,
  TkPanelHeader,
  TkSegmented,
  TkStatGrid,
  TkTableFrame,
  TkText,
  TK_CHART_SERIES,
  tkChartSeriesColor,
  tkChartLegendText,
} from "../../../components/design-system/index.js";
import { filterBarLabels } from "../../../lib/pattern-labels.js";
import {
  PLATFORM_DATASET,
  RATE_COMPONENTS,
  SAMPLE_DATASET,
  automaticAffiliateChartMode,
  buildAffiliateStackedChartData,
  defaultAffiliateDateRange,
  endDateLtFromInclusive,
  formatInputEndDate,
  isAffiliateGroupingLegal,
  mergeAffiliateResultPages,
  nextAffiliateDatasetDraft,
  removeAffiliateFilter,
  summarizeAffiliateRows,
  upsertAffiliateFilter,
  type AffiliateChartMode,
  type AffiliateDataset,
  type AffiliateExplorerDraft,
  type AffiliateFilterDraft,
  type AffiliateGranularity,
} from "../affiliate-analytics.js";
import {
  affiliateCatalogLabel,
  formatMoney,
  formatNumber,
  formatPercent,
  formatTimestamp,
  metricDisplay,
} from "../affiliate-analytics-format.js";
import {
  reconcileShopSelection,
  type AffiliateAnalyticsShop,
} from "../affiliate-analytics-scope.js";
import { AffiliateShopScopeControl } from "./AffiliateShopScopeControl.js";
import { AFFILIATE_CHART_COLOR } from "./affiliate-chart-colors.js";
import { foldStackedChartSeries } from "./affiliate-stack-fold.js";

type CatalogResult = { getEcommerceBiCatalog: GQL.EcomBiDatasetMetadata[] };
type DataResult = { getEcommerceBiData: GQL.EcomBiQueryResult };
type DimensionValuesResult = { getEcommerceBiDimensionValues: GQL.EcomBiDimensionValuesResult };

const CONTRACTS = [PLATFORM_DATASET, SAMPLE_DATASET] as const;
const GRANULARITIES: AffiliateGranularity[] = ["DAILY", "WEEKLY", "MONTHLY"];
const CHART_MODES: AffiliateChartMode[] = ["AUTO", "LINE", "BAR", "STACKED", "TABLE"];
const FILTER_OPERATORS = ["IN", "NOT_IN"] as const;
const SORT_DIRECTIONS = ["DESC", "ASC"] as const;
const ROW_LIMITS = [50, 100, 500] as const;
const GROUP_PRESETS = [
  { key: "DATE", dimensions: ["DATE"] },
  { key: "SHOP", dimensions: ["SHOP_ID", "SHOP_NAME"] },
  { key: "REGION", dimensions: ["SHOP_REGION"] },
  { key: "CAMPAIGN", dimensions: ["CAMPAIGN_ID", "CAMPAIGN_NAME"] },
  {
    key: "COLLABORATION",
    dimensions: [
      "AFFILIATE_COLLABORATION_ID",
      "AFFILIATE_COLLABORATION_NAME",
      "AFFILIATE_COLLABORATION_TYPE",
    ],
  },
  { key: "CREATOR", dimensions: ["CREATOR_OPEN_ID", "CREATOR_USERNAME"] },
  { key: "PRODUCT", dimensions: ["PRODUCT_ID", "PRODUCT_NAME"] },
  { key: "DECISION_ORIGIN", dimensions: ["AFFILIATE_DECIDED_BY"] },
] as const;

function numberValue(value: unknown): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function activeChartPayload(state: unknown): Record<string, unknown> | undefined {
  if (!state || typeof state !== "object") return undefined;
  const activePayload = (state as { activePayload?: Array<{ payload?: Record<string, unknown> }> })
    .activePayload;
  return activePayload?.[0]?.payload;
}

function FreshnessBadge({
  label,
  freshness,
}: {
  label: string;
  freshness?: GQL.EcomBiFreshness | null;
}) {
  const { t, i18n } = useTranslation();
  return (
    <TkBadge tone={freshness?.stale ? "warning" : "success"} dot>
      {label}{" "}
      {freshness?.stale
        ? t("ecommerce.affiliateAnalytics.stale")
        : formatTimestamp(freshness?.asOf, i18n.language)}
    </TkBadge>
  );
}

function ExploreKpi({
  label,
  value,
  kind,
}: {
  label: string;
  value: number | null | undefined;
  kind: "number" | "money" | "rate";
}) {
  const { i18n } = useTranslation();
  const formatted =
    kind === "money"
      ? formatMoney(value, i18n.language)
      : kind === "rate"
        ? formatPercent(value, i18n.language)
        : formatNumber(value, i18n.language, true);
  return <TkMetric label={label} value={formatted} />;
}

export function AffiliateExploreTab({ shops }: { shops: AffiliateAnalyticsShop[] }) {
  const { t, i18n } = useTranslation();
  const initialRange = useMemo(() => defaultAffiliateDateRange(), []);
  const [draft, setDraft] = useState<AffiliateExplorerDraft>({
    datasetId: PLATFORM_DATASET,
    shopIds: shops.map((shop) => shop.id),
    granularity: "DAILY",
    ...initialRange,
    dimensions: ["DATE"],
    metrics: ["AFFILIATE_NET_GMV_USD", "AFFILIATE_ORDERS"],
    filters: [],
    sortField: "",
    sortDirection: "DESC",
    limit: 100,
  });
  const [loadedMore, setLoadedMore] = useState(false);
  const [executed, setExecuted] = useState<AffiliateExplorerDraft | null>(null);
  const [rows, setRows] = useState<Array<Record<string, unknown>>>([]);
  const [result, setResult] = useState<GQL.EcomBiQueryResult | null>(null);
  const [chartMode, setChartMode] = useState<AffiliateChartMode>("AUTO");
  const [filterDimension, setFilterDimension] = useState("CAMPAIGN_ID");
  const [filterOperator, setFilterOperator] = useState<"IN" | "NOT_IN">("IN");
  const [filterSearch, setFilterSearch] = useState("");
  const [manualFilterValue, setManualFilterValue] = useState("");

  // The draft keeps shop ids only; entitlement changes are reconciled during
  // render so an unauthorized shop can never reach the query variables.
  const shopIds = reconcileShopSelection(draft.shopIds, shops);
  const activeDraft: AffiliateExplorerDraft =
    shopIds === draft.shopIds ? draft : { ...draft, shopIds };

  const catalogQuery = useQuery<CatalogResult>(AFFILIATE_BI_CATALOG_QUERY, {
    fetchPolicy: "cache-first",
  });
  const datasets =
    catalogQuery.data?.getEcommerceBiCatalog.filter((item) =>
      CONTRACTS.includes(item.id as AffiliateDataset),
    ) ?? [];
  const catalog = datasets.find((item) => item.id === draft.datasetId);
  const groupingSets = catalog?.groupingSets ?? [];
  const legal = isAffiliateGroupingLegal(
    draft.dimensions,
    draft.filters.map((filter) => filter.dimension),
    groupingSets,
  );
  const [queryData, queryState] = useLazyQuery<DataResult, { input: GQL.EcomBiQueryInput }>(
    AFFILIATE_BI_DATA_QUERY,
    { fetchPolicy: "network-only" },
  );
  const [queryValues, valueState] = useLazyQuery<
    DimensionValuesResult,
    { input: GQL.EcomBiDimensionValuesInput }
  >(AFFILIATE_BI_DIMENSION_VALUES_QUERY, { fetchPolicy: "network-only" });

  const dimensionLabel = (id: string) =>
    affiliateCatalogLabel(
      t,
      "dimensions",
      id,
      catalog?.dimensions.find((item) => item.id === id)?.label,
    );
  const metricLabel = (id: string) =>
    affiliateCatalogLabel(t, "metrics", id, catalog?.metrics.find((item) => item.id === id)?.label);
  const fieldLabel = (id: string) =>
    catalog?.dimensions.some((item) => item.id === id) ? dimensionLabel(id) : metricLabel(id);

  const queryMetrics = (state: AffiliateExplorerDraft) => [
    ...new Set(state.metrics.flatMap((metric) => [metric, ...(RATE_COMPONENTS[metric] ?? [])])),
  ];
  const toInput = (state: AffiliateExplorerDraft, offset = 0): GQL.EcomBiQueryInput =>
    ({
      datasetId: state.datasetId,
      shopIds: state.shopIds,
      startDateGe: state.startDateGe,
      endDateLt: state.endDateLt,
      granularity: state.granularity,
      dimensions: state.dimensions,
      metrics: queryMetrics(state),
      filters: state.filters.map((filter) => ({
        dimension: filter.dimension,
        operator: filter.operator,
        values: filter.values,
      })),
      orderBy: state.sortField
        ? [
            {
              ...(state.dimensions.includes(state.sortField)
                ? { dimension: state.sortField }
                : { metric: state.sortField }),
              direction: state.sortDirection,
            },
          ]
        : [],
      limit: state.limit,
      offset,
    }) as GQL.EcomBiQueryInput;

  const execute = async (state: AffiliateExplorerDraft, append = false) => {
    const offset = append ? result?.pageInfo.nextOffset : 0;
    if (offset == null) return;
    const response = await queryData({ variables: { input: toInput(state, offset) } });
    const next = response.data?.getEcommerceBiData;
    if (!next) return;
    const nextRows = next.rows as Array<Record<string, unknown>>;
    setRows((current) => (append ? mergeAffiliateResultPages(current, nextRows) : nextRows));
    setResult(next);
    setExecuted(state);
    setLoadedMore(append);
  };

  const selectPreset = (preset: (typeof GROUP_PRESETS)[number]) => {
    const active = preset.dimensions.every((dimension) => draft.dimensions.includes(dimension));
    const nextDimensions = active
      ? draft.dimensions.filter((dimension) => !preset.dimensions.includes(dimension as never))
      : [...new Set([...draft.dimensions, ...preset.dimensions])];
    if (
      !isAffiliateGroupingLegal(
        nextDimensions,
        draft.filters.map((filter) => filter.dimension),
        groupingSets,
      )
    )
      return;
    setDraft((current) => ({ ...current, dimensions: nextDimensions }));
  };

  const addFilter = (value: string, label = value) => {
    const trimmed = value.trim();
    if (!trimmed) return;
    const existing = draft.filters.find((filter) => filter.dimension === filterDimension);
    const next: AffiliateFilterDraft = {
      dimension: filterDimension,
      operator: filterOperator,
      values: [...new Set([...(existing?.values ?? []), trimmed])],
      labels: { ...existing?.labels, [trimmed]: label },
    };
    setDraft((current) => ({ ...current, filters: upsertAffiliateFilter(current.filters, next) }));
    setManualFilterValue("");
  };

  const searchValues = () =>
    queryValues({
      variables: {
        input: {
          datasetId: draft.datasetId,
          dimension: filterDimension,
          shopIds,
          startDateGe: draft.startDateGe,
          endDateLt: draft.endDateLt,
          search: filterSearch || null,
          limit: 25,
        } as GQL.EcomBiDimensionValuesInput,
      },
    });

  const displayedColumns =
    result?.columns.filter(
      (column) =>
        executed?.dimensions.includes(column.key) || executed?.metrics.includes(column.key),
    ) ?? [];
  const summary = summarizeAffiliateRows(rows, executed?.metrics ?? []);
  const resolvedChartMode =
    chartMode === "AUTO"
      ? automaticAffiliateChartMode(executed?.dimensions ?? draft.dimensions)
      : chartMode;
  const chartMetric = executed?.metrics[0];
  const categoryDimension = executed?.dimensions.find((dimension) => dimension !== "DATE");
  const chartRows = rows.slice(0, 50);
  const stackedSource =
    executed && chartMetric
      ? buildAffiliateStackedChartData(chartRows, executed.dimensions, chartMetric)
      : null;
  /** A stack past the chart's colours joins one "other" series; no colour is used twice. */
  const stackedChart = stackedSource
    ? foldStackedChartSeries(
        stackedSource,
        TK_CHART_SERIES.length,
        t("ecommerce.affiliateAnalytics.explore.otherSeries"),
      )
    : null;
  const datasetColor =
    executed?.datasetId === PLATFORM_DATASET
      ? AFFILIATE_CHART_COLOR.platform
      : AFFILIATE_CHART_COLOR.samples;
  const resultChanged =
    executed != null && JSON.stringify(activeDraft) !== JSON.stringify(executed);

  /** Filter dimensions that would produce an illegal grouping cannot be chosen. */
  const filterDimensionOptions = (catalog?.dimensions ?? [])
    .filter((dimension) => dimension.filterable && dimension.id !== "DATE")
    .filter(
      (dimension) =>
        dimension.id === filterDimension ||
        isAffiliateGroupingLegal(
          draft.dimensions,
          [...draft.filters.map((filter) => filter.dimension), dimension.id],
          groupingSets,
        ),
    )
    .map((dimension) => ({ value: dimension.id, label: dimensionLabel(dimension.id) }));

  const drillFromPayload = (payload?: Record<string, unknown>) => {
    if (!payload || !categoryDimension || payload[categoryDimension] == null) return;
    const value = String(payload[categoryDimension]);
    if (!executed) return;
    const next = {
      ...executed,
      filters: upsertAffiliateFilter(executed.filters, {
        dimension: categoryDimension,
        operator: "IN",
        values: [value],
        labels: { [value]: value },
      }),
    };
    setDraft(next);
    void execute(next);
  };

  const datasetTitle = (datasetId: string) =>
    datasetId === PLATFORM_DATASET
      ? t("ecommerce.affiliateAnalytics.platformTitle")
      : t("ecommerce.affiliateAnalytics.sampleTitle");
  const sortOrLimitSet =
    (draft.sortField ? 1 : 0) +
    (draft.sortDirection !== "DESC" ? 1 : 0) +
    (draft.limit !== 100 ? 1 : 0);

  return (
    <div className="affiliate-tab" data-tutorial-id="affiliate-analytics-explore">
      <TkPanel as="section" padding="none" data-tutorial-id="affiliate-analytics-query">
        <TkPanelHeader
          headingLevel={2}
          eyebrow={t("ecommerce.affiliateAnalytics.explore.contract")}
          title={t("ecommerce.affiliateAnalytics.explore.chooseContract")}
          actions={
            <TkSegmented
              size="sm"
              items={CONTRACTS.map((datasetId) => ({
                id: datasetId,
                label: datasetTitle(datasetId),
              }))}
              value={draft.datasetId}
              onChange={(value) => {
                setDraft((current) =>
                  nextAffiliateDatasetDraft(current, value as AffiliateDataset),
                );
                setRows([]);
                setResult(null);
                setExecuted(null);
              }}
              label={t("ecommerce.affiliateAnalytics.explore.contract")}
            />
          }
        />
        <TkFilterBar
          label={filterBarLabels(t).label}
          filters={
            <>
              <AffiliateShopScopeControl
                shops={shops}
                selected={shopIds}
                onChange={(next) => setDraft((current) => ({ ...current, shopIds: next }))}
              />
              <>
                <TkField
                  type="date"
                  width="sm"
                  label={t("ecommerce.affiliateAnalytics.startDate")}
                  value={draft.startDateGe}
                  onChange={(event) =>
                    setDraft((current) => ({ ...current, startDateGe: event.target.value }))
                  }
                />
                <TkField
                  type="date"
                  width="sm"
                  label={t("ecommerce.affiliateAnalytics.endDate")}
                  value={formatInputEndDate(draft.endDateLt)}
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      endDateLt: endDateLtFromInclusive(event.target.value),
                    }))
                  }
                />
              </>
              <TkChoiceSelect
                width="sm"
                label={t("ecommerce.affiliateAnalytics.granularity")}
                value={draft.granularity}
                options={GRANULARITIES.map((item) => ({
                  value: item,
                  label: t(`ecommerce.affiliateAnalytics.granularities.${item}`),
                }))}
                onChange={(value) =>
                  setDraft((current) => ({
                    ...current,
                    granularity: value as AffiliateGranularity,
                  }))
                }
              />
            </>
          }
          moreFilters={{
            label: filterBarLabels(t).more,
            activeCount: sortOrLimitSet,
            content: (
              <>
                <TkChoiceSelect
                  width="md"
                  label={t("ecommerce.affiliateAnalytics.explore.sort")}
                  value={draft.sortField}
                  options={[
                    { value: "", label: t("ecommerce.affiliateAnalytics.none") },
                    ...[...draft.dimensions, ...draft.metrics].map((field) => ({
                      value: field,
                      label: fieldLabel(field),
                    })),
                  ]}
                  onChange={(value) => setDraft((current) => ({ ...current, sortField: value }))}
                />
                <TkChoiceSelect
                  width="sm"
                  label={t("ecommerce.affiliateAnalytics.explore.direction")}
                  value={draft.sortDirection}
                  options={SORT_DIRECTIONS.map((direction) => ({
                    value: direction,
                    label: t(`ecommerce.affiliateAnalytics.explore.directions.${direction}`),
                  }))}
                  onChange={(value) =>
                    setDraft((current) => ({ ...current, sortDirection: value as "ASC" | "DESC" }))
                  }
                />
                <TkChoiceSelect
                  width="xs"
                  label={t("ecommerce.affiliateAnalytics.explore.limit")}
                  value={String(draft.limit)}
                  options={ROW_LIMITS.map((limit) => ({
                    value: String(limit),
                    label: String(limit),
                  }))}
                  onChange={(value) =>
                    setDraft((current) => ({ ...current, limit: Number(value) }))
                  }
                />
              </>
            ),
          }}
        />
        <TkPanelBody>
          <div className="affiliate-composer">
            <div className="affiliate-composer-grid">
              <TkFormGroup title={t("ecommerce.affiliateAnalytics.explore.metrics")}>
                <TkPanel variant="subtle" padding="none" className="affiliate-composer-list">
                  <TkPanelBody scroll padding="sm" className="affiliate-composer-choices">
                    {catalog?.metrics.map((metric) => (
                      <TkCheckbox
                        key={metric.id}
                        label={metricLabel(metric.id)}
                        title={metric.description ?? undefined}
                        checked={draft.metrics.includes(metric.id)}
                        onChange={() =>
                          setDraft((current) => ({
                            ...current,
                            metrics: current.metrics.includes(metric.id)
                              ? current.metrics.filter((item) => item !== metric.id)
                              : [...current.metrics, metric.id],
                          }))
                        }
                      />
                    ))}
                  </TkPanelBody>
                </TkPanel>
              </TkFormGroup>
              <TkFormGroup title={t("ecommerce.affiliateAnalytics.explore.groupBy")}>
                <TkCluster gap="md">
                  {GROUP_PRESETS.filter((preset) =>
                    preset.dimensions.every((dimension) =>
                      catalog?.dimensions.some((candidate) => candidate.id === dimension),
                    ),
                  ).map((preset) => {
                    const active = preset.dimensions.every((dimension) =>
                      draft.dimensions.includes(dimension),
                    );
                    const prospective = active
                      ? draft.dimensions.filter(
                          (dimension) => !preset.dimensions.includes(dimension as never),
                        )
                      : [...new Set([...draft.dimensions, ...preset.dimensions])];
                    const disabled =
                      !active &&
                      !isAffiliateGroupingLegal(
                        prospective,
                        draft.filters.map((filter) => filter.dimension),
                        groupingSets,
                      );
                    return (
                      <TkCheckbox
                        key={preset.key}
                        label={t(`ecommerce.affiliateAnalytics.groupPresets.${preset.key}`)}
                        checked={active}
                        disabled={disabled}
                        onChange={() => selectPreset(preset)}
                      />
                    );
                  })}
                </TkCluster>
                {!legal && (
                  <TkAlert tone="warning">
                    {t("ecommerce.affiliateAnalytics.explore.invalidGrouping")}
                  </TkAlert>
                )}
              </TkFormGroup>
              <TkFormGroup title={t("ecommerce.affiliateAnalytics.explore.filters")}>
                <div className="tk-v1-form-action-row tk-v1-form-action-row-wrap">
                  <TkChoiceSelect
                    width="full"
                    label={t("ecommerce.affiliateAnalytics.explore.filterDimension")}
                    hideLabel
                    value={filterDimension}
                    options={filterDimensionOptions}
                    onChange={setFilterDimension}
                  />
                  <TkChoiceSelect
                    width="full"
                    label={t("ecommerce.affiliateAnalytics.explore.filterOperator")}
                    hideLabel
                    value={filterOperator}
                    options={FILTER_OPERATORS.map((operator) => ({
                      value: operator,
                      label: t(`ecommerce.affiliateAnalytics.explore.operators.${operator}`),
                    }))}
                    onChange={(value) => setFilterOperator(value as "IN" | "NOT_IN")}
                  />
                </div>
                <div className="tk-v1-form-action-row tk-v1-form-action-row-wrap">
                  <TkField
                    type="search"
                    width="full"
                    label={t("ecommerce.affiliateAnalytics.explore.searchValues")}
                    hideLabel
                    value={filterSearch}
                    placeholder={t("ecommerce.affiliateAnalytics.explore.searchValues")}
                    onChange={(event) => setFilterSearch(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") void searchValues();
                    }}
                  />
                  <TkButton onClick={() => void searchValues()} disabled={valueState.loading}>
                    {t("ecommerce.affiliateAnalytics.search")}
                  </TkButton>
                </div>
                {/* Rendered only with results: as a bordered field, an empty frame
                    would show before the first search. */}
                {(valueState.data?.getEcommerceBiDimensionValues.items.length ?? 0) > 0 && (
                  <TkPanel
                    variant="subtle"
                    padding="none"
                    className="affiliate-value-results-frame"
                  >
                    <TkPanelBody scroll padding="sm">
                      <TkCluster>
                        {valueState.data?.getEcommerceBiDimensionValues.items.map((item) => (
                          <TkButton
                            size="sm"
                            key={item.value}
                            onClick={() => addFilter(item.value, item.label)}
                          >
                            {item.label}
                            {item.secondaryLabel && (
                              <TkText tone="muted" size="supporting">
                                {" "}
                                {item.secondaryLabel}
                              </TkText>
                            )}
                          </TkButton>
                        ))}
                      </TkCluster>
                    </TkPanelBody>
                  </TkPanel>
                )}
                <div className="tk-v1-form-action-row tk-v1-form-action-row-wrap">
                  <TkField
                    width="full"
                    label={t("ecommerce.affiliateAnalytics.explore.exactValue")}
                    hideLabel
                    value={manualFilterValue}
                    placeholder={t("ecommerce.affiliateAnalytics.explore.exactValue")}
                    onChange={(event) => setManualFilterValue(event.target.value)}
                  />
                  <TkButton onClick={() => addFilter(manualFilterValue)}>
                    {t("ecommerce.affiliateAnalytics.add")}
                  </TkButton>
                </div>
              </TkFormGroup>
            </div>

            {draft.filters.length > 0 && (
              <TkCluster>
                {draft.filters.map((filter) => (
                  <TkButton
                    size="sm"
                    key={filter.dimension}
                    onClick={() =>
                      setDraft((current) => ({
                        ...current,
                        filters: removeAffiliateFilter(current.filters, filter.dimension),
                      }))
                    }
                  >
                    {dimensionLabel(filter.dimension)}{" "}
                    {t(`ecommerce.affiliateAnalytics.explore.operators.${filter.operator}`)}{" "}
                    {filter.values.map((value) => filter.labels?.[value] ?? value).join(", ")} ×
                  </TkButton>
                ))}
              </TkCluster>
            )}
          </div>
        </TkPanelBody>
        <TkPanelFooter align="between">
          <TkText tone="muted" size="supporting">
            {resultChanged ? t("ecommerce.affiliateAnalytics.explore.notRun") : null}
          </TkText>
          <TkButton
            variant="primary"
            disabled={!legal || !draft.metrics.length || !shopIds.length || queryState.loading}
            onClick={() => void execute(activeDraft)}
          >
            {queryState.loading
              ? t("ecommerce.affiliateAnalytics.running")
              : t("ecommerce.affiliateAnalytics.run")}
          </TkButton>
        </TkPanelFooter>
      </TkPanel>

      {queryState.error && (
        <TkAlert
          tone="danger"
          title={t("ecommerce.affiliateAnalytics.errorTitle")}
          actions={
            <TkButton size="sm" onClick={() => void execute(activeDraft)}>
              {t("ecommerce.affiliateAnalytics.retry")}
            </TkButton>
          }
        >
          {queryState.error.message}
        </TkAlert>
      )}
      {result && executed && (
        <>
          <TkPanel as="section" padding="none" data-tutorial-id="affiliate-analytics-results">
            <TkPanelHeader
              headingLevel={2}
              title={datasetTitle(executed.datasetId)}
              description={`${executed.startDateGe} → ${formatInputEndDate(executed.endDateLt)} · ${t("ecommerce.affiliateAnalytics.explore.rows", { count: rows.length })}`}
              actions={
                <FreshnessBadge
                  label={t("ecommerce.affiliateAnalytics.materialized")}
                  freshness={result.freshness}
                />
              }
            />
          </TkPanel>
          {result.freshness?.warnings.map((warning) => (
            <TkAlert key={warning} tone="warning">
              {warning}
            </TkAlert>
          ))}
          <TkStatGrid minItemWidth="sm">
            {executed.metrics.slice(0, 6).map((metric) => (
              <ExploreKpi
                key={metric}
                label={metricLabel(metric)}
                value={summary[metric]}
                kind={
                  metric.includes("GMV") || metric.includes("COMMISSION")
                    ? "money"
                    : metric.includes("RATE") || metric.includes("COVERAGE")
                      ? "rate"
                      : "number"
                }
              />
            ))}
          </TkStatGrid>
          {executed.metrics.some(
            (metric) => metric.endsWith("_NATIVE") && summary[metric] == null,
          ) && (
            <TkAlert tone="warning">
              {t("ecommerce.affiliateAnalytics.explore.mixedCurrency")}
            </TkAlert>
          )}
          <TkPanel as="section" padding="none">
            <TkPanelHeader
              headingLevel={2}
              eyebrow={t("ecommerce.affiliateAnalytics.explore.visualization")}
              title={chartMetric ? metricLabel(chartMetric) : ""}
              actions={
                <TkSegmented
                  size="sm"
                  items={CHART_MODES.map((mode) => ({
                    id: mode,
                    label: t(`ecommerce.affiliateAnalytics.chartModes.${mode}`),
                  }))}
                  value={chartMode}
                  onChange={(value) => setChartMode(value as AffiliateChartMode)}
                  label={t("ecommerce.affiliateAnalytics.explore.visualization")}
                />
              }
            />
            {resolvedChartMode !== "TABLE" && (
              <TkPanelBody>
                <div className="affiliate-chart-large">
                  <ResponsiveContainer width="100%" height="100%">
                    {resolvedChartMode === "LINE" ? (
                      <LineChart
                        data={chartRows}
                        onClick={(state) => drillFromPayload(activeChartPayload(state))}
                      >
                        <CartesianGrid strokeDasharray="3 6" vertical={false} />
                        <XAxis
                          dataKey={
                            executed.dimensions.includes("DATE") ? "DATE" : categoryDimension
                          }
                        />
                        <YAxis
                          tickFormatter={(value) =>
                            formatNumber(Number(value), i18n.language, true)
                          }
                        />
                        <Tooltip />
                        <Line
                          type="monotone"
                          dataKey={chartMetric}
                          stroke={datasetColor}
                          strokeWidth={3}
                        />
                      </LineChart>
                    ) : (
                      <BarChart
                        data={
                          resolvedChartMode === "STACKED" && stackedChart
                            ? stackedChart.rows
                            : chartRows
                        }
                        layout="vertical"
                        onClick={(state) => drillFromPayload(activeChartPayload(state))}
                      >
                        <CartesianGrid strokeDasharray="3 6" horizontal={false} />
                        <XAxis type="number" />
                        <YAxis
                          type="category"
                          dataKey={
                            resolvedChartMode === "STACKED" && stackedChart
                              ? "category"
                              : categoryDimension
                          }
                          width={120}
                        />
                        <Tooltip />
                        <Legend formatter={tkChartLegendText} />
                        {resolvedChartMode === "STACKED" && stackedChart ? (
                          stackedChart.series.map((series, index) => (
                            <Bar
                              key={series.key}
                              dataKey={series.key}
                              name={series.label}
                              stackId="affiliate"
                              fill={
                                series.key === stackedChart.otherKey
                                  ? AFFILIATE_CHART_COLOR.other
                                  : tkChartSeriesColor(index)
                              }
                            />
                          ))
                        ) : (
                          <Bar dataKey={chartMetric} fill={datasetColor} />
                        )}
                      </BarChart>
                    )}
                  </ResponsiveContainer>
                </div>
              </TkPanelBody>
            )}
          </TkPanel>
          <TkPanel as="section" padding="none">
            <TkPanelHeader
              headingLevel={2}
              eyebrow={t("ecommerce.affiliateAnalytics.explore.detail")}
              title={t("ecommerce.affiliateAnalytics.explore.resultTable")}
            />
            {rows.length === 0 ? (
              <TkPanelBody>
                <TkEmptyState
                  title={t("ecommerce.affiliateAnalytics.noDataTitle")}
                  description={t("ecommerce.affiliateAnalytics.noDataBody")}
                />
              </TkPanelBody>
            ) : (
              <TkTableFrame variant="embedded" className="affiliate-table-scroll">
                <table>
                  <thead>
                    <tr>
                      {displayedColumns.map((column) => (
                        <th
                          key={column.key}
                          className={column.dimension ? undefined : "tk-v1-table-cell-numeric"}
                        >
                          <TkButton
                            variant="ghost"
                            size="sm"
                            title={
                              column.metric && RATE_COMPONENTS[column.metric]
                                ? t("ecommerce.affiliateAnalytics.explore.rateTooltip", {
                                    numerator: metricLabel(RATE_COMPONENTS[column.metric][0]),
                                    denominator: metricLabel(RATE_COMPONENTS[column.metric][1]),
                                  })
                                : undefined
                            }
                            onClick={() =>
                              setDraft((current) => ({
                                ...current,
                                sortField: column.key,
                                sortDirection:
                                  current.sortField === column.key &&
                                  current.sortDirection === "DESC"
                                    ? "ASC"
                                    : "DESC",
                              }))
                            }
                          >
                            {column.dimension
                              ? dimensionLabel(column.key)
                              : metricLabel(column.key)}
                          </TkButton>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row, rowIndex) => (
                      <tr key={rowIndex}>
                        {displayedColumns.map((column) => (
                          <td
                            key={column.key}
                            className={column.dimension ? undefined : "tk-v1-table-cell-numeric"}
                          >
                            {column.dimension &&
                            (row[column.key] != null ||
                              (column.key === "PRODUCT_NAME" && row.PRODUCT_ID != null)) ? (
                              <TkButton
                                variant="ghost"
                                size="sm"
                                className="affiliate-explore-cell-trigger"
                                onClick={() => {
                                  const missingProductName =
                                    column.key === "PRODUCT_NAME" && row[column.key] == null;
                                  const dimension = missingProductName
                                    ? "PRODUCT_ID"
                                    : column.dimension!;
                                  const value = String(
                                    missingProductName ? row.PRODUCT_ID : row[column.key],
                                  );
                                  const next = {
                                    ...executed,
                                    filters: upsertAffiliateFilter(executed.filters, {
                                      dimension,
                                      operator: "IN",
                                      values: [value],
                                      labels: { [value]: value },
                                    }),
                                  };
                                  setDraft(next);
                                  void execute(next);
                                }}
                              >
                                {column.key === "PRODUCT_NAME" ||
                                (column.key === "PRODUCT_ID" &&
                                  !displayedColumns.some((item) => item.key === "PRODUCT_NAME")) ? (
                                  <ProductTableCell
                                    title={
                                      row.PRODUCT_NAME == null ? null : String(row.PRODUCT_NAME)
                                    }
                                    imageUrl={
                                      row.PRODUCT_IMAGE_URL == null
                                        ? null
                                        : String(row.PRODUCT_IMAGE_URL)
                                    }
                                    skus={
                                      row.PRODUCT_SELLER_SKU == null
                                        ? []
                                        : [String(row.PRODUCT_SELLER_SKU)]
                                    }
                                    extraSkuCount={Math.max(
                                      0,
                                      Number(row.PRODUCT_SELLER_SKU_COUNT ?? 0) - 1,
                                    )}
                                    skuLabel={t("ecommerce.affiliateCampaign.skuLabel")}
                                    productId={
                                      row.PRODUCT_ID == null
                                        ? row.PRODUCT_REF_ID == null
                                          ? null
                                          : String(row.PRODUCT_REF_ID)
                                        : String(row.PRODUCT_ID)
                                    }
                                    productIdLabel={t("ecommerce.affiliateCampaign.productIdLabel")}
                                  />
                                ) : (
                                  String(row[column.key])
                                )}
                              </TkButton>
                            ) : (
                              metricDisplay(
                                row[column.key] == null ? null : numberValue(row[column.key]),
                                column.key,
                                i18n.language,
                              )
                            )}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </TkTableFrame>
            )}
            <LoadedListBackToTop enabled={loadedMore} />
            {result.pageInfo.hasMore && (
              <TkPanelFooter align="end">
                <TkButton
                  size="sm"
                  disabled={queryState.loading}
                  onClick={() => void execute(executed, true)}
                >
                  {t("ecommerce.affiliateAnalytics.loadMore")}
                </TkButton>
              </TkPanelFooter>
            )}
          </TkPanel>
        </>
      )}
    </div>
  );
}
