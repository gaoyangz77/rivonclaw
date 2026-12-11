import { campaignDeliveryFailureBreakdown, formatNumber } from "../affiliate-campaign-view.js";

import { GQL } from "@rivonclaw/core";

import {
  TkDisclosure,
  TkFormStack,
  TkFunnel,
  TkFunnelFacts,
  TkFunnelStage,
  TkPanel,
  TkPanelBody,
  TkPanelHeader,
  TkText,
  type TkFunnelTone,
} from "../../../components/design-system/index.js";

import { AffiliateMetricLabel } from "./AffiliateMetricLabel.js";

export function campaignScreeningPassRate(
  qualified: number | null,
  rejected: number | null,
): number | null {
  if (qualified == null || rejected == null || qualified + rejected === 0) return null;
  return (qualified / (qualified + rejected)) * 100;
}

export function CampaignFunnel({
  counters,
  screeningBreakdown,
  screeningUnavailable = false,
  selectionStrategy,
  counterSchemaVersion,
  deliveryFailureReasons,
  weeklyQuotaMayBeFull = false,
  searchPlanCount,
  onOpenSentCreators,
  t,
}: {
  counters?: GQL.AffiliateCampaignExecutionCounters;
  screeningBreakdown?: GQL.AffiliateCampaignScreeningBreakdown;
  screeningUnavailable?: boolean;
  selectionStrategy?: GQL.AffiliateCampaignSelectionStrategy;
  counterSchemaVersion: number;
  deliveryFailureReasons: GQL.AffiliateCampaignDeliveryFailureReason[];
  /** The diagnosis says this week's TikTok quota probably refuses creators (ADR-162). */
  weeklyQuotaMayBeFull?: boolean;
  searchPlanCount: number;
  onOpenSentCreators: () => void;
  t: (key: string, options?: Record<string, unknown>) => string;
}) {
  const legacyUnrecorded = counterSchemaVersion < 2;
  const matched = campaignFunnelCounterValue({
    counterSchemaVersion,
    introducedInVersion: 2,
    value: counters?.matched ?? 0,
  });
  const duplicate = matched == null ? null : Math.max(0, (counters?.scanned ?? 0) - matched);
  const protectedCount = campaignFunnelCounterValue({
    counterSchemaVersion,
    introducedInVersion: 2,
    value: counters?.protected ?? 0,
  });
  const outreachPolicyCount = campaignFunnelCounterValue({
    counterSchemaVersion,
    introducedInVersion: 2,
    value: counters?.outreachPolicyBlocked ?? 0,
  });
  const qualificationCount = campaignFunnelCounterValue({
    counterSchemaVersion,
    introducedInVersion: 2,
    value: counters?.qualificationFailed ?? 0,
  });
  const qualifiedCount = campaignFunnelCounterValue({
    counterSchemaVersion,
    introducedInVersion: 2,
    value: counters?.qualified ?? 0,
  });
  const passRate = campaignScreeningPassRate(qualifiedCount, qualificationCount);
  const ineligibleValues = [duplicate, protectedCount, outreachPolicyCount];
  const ineligibleTotal = ineligibleValues.some((value) => value == null)
    ? null
    : ineligibleValues.reduce<number>((sum, value) => sum + (value ?? 0), 0);
  const failureBreakdown = campaignDeliveryFailureBreakdown(
    deliveryFailureReasons,
    counters?.failed ?? 0,
  );
  const creatorListMode = selectionStrategy === GQL.AffiliateCampaignSelectionStrategy.CreatorList;
  // Neither mode runs a model, so there is no AI rejection to report.
  const marketplaceRulesMode =
    creatorListMode ||
    selectionStrategy === GQL.AffiliateCampaignSelectionStrategy.MarketplaceRules;
  const aiRejectedCount = marketplaceRulesMode ? 0 : (screeningBreakdown?.aiRejectedCount ?? null);
  const aiMode = selectionStrategy === GQL.AffiliateCampaignSelectionStrategy.AiPreApproval;
  const screeningModeTitle =
    selectionStrategy === GQL.AffiliateCampaignSelectionStrategy.AiPreApproval
      ? "aiMode"
      : selectionStrategy === GQL.AffiliateCampaignSelectionStrategy.MarketplaceRules
        ? "rulesMode"
        : "modeUnknown";
  return (
    <TkPanel as="section" padding="none">
      <TkPanelHeader
        eyebrow={t("ecommerce.affiliateCampaign.todayFunnel")}
        title={t("ecommerce.affiliateCampaign.discoveryToInvitation")}
        description={t("ecommerce.affiliateCampaign.funnelDescription")}
      />
      <TkPanelBody>
        <TkFormStack>
          {legacyUnrecorded && (
            <TkText as="p" tone="muted" size="supporting">
              {t("ecommerce.affiliateCampaign.legacyFunnelPartial")}
            </TkText>
          )}
          <TkFunnel
            steps={[
              <CampaignFunnelStage
                key="scanned"
                index="01"
                label={t("ecommerce.affiliateCampaign.funnel.scannedToday")}
                value={counters?.scanned ?? 0}
                tone="neutral"
                note={t("ecommerce.affiliateCampaign.searchConditionsUsedToday", {
                  count: searchPlanCount,
                })}
              />,
              <CampaignFunnelStage
                key="passed"
                index="02"
                label={t("ecommerce.affiliateCampaign.screening.passed")}
                value={qualifiedCount}
                tone="primary"
                details={[
                  {
                    label: t("ecommerce.affiliateCampaign.screening.evaluated"),
                    value: counters?.evaluated ?? 0,
                    tooltip: t("ecommerce.affiliateCampaign.screening.evaluatedHint"),
                  },
                  {
                    label: t("ecommerce.affiliateCampaign.screening.passRate"),
                    value: passRate,
                    suffix: "%",
                    tooltip: t("ecommerce.affiliateCampaign.screening.rateHint"),
                  },
                ]}
              />,
              <CampaignFunnelStage
                key="scheduled"
                index="03"
                label={t("ecommerce.affiliateCampaign.funnel.scheduledToday")}
                value={counters?.scheduled ?? 0}
                tone="primary"
                note={t("ecommerce.affiliateCampaign.funnelTooltip.scheduled")}
              />,
              <CampaignFunnelStage
                key="sent"
                index="04"
                label={t("ecommerce.affiliateCampaign.funnel.targetInvitationsSent")}
                value={counters?.sent ?? 0}
                tone="success"
                note={t("ecommerce.affiliateCampaign.funnelTooltip.sent")}
                actionLabel={t("ecommerce.affiliateCampaign.openSentCreators")}
                onActivate={onOpenSentCreators}
              />,
            ]}
            branches={[
              {
                id: "filtered",
                under: 0,
                stage: (
                  <CampaignFunnelStage
                    branch
                    index="01A"
                    label={t("ecommerce.affiliateCampaign.screening.beforeScreening")}
                    value={ineligibleTotal}
                    tone="warning"
                    details={[
                      {
                        label: t("ecommerce.affiliateCampaign.funnel.duplicate"),
                        value: duplicate,
                        tooltip: t("ecommerce.affiliateCampaign.funnelTooltip.duplicate"),
                      },
                      {
                        label: t("ecommerce.affiliateCampaign.funnel.protected"),
                        value: protectedCount,
                        tooltip: t("ecommerce.affiliateCampaign.funnelTooltip.protected"),
                      },
                      {
                        label: t("ecommerce.affiliateCampaign.funnel.outreachPolicyBlocked"),
                        value: outreachPolicyCount,
                        tooltip: t(
                          "ecommerce.affiliateCampaign.funnelTooltip.outreachPolicyBlocked",
                        ),
                      },
                    ]}
                    collapsibleDetails
                    detailsLabel={t("ecommerce.affiliateCampaign.viewBreakdown")}
                  />
                ),
              },
              {
                id: "screened",
                under: 1,
                emphasized: true,
                stage: (
                  <CampaignFunnelStage
                    branch
                    index="02A"
                    label={t("ecommerce.affiliateCampaign.screening.aiFiltered")}
                    labelTooltip={t("ecommerce.affiliateCampaign.screening.aiModeTooltip")}
                    value={aiRejectedCount}
                    tone="warning"
                    note={
                      marketplaceRulesMode
                        ? t("ecommerce.affiliateCampaign.screening.marketplaceModeZero")
                        : undefined
                    }
                    details={
                      !marketplaceRulesMode
                        ? [
                            {
                              label: t("ecommerce.affiliateCampaign.screening.otherFiltered"),
                              value: screeningBreakdown?.otherRejectedCount ?? null,
                              tooltip: t("ecommerce.affiliateCampaign.screening.breakdownHint"),
                            },
                            ...(screeningBreakdown?.unattributedRejectedCount
                              ? [
                                  {
                                    label: t("ecommerce.affiliateCampaign.screening.unattributed"),
                                    value: screeningBreakdown.unattributedRejectedCount,
                                    tooltip: t(
                                      "ecommerce.affiliateCampaign.screening.breakdownHint",
                                    ),
                                  },
                                ]
                              : []),
                          ]
                        : []
                    }
                  />
                ),
              },
              {
                id: "failed",
                under: 2,
                stage: (
                  <CampaignFunnelStage
                    branch
                    index="03A"
                    label={t("ecommerce.affiliateCampaign.funnel.deliveryFailed")}
                    value={counters?.failed ?? 0}
                    tone="danger"
                    details={failureBreakdown.map((reason) => ({
                      label: t(`ecommerce.affiliateCampaign.deliveryFailure.${reason.category}`),
                      value: reason.count,
                      tooltip: t(
                        `ecommerce.affiliateCampaign.deliveryFailureTooltip.${reason.category}`,
                      ),
                    }))}
                    emptyNote={t("ecommerce.affiliateCampaign.noDeliveryFailuresToday")}
                    hint={
                      weeklyQuotaMayBeFull
                        ? t("ecommerce.affiliateCampaign.quota.funnelRejectedHint")
                        : undefined
                    }
                    collapsibleDetails
                    detailsLabel={t("ecommerce.affiliateCampaign.viewBreakdown")}
                  />
                ),
              },
            ]}
          />
          <TkPanel variant="subtle" padding="md">
            <TkFormStack gap="sm">
              <TkText strong>
                {creatorListMode
                  ? t("ecommerce.affiliateCampaign.creatorList.strategyTitle")
                  : t(`ecommerce.affiliateCampaign.screening.${screeningModeTitle}`)}
              </TkText>
              <TkText as="p" tone="secondary" size="supporting" measure>
                {creatorListMode
                  ? t("ecommerce.affiliateCampaign.creatorList.screeningHint")
                  : t(`ecommerce.affiliateCampaign.screening.${aiMode ? "aiHint" : "rulesHint"}`)}
              </TkText>
              <TkText as="p" tone="secondary" size="supporting" measure>
                {t(
                  `ecommerce.affiliateCampaign.screening.${screeningUnavailable && !marketplaceRulesMode ? "unavailable" : "breakdownHint"}`,
                )}
              </TkText>
              <TkText as="p" tone="secondary" size="supporting" measure>
                {t("ecommerce.affiliateCampaign.screening.scopeHint")}
              </TkText>
            </TkFormStack>
          </TkPanel>
        </TkFormStack>
      </TkPanelBody>
    </TkPanel>
  );
}

export type CampaignFunnelDetail = {
  label: string;
  value: number | null;
  tooltip: string;
  suffix?: "%";
};

export function CampaignFunnelStage({
  index,
  label,
  labelTooltip,
  value,
  tone,
  branch = false,
  details = [],
  note,
  emptyNote,
  hint,
  collapsibleDetails = false,
  detailsLabel,
  actionLabel,
  onActivate,
}: {
  index: string;
  label: string;
  labelTooltip?: string;
  value: number | null;
  tone: TkFunnelTone;
  branch?: boolean;
  details?: CampaignFunnelDetail[];
  note?: string;
  emptyNote?: string;
  /** A caution under the stage whatever its details are. */
  hint?: string;
  collapsibleDetails?: boolean;
  detailsLabel?: string;
  /** With `onActivate`, the whole stage becomes a button labelled by this text. */
  actionLabel?: string;
  onActivate?: () => void;
}) {
  const facts = details.length > 0 && (
    <TkFunnelFacts
      items={details.map((detail) => ({
        id: detail.label,
        label: <AffiliateMetricLabel label={detail.label} tooltip={detail.tooltip} />,
        value:
          detail.value == null
            ? "—"
            : detail.suffix === "%"
              ? `${detail.value.toFixed(1)}%`
              : formatNumber(detail.value),
      }))}
    />
  );
  return (
    <TkFunnelStage
      marker={index}
      label={labelTooltip ? <AffiliateMetricLabel label={label} tooltip={labelTooltip} /> : label}
      value={value == null ? "—" : formatNumber(value)}
      tone={tone}
      size={branch ? "branch" : "main"}
      actionLabel={actionLabel}
      onActivate={onActivate}
    >
      {details.length > 0 && collapsibleDetails ? (
        <TkDisclosure label={detailsLabel ?? ""}>{facts}</TkDisclosure>
      ) : details.length > 0 ? (
        facts
      ) : note || emptyNote ? (
        <p>{note ?? emptyNote}</p>
      ) : null}
      {hint && (
        <TkText as="p" tone="secondary" size="supporting">
          {hint}
        </TkText>
      )}
    </TkFunnelStage>
  );
}

export function campaignFunnelCounterValue(input: {
  counterSchemaVersion: number;
  value: number;
  introducedInVersion?: number;
}): number | null {
  return input.counterSchemaVersion < (input.introducedInVersion ?? 1) ? null : input.value;
}
