import { useTranslation } from "react-i18next";
import type { GQL } from "@rivonclaw/core";
import { TkMetric, TkStatGrid } from "../../../components/design-system/index.js";
import { PROGRESS_KEY, PROGRESS_STEPS, formatPartnerMoney, reachedCounts } from "../partner-utils.js";

/** The agent's numbers: customers who reached each step, plans ending soon, commission per currency. */
export function PartnerStats({ summary }: { summary: GQL.AgentCommissionSummary }) {
  const { t, i18n } = useTranslation();
  const count = new Intl.NumberFormat(i18n.language);
  const reached = reachedCounts(summary.counts);
  return (
    <TkStatGrid minItemWidth="xs" role="group" aria-label={t("partner.title")}>
      {PROGRESS_STEPS.map((step) => (
        <TkMetric
          key={step}
          label={t(`partner.metrics.${PROGRESS_KEY[step]}`)}
          labelInfo={t(`partner.metricTips.${PROGRESS_KEY[step]}`)}
          value={count.format(reached[step])}
        />
      ))}
      <TkMetric
        label={t("partner.metrics.endingSoon")}
        labelInfo={t("partner.metricTips.endingSoon")}
        value={count.format(summary.counts.endingWithin30Days)}
      />
      <TkMetric
        label={t("partner.metrics.commission")}
        labelInfo={t("partner.metricTips.commission")}
        value={
          summary.byCurrency.length === 0 ? (
            "—"
          ) : (
            <span className="partner-stacked">
              {summary.byCurrency.map((total) => (
                <span key={total.currency}>
                  {formatPartnerMoney(total.netMinor, total.currency, i18n.language)}
                </span>
              ))}
            </span>
          )
        }
      />
    </TkStatGrid>
  );
}
