import { useTranslation } from "react-i18next";

import { GQL } from "@rivonclaw/core";

import { TkMetric, TkStatGrid } from "../../../components/design-system/index.js";

import { AffiliateCampaignOutreachQuotaCard } from "../components/AffiliateCampaignOutreachQuotaCard.js";
import { AffiliateCampaignStallDiagnosis } from "../components/AffiliateCampaignStallDiagnosis.js";
import { hasStallProblem, weeklyQuotaHoldsBack } from "../affiliate-campaign-quota.js";

import {
  campaignRatioValue,
  campaignTodayReachoutSupportingText,
  formatDateTime,
  isTerminalCampaignStatus,
} from "../affiliate-campaign-view.js";
import { CampaignFunnel } from "../components/AffiliateCampaignFunnel.js";

import type { AffiliateCampaignWizard } from "../hooks/useAffiliateCampaignWizard.js";
import type { CampaignDetail } from "../hooks/useCampaignDetail.js";

export function CampaignDetailStats({
  selectedCampaign,
  detail,
  openEdit,
}: {
  selectedCampaign: GQL.AffiliateCampaign;
  detail: CampaignDetail;
  openEdit: AffiliateCampaignWizard["openEdit"];
}) {
  const { t } = useTranslation();
  const {
    latestExecution,
    deliveryRetryReasons,
    quotaStatus,
    summary,
    quotaStatusQuery,
    screeningQuery,
    showSentCreators,
  } = detail;
  return (
    <>
      <TkStatGrid>
        <TkMetric
          label={t("ecommerce.affiliateCampaign.campaignTodayReachout")}
          value={campaignRatioValue(
            latestExecution?.counters.sent ?? 0,
            latestExecution?.effectiveTarget ?? selectedCampaign.dailyOutreachTarget,
            t("ecommerce.affiliateCampaign.todayTargetUnit"),
          )}
          note={campaignTodayReachoutSupportingText(
            latestExecution,
            selectedCampaign.dailyOutreachTarget,
            selectedCampaign.outreachPacingMode,
            t,
            deliveryRetryReasons.length > 0,
          )}
          delta={
            quotaStatus && hasStallProblem(quotaStatus.checks)
              ? t("ecommerce.affiliateCampaign.quota.diagnosis.todayShort")
              : undefined
          }
          deltaTone="warning"
        />
        <TkMetric
          label={t("ecommerce.affiliateCampaign.campaignLifetimeReachout")}
          value={campaignRatioValue(
            summary?.lifetimeReachedOut ?? 0,
            summary?.activeDayCount ?? 0,
            t("ecommerce.affiliateCampaign.activeDaysUnit"),
          )}
          note={t("ecommerce.affiliateCampaign.lifetimeReachoutDescription")}
        />
        <TkMetric
          label={t("ecommerce.affiliateCampaign.shopTodayReachout")}
          value={campaignRatioValue(
            summary?.shopDailyCapacity?.countedOutreachCount ?? 0,
            summary?.shopDailyCapacity?.effectiveDailyLimit ?? null,
            t("ecommerce.affiliateCampaign.shopCapacityUnit"),
          )}
          note={
            summary?.shopDailyCapacity?.effectiveDailyLimit == null
              ? t("ecommerce.affiliateCampaign.dailyCreatorOutreachLimitRequired")
              : summary.shopDailyCapacity?.circuitOpenUntil
                ? t("ecommerce.affiliateCampaign.shopCircuitUntil", {
                    time: formatDateTime(summary.shopDailyCapacity.circuitOpenUntil),
                  })
                : t("ecommerce.affiliateCampaign.shopCapacityRemaining", {
                    count: summary.shopDailyCapacity?.remainingOutreachCapacity ?? 0,
                  })
          }
        />
      </TkStatGrid>
      <AffiliateCampaignStallDiagnosis
        data={quotaStatus}
        loading={quotaStatusQuery.loading}
        failed={Boolean(quotaStatusQuery.error)}
        nowMs={Date.now()}
        canEdit={!isTerminalCampaignStatus(selectedCampaign.status)}
        lowYieldNoticeShown={selectedCampaign.searchYield.needsAttention}
        onEdit={() => openEdit(selectedCampaign, 2)}
      />
      {quotaStatus && (
        <AffiliateCampaignOutreachQuotaCard
          quota={quotaStatus.quota}
          timeZone={quotaStatus.timeZone}
        />
      )}

      <CampaignFunnel
        screeningBreakdown={
          screeningQuery.error
            ? undefined
            : screeningQuery.data?.affiliateCampaignScreeningBreakdown
        }
        screeningUnavailable={Boolean(screeningQuery.error)}
        counters={summary?.counters}
        selectionStrategy={latestExecution?.selectionStrategy}
        counterSchemaVersion={latestExecution?.counterSchemaVersion ?? 3}
        deliveryFailureReasons={summary?.deliveryFailureReasons ?? []}
        weeklyQuotaMayBeFull={quotaStatus ? weeklyQuotaHoldsBack(quotaStatus.checks) : false}
        searchPlanCount={latestExecution?.searchPlanExecutions?.length ?? 0}
        onOpenSentCreators={showSentCreators}
        t={t}
      />
    </>
  );
}
