import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import {
  TkAlert,
  TkButton,
  TkEmptyState,
  TkLoadingState,
  TkMetric,
  TkPanel,
  TkPanelBody,
  TkPanelHeader,
  TkSection,
  TkTableFrame,
} from "../../../components/design-system/index.js";

/**
 * One number in a section's stat grid. No period comparison exists on this page.
 *
 * `basis` is what the figure was computed over — shop count and coverage start.
 * Server-side figures span the whole window and the whole selected scope, and
 * the boundary layer only changes what is PLOTTED. A rate shown next to a
 * truncated chart would otherwise read as if it shared the chart's basis, so
 * it stays a line of the card, after the hint.
 */
export function AffiliateMetric({
  label,
  value,
  hint,
  basis,
}: {
  label: string;
  value: string;
  hint?: string;
  basis?: string;
}) {
  const note = [hint, basis].filter(Boolean).join(" ");
  return <TkMetric label={label} value={value} note={note || undefined} />;
}

/**
 * A numbered Overview section. Every section states its own cohort time axis
 * as its description, because the three axes are not interchangeable and a
 * reader who assumes one axis for all three will misread two of them.
 */
export function AffiliateSection({
  title,
  axis,
  children,
  ...props
}: {
  title: string;
  axis: string;
  children: ReactNode;
  "data-tutorial-id"?: string;
}) {
  return (
    <TkSection headingLevel={2} title={title} description={axis} {...props}>
      <div className="affiliate-section-stack">{children}</div>
    </TkSection>
  );
}

/**
 * A chart in a card of its own: the title and the reading note in the header,
 * then the plot and an optional coverage strip.
 */
export function AffiliateChartCard({
  title,
  note,
  band,
  height = "medium",
  children,
}: {
  title: string;
  note?: string;
  /**
   * Coverage strip, rendered directly beneath a date-axis chart so its
   * staircase lines up with the x-axis it qualifies. Charts on a non-date axis
   * (age buckets, lag days, horizons) carry none — coverage is a statement
   * about calendar days.
   */
  band?: ReactNode;
  height?: "medium" | "tall";
  children: ReactNode;
}) {
  return (
    <TkPanel as="article" padding="none" className="affiliate-chart-card">
      <TkPanelHeader headingLevel={4} title={title} description={note} />
      <TkPanelBody>
        <div className={height === "tall" ? "affiliate-chart-large" : "affiliate-chart-medium"}>
          {children}
        </div>
        {band}
      </TkPanelBody>
    </TkPanel>
  );
}

/**
 * The decision-origin matrix of a section: one row per figure, one column per
 * origin. The columns follow the origins the producer sent, so the header and
 * every row take them from the same list.
 */
export function AffiliateOriginTable({
  title,
  description,
  originLabels,
  rows,
  metricHeader,
}: {
  title: string;
  description: string;
  originLabels: string[];
  rows: Array<{ key: string; label: string; cells: string[] }>;
  metricHeader: string;
}) {
  return (
    <TkPanel as="section" padding="none">
      <TkPanelHeader headingLevel={4} title={title} description={description} />
      <TkTableFrame variant="embedded">
        <table aria-label={title}>
          <thead>
            <tr>
              <th scope="col">{metricHeader}</th>
              {originLabels.map((label) => (
                <th key={label} scope="col" className="tk-v1-table-cell-numeric">
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.key}>
                <th scope="row">{row.label}</th>
                {row.cells.map((cell, index) => (
                  <td key={originLabels[index]} className="tk-v1-table-cell-numeric">
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </TkTableFrame>
    </TkPanel>
  );
}

/**
 * Non-content state for a single section. Each cohort section is its own root
 * query, so one failing or absent section must not blank the other two.
 */
export function AffiliateSectionState({
  loading,
  error,
  onRetry,
}: {
  loading: boolean;
  error?: Error;
  onRetry: () => void;
}) {
  const { t } = useTranslation();

  if (error) {
    return (
      <TkAlert
        tone="danger"
        title={t("ecommerce.affiliateAnalytics.sectionErrorTitle")}
        actions={
          <TkButton size="sm" onClick={onRetry}>
            {t("ecommerce.affiliateAnalytics.retry")}
          </TkButton>
        }
      >
        {error.message}
      </TkAlert>
    );
  }

  if (loading) {
    return (
      <TkPanel>
        <TkLoadingState size="inline" label={t("ecommerce.affiliateAnalytics.loading")} />
      </TkPanel>
    );
  }

  return (
    <TkPanel>
      <TkEmptyState
        title={t("ecommerce.affiliateAnalytics.sectionUnavailableTitle")}
        description={t("ecommerce.affiliateAnalytics.sectionUnavailableBody")}
      />
    </TkPanel>
  );
}
