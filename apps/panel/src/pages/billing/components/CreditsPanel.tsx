import { useTranslation } from "react-i18next";
import { observer } from "mobx-react-lite";
import {
  TkAlert,
  TkButton,
  TkMetric,
  TkPanel,
  TkPanelBody,
  TkPanelHeader,
  TkSegmentedMeter,
  type TkMeterSeries,
} from "../../../components/design-system/index.js";
import { useEntityStore } from "../../../store/EntityStoreProvider.js";
import {
  CREDIT_BUCKETS,
  creditLevel,
  creditsByBucket,
  formatCredits,
  type CreditBucket,
} from "../../../lib/copilot-plan.js";
import { formatLocalizedDate } from "../../../lib/format-datetime.js";
import "../billing-plan.css";

const BUCKET_SERIES: Record<CreditBucket, TkMeterSeries> = {
  customerService: 1,
  affiliate: 2,
  other: 3,
};

interface CreditsPanelProps {
  /** The signed-in user may upgrade, so a warning offers the way to do it. */
  canUpgrade: boolean;
  onUpgrade: () => void;
}

/** This month's credits: used and remaining, by category, with a warning before and at zero. */
export const CreditsPanel = observer(function CreditsPanel({
  canUpgrade,
  onUpgrade,
}: CreditsPanelProps) {
  const { t, i18n } = useTranslation();
  const entityStore = useEntityStore();
  const status = entityStore.copilotPlan.accountStatus;
  if (!status) return null;

  const locale = i18n.language;
  const credits = status.credits;
  const level = creditLevel(credits);
  const used = formatCredits(Math.max(0, credits.usedCredits), locale);
  const remaining = formatCredits(Math.max(0, credits.remainingCredits), locale);
  const allowance = formatCredits(credits.allowanceCredits, locale);
  const resetDate = formatLocalizedDate(credits.periodEnd, locale);
  const byBucket = creditsByBucket(credits.usageByCategory);

  const upgradeAction =
    canUpgrade ? (
      <TkButton variant="secondary" size="sm" onClick={onUpgrade}>
        {t("copilotPlan.credits.upgradeAction")}
      </TkButton>
    ) : undefined;

  return (
    <TkPanel
      as="section"
      padding="none"
      clip
      data-tutorial-id="billing-credits"
      aria-label={t("copilotPlan.credits.title")}
    >
      <TkPanelHeader
        title={t("copilotPlan.credits.title")}
        description={t("copilotPlan.credits.resetsOn", { date: resetDate })}
      />
      <TkPanelBody>
        <div className="billing-plan-stack">
          {level === "exhausted" && (
            <TkAlert
              tone="danger"
              title={t("copilotPlan.credits.exhaustedTitle")}
              actions={upgradeAction}
            >
              {t("copilotPlan.credits.exhaustedBody", { date: resetDate })}
            </TkAlert>
          )}
          {level === "low" && (
            <TkAlert
              tone="warning"
              title={t("copilotPlan.credits.lowTitle")}
              actions={upgradeAction}
            >
              {t("copilotPlan.credits.lowBody", { remaining, allowance, date: resetDate })}
            </TkAlert>
          )}
          <div className="billing-plan-facts">
            <TkMetric label={t("copilotPlan.credits.used")} value={used} />
            <TkMetric label={t("copilotPlan.credits.remaining")} value={remaining} />
            <TkMetric label={t("copilotPlan.current.creditsPerMonth")} value={allowance} />
          </div>
          <TkSegmentedMeter
            label={t("copilotPlan.credits.meterLabel")}
            total={credits.allowanceCredits}
            valueText={t("copilotPlan.credits.meterText", { used, allowance })}
            state={level === "exhausted" ? "danger" : level === "low" ? "warning" : "normal"}
            segments={CREDIT_BUCKETS.map((bucket) => ({
              id: bucket,
              label: t(`copilotPlan.credits.categories.${bucket}`),
              value: byBucket[bucket],
              valueLabel: formatCredits(byBucket[bucket], locale),
              series: BUCKET_SERIES[bucket],
            }))}
          />
        </div>
      </TkPanelBody>
    </TkPanel>
  );
});
