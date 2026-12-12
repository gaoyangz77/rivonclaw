import type { GQL } from "@rivonclaw/core";
import { useTranslation } from "react-i18next";
import { TkInfoTip, TkText, TkHoverTip } from "../../../components/design-system/index.js";
import { formatShortDateTime } from "../../../lib/format-datetime.js";

type Metrics = Pick<
  GQL.AffiliateWorkbenchSampleRow,
  | "creatorGmv"
  | "creatorPostRate"
  | "creatorAverageVideoViews"
  | "creatorUnitsSold"
  | "creatorPerformanceMarket"
  | "creatorPerformanceObservedAt"
>;

const KEY = "ecommerce.affiliateWorkspace.workbench.";
const METRIC_LABEL_KEYS = ["metricGmv", "metricPostRate", "metricViews", "metricUnits"] as const;

/**
 * The header cells of the creator performance columns (README 6.19, table): each metric is its own
 * compared-number column with its name in the header, never repeated in every cell.
 */
export function AffiliateWorkbenchCreatorMetricHeaders() {
  const { t } = useTranslation();
  return (
    <>
      {METRIC_LABEL_KEYS.map((label, index) => (
        <th key={label} className="tk-v1-table-cell-numeric tk-v1-table-cell-shrink">
          {t(`${KEY}${label}`)}
          {index === 0 ? (
            <>
              {" "}
              <TkInfoTip label={t(`${KEY}creatorMetricsHint`)} />
            </>
          ) : null}
        </th>
      ))}
    </>
  );
}

/** The four data cells under {@link AffiliateWorkbenchCreatorMetricHeaders}. */
export function AffiliateWorkbenchCreatorMetricCells({ row }: { row: Metrics }) {
  const { t, i18n } = useTranslation();
  const count = (value: number | null | undefined) =>
    value == null
      ? "—"
      : new Intl.NumberFormat(i18n.language, {
          notation: "compact",
          maximumFractionDigits: 1,
        }).format(value);
  const money = (value: number) =>
    new Intl.NumberFormat(
      i18n.language,
      row.creatorGmv?.currency
        ? { style: "currency", currency: row.creatorGmv.currency, maximumFractionDigits: 0 }
        : { notation: "compact", maximumFractionDigits: 1 },
    ).format(value);
  const gmv = row.creatorGmv;
  const amount =
    gmv?.amount != null
      ? money(gmv.amount)
      : gmv?.minimumAmount != null && gmv.maximumAmount != null
        ? `${money(gmv.minimumAmount)}–${money(gmv.maximumAmount)}`
        : "—";
  const windowKey =
    gmv?.window === "LAST_30_DAYS"
      ? "metricWindow30"
      : gmv?.window === "LAST_90_DAYS"
        ? "metricWindow90"
        : gmv?.window === "LIFETIME"
          ? "metricWindowLifetime"
          : "metricWindowUnknown";
  const postRate =
    row.creatorPostRate == null
      ? "—"
      : new Intl.NumberFormat(i18n.language, {
          style: "percent",
          maximumFractionDigits: 1,
        }).format(row.creatorPostRate);
  // Where and when the numbers were read, on hover of any of the four cells.
  const source = row.creatorPerformanceObservedAt
    ? `${row.creatorPerformanceMarket ?? ""} · ${formatShortDateTime(row.creatorPerformanceObservedAt, i18n.language)}`
    : undefined;
  return (
    <>
      <TkHoverTip as="td"
        className="tk-v1-table-cell-numeric tk-v1-table-cell-shrink affiliate-workbench-metric-gmv"
        label={source}
      >
        {amount}
        {gmv ? (
          <TkText as="div" tone="muted" size="supporting">
            {t(`${KEY}${windowKey}`)}
          </TkText>
        ) : null}
      </TkHoverTip>
      <TkHoverTip as="td" className="tk-v1-table-cell-numeric tk-v1-table-cell-shrink" label={source}>
        {postRate}
      </TkHoverTip>
      <TkHoverTip as="td" className="tk-v1-table-cell-numeric tk-v1-table-cell-shrink" label={source}>
        {count(row.creatorAverageVideoViews)}
      </TkHoverTip>
      <TkHoverTip as="td" className="tk-v1-table-cell-numeric tk-v1-table-cell-shrink" label={source}>
        {count(row.creatorUnitsSold)}
      </TkHoverTip>
    </>
  );
}
