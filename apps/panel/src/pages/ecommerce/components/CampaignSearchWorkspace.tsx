import { ArrowLeft, ArrowRight } from "lucide-react";

import { useTranslation } from "react-i18next";

import { GQL } from "@rivonclaw/core";

import { LoadingSpinner } from "../../../components/LoadingSpinner.js";

import { filterBarLabels } from "../../../lib/pattern-labels.js";
import {
  TkAlert,
  TkBadge,
  TkButton,
  TkCellStack,
  TkCheckbox,
  TkEmptyState,
  TkFilterBar,
  TkInteractiveTableRow,
  TkPanel,
  TkPanelBody,
  TkPanelHeader,
  TkSlidePanes,
  TkTableFrame,
  TkText,
} from "../../../components/design-system/index.js";

import {
  campaignCreatorDetailItem,
  campaignSearchGroupRuleSummary,
  campaignStateLabel,
  eligibilityCategoryLabel,
  eligibilityCategoryOptions,
  eligibilityReasonLabel,
  eligibilityReasonOptions,
  formatNumber,
  isSentCreatorStatePreset,
  searchPlanGenerationErrorMessage,
  searchPlanStatusLabel,
  searchPlanTitle,
  stateStatusOptions,
  toggleSentCreatorStatePreset,
  toggleValue,
} from "../affiliate-campaign-view.js";

import {
  CampaignCreatorStateRow,
  CampaignStateFilterGroup,
} from "../components/AffiliateCampaignCreatorStates.js";

import type { CampaignActions } from "../hooks/useCampaignActions.js";
import type { CampaignDetail } from "../hooks/useCampaignDetail.js";

export function CampaignSearchWorkspace({
  selectedCampaign,
  detail,
  actions,
}: {
  selectedCampaign: GQL.AffiliateCampaign;
  detail: CampaignDetail;
  actions: CampaignActions;
}) {
  const { t } = useTranslation();
  const {
    searchWorkspaceRef,
    searchWorkspaceView,
    showCampaignCreators,
    searchPlanSummaries,
    showSearchPlanCreators,
    activeSearchPlan,
    activeSearchPlanPageBuffer,
    searchPlansQuery,
    loadingMoreSearchPlans,
    loadMoreSearchPlans,
    currentSearchPlan,
    openSearchConditions,
    selectedCampaignIsCreatorList,
    stateStatuses,
    setStateStatuses,
    eligibilityCategories,
    setEligibilityCategories,
    eligibilityReasons,
    setEligibilityReasons,
    activeCreatorStatePageBuffer,
    targetCollaborationQuota,
    setSelectedCreatorDetail,
    creatorStatesNextCursor,
    setLoadMoreSentinel,
    loadingMoreCreatorStates,
    loadMoreCreatorStates,
    creatorStatesViewState,
    creatorStatesQuery,
  } = detail;
  const { retrySearchPlanState, retryCurrentSearchPlan } = actions;
  const planTone = (status: string) =>
    status === "ACTIVE" || status === "PLAN_ACTIVE"
      ? "success"
      : status === "BLOCKED"
        ? "danger"
        : "neutral";
  const stateTableMessage = (
    <>
      {creatorStatesViewState === "loading" && (
        <LoadingSpinner
          variant="inline"
          label={t("ecommerce.affiliateCampaign.loadingCreatorStates")}
        />
      )}
      {creatorStatesViewState === "error" && (
        <TkAlert
          tone="danger"
          role="alert"
          title={t("ecommerce.affiliateCampaign.creatorStatesLoadFailed")}
          actions={
            <TkButton
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => void creatorStatesQuery.refetch()}
            >
              {t("ecommerce.affiliateCampaign.retryCreatorStates")}
            </TkButton>
          }
        />
      )}
      {creatorStatesViewState === "empty" && (
        <TkEmptyState
          size="compact"
          headingLevel={4}
          title={t("ecommerce.affiliateCampaign.noCreatorStates")}
        />
      )}
    </>
  );
  return (
    <TkPanel
      as="section"
      padding="none"
      clip
      data-tutorial-id="affiliate-campaign-detail-operations"
    >
      <TkSlidePanes
        containerRef={searchWorkspaceRef}
        view={searchWorkspaceView === "creators" ? "second" : "first"}
        first={
          <>
            <TkPanelHeader
              title={t("ecommerce.affiliateCampaign.searchPlanPerformance")}
              description={t("ecommerce.affiliateCampaign.searchPlanPerformanceDescription")}
              actions={
                <TkButton type="button" variant="link" onClick={showCampaignCreators}>
                  {t("ecommerce.affiliateCampaign.viewCampaignCreators")}
                  <ArrowRight size={14} aria-hidden="true" />
                </TkButton>
              }
            />
            {searchPlanSummaries.length ? (
              <TkTableFrame variant="embedded">
                <table>
                  <thead>
                    <tr>
                      <th>{t("ecommerce.affiliateCampaign.searchPlan")}</th>
                      <th>{t("ecommerce.affiliateCampaign.searchProgress")}</th>
                      <th>{t("ecommerce.affiliateCampaign.searchYield")}</th>
                      <th>{t("ecommerce.affiliateCampaign.searchFiltered")}</th>
                      <th>{t("ecommerce.affiliateCampaign.funnel.scheduled")}</th>
                      <th>{t("ecommerce.affiliateCampaign.deliveryOutcome")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {searchPlanSummaries.map((summaryItem) => {
                      const plan = summaryItem.plan;
                      const filtered =
                        summaryItem.duplicateCount +
                        plan.totals.protected +
                        plan.totals.outreachPolicyBlocked +
                        plan.totals.qualificationFailed;
                      return (
                        <TkInteractiveTableRow
                          key={plan.id}
                          onActivate={() => showSearchPlanCreators(plan.id)}
                        >
                          <td>
                            <TkCellStack
                              primary={`#${plan.generation} ${
                                searchPlanTitle(plan, t) ?? searchPlanStatusLabel(plan.status, t)
                              }`}
                              secondary={
                                <span lang={plan.phrase?.explanationLocale || undefined}>
                                  {plan.phrase?.explanation ??
                                    t(
                                      "ecommerce.affiliateCampaign.dynamicSearchPlanGenerationDescription",
                                    )}
                                </span>
                              }
                              tertiary={
                                plan.discoveryRules
                                  ? campaignSearchGroupRuleSummary(plan.discoveryRules, t).join(
                                      " · ",
                                    )
                                  : t("ecommerce.affiliateCampaign.noAdditionalProviderRules")
                              }
                            />
                          </td>
                          <td>
                            <TkCellStack
                              primary={
                                <TkBadge tone={planTone(plan.status)}>
                                  {searchPlanStatusLabel(plan.status, t)}
                                </TkBadge>
                              }
                              secondary={`${plan.pageSequence} / 50 ${t("ecommerce.affiliateCampaign.pagesUnit")}`}
                            />
                          </td>
                          <td>
                            <TkCellStack
                              primary={formatNumber(plan.totals.scanned)}
                              secondary={`${formatNumber(plan.totals.matched)} ${t("ecommerce.affiliateCampaign.uniqueCreatorsUnit")}`}
                            />
                          </td>
                          <td>
                            <TkCellStack
                              primary={formatNumber(filtered)}
                              secondary={t("ecommerce.affiliateCampaign.searchFilteredBreakdown", {
                                duplicate: summaryItem.duplicateCount,
                                protected: plan.totals.protected,
                                policy: plan.totals.outreachPolicyBlocked,
                                qualification: plan.totals.qualificationFailed,
                              })}
                            />
                          </td>
                          <td>
                            <TkCellStack
                              primary={formatNumber(plan.totals.scheduled)}
                              secondary={`${formatNumber(plan.totals.qualified)} ${t("ecommerce.affiliateCampaign.qualifiedCreatorsUnit")}`}
                            />
                          </td>
                          <td>
                            <TkCellStack
                              primary={formatNumber(summaryItem.delivery.sent)}
                              secondary={t(
                                "ecommerce.affiliateCampaign.searchPlanDeliveryOutcome",
                                {
                                  sent: summaryItem.delivery.sent,
                                  failed: summaryItem.delivery.failed,
                                },
                              )}
                            />
                          </td>
                        </TkInteractiveTableRow>
                      );
                    })}
                  </tbody>
                </table>
              </TkTableFrame>
            ) : (
              <TkPanelBody>
                <TkEmptyState
                  size="compact"
                  headingLevel={4}
                  title={searchPlanStatusLabel(selectedCampaign.searchPlanning.state, t)}
                  description={t(
                    "ecommerce.affiliateCampaign.dynamicSearchPlanGenerationDescription",
                  )}
                />
              </TkPanelBody>
            )}
            {(activeSearchPlan?.status === "BLOCKED" ||
              selectedCampaign.searchPlanning.state === "BLOCKED") && (
              <TkPanelBody>
                <TkAlert
                  tone="warning"
                  title={searchPlanGenerationErrorMessage(
                    activeSearchPlan?.errorCode ??
                      selectedCampaign.searchPlanning.generationRequest?.errorCode,
                    t,
                  )}
                  actions={
                    <TkButton
                      type="button"
                      variant="primary"
                      size="sm"
                      disabled={retrySearchPlanState.loading}
                      onClick={() => void retryCurrentSearchPlan()}
                    >
                      {t("ecommerce.affiliateCampaign.retrySearchPlan")}
                    </TkButton>
                  }
                />
              </TkPanelBody>
            )}
            {activeSearchPlanPageBuffer.nextCursor && (
              <TkPanelBody>
                <TkButton
                  type="button"
                  variant="secondary"
                  disabled={searchPlansQuery.loading || loadingMoreSearchPlans}
                  onClick={() => void loadMoreSearchPlans()}
                >
                  {t("ecommerce.affiliateCampaign.loadMoreSearchPlans")}
                </TkButton>
              </TkPanelBody>
            )}
          </>
        }
        second={
          <>
            <TkPanelHeader
              eyebrow={t("ecommerce.affiliateCampaign.creatorPipeline")}
              title={t("ecommerce.affiliateCampaign.creatorStates")}
              description={
                currentSearchPlan?.phrase
                  ? t("ecommerce.affiliateCampaign.creatorStatesForSearchPlan", {
                      generation: currentSearchPlan.generation,
                      phrase: searchPlanTitle(currentSearchPlan, t),
                    })
                  : t("ecommerce.affiliateCampaign.creatorStatesForAllSearchPlans")
              }
              actions={
                <>
                  {currentSearchPlan && (
                    <TkBadge tone="info">
                      #{currentSearchPlan.generation} · {searchPlanTitle(currentSearchPlan, t)}
                    </TkBadge>
                  )}
                  {currentSearchPlan ? (
                    <TkButton
                      type="button"
                      variant="link"
                      leadingIcon={<ArrowLeft size={14} aria-hidden="true" />}
                      onClick={openSearchConditions}
                    >
                      {t("ecommerce.affiliateCampaign.backToSearchConditions")}
                    </TkButton>
                  ) : !selectedCampaignIsCreatorList ? (
                    <TkButton type="button" variant="link" onClick={openSearchConditions}>
                      {t("ecommerce.affiliateCampaign.browseSearchConditions")}
                      <ArrowRight size={14} aria-hidden="true" />
                    </TkButton>
                  ) : null}
                </>
              }
            />
            <TkPanelBody>
              <TkFilterBar
                label={filterBarLabels(t).label}
                filters={
                  <>
                    <TkCheckbox
                      label={t("ecommerce.affiliateCampaign.sentCreatorsPreset")}
                      checked={isSentCreatorStatePreset(stateStatuses)}
                      onChange={() => setStateStatuses(toggleSentCreatorStatePreset)}
                    />
                    <CampaignStateFilterGroup
                      label={t("ecommerce.affiliateCampaign.filterState")}
                      options={stateStatusOptions.map((status) => ({
                        value: status,
                        label: campaignStateLabel(status, t),
                      }))}
                      selected={stateStatuses}
                      onToggle={(status) =>
                        setStateStatuses((current) => toggleValue(current, status))
                      }
                    />
                    <CampaignStateFilterGroup
                      label={t("ecommerce.affiliateCampaign.eligibilityCategoryFilter")}
                      options={eligibilityCategoryOptions.map((category) => ({
                        value: category,
                        label: eligibilityCategoryLabel(category, t),
                      }))}
                      selected={eligibilityCategories}
                      onToggle={(category) =>
                        setEligibilityCategories((current) => toggleValue(current, category))
                      }
                    />
                  </>
                }
                moreFilters={{
                  label: filterBarLabels(t).more,
                  activeCount: eligibilityReasons.length > 0 ? 1 : 0,
                  content: (
                    <CampaignStateFilterGroup
                      label={t("ecommerce.affiliateCampaign.reasonFilter")}
                      options={eligibilityReasonOptions.map((reason) => ({
                        value: reason,
                        label: eligibilityReasonLabel(reason, t),
                      }))}
                      selected={eligibilityReasons}
                      onToggle={(reason) =>
                        setEligibilityReasons((current) => toggleValue(current, reason))
                      }
                    />
                  ),
                }}
                reset={{
                  label: filterBarLabels(t).reset,
                  disabled:
                    stateStatuses.length === 0 &&
                    eligibilityCategories.length === 0 &&
                    eligibilityReasons.length === 0,
                  onClick: () => {
                    setStateStatuses([]);
                    setEligibilityCategories([]);
                    setEligibilityReasons([]);
                  },
                }}
              />
            </TkPanelBody>
            <TkTableFrame variant="embedded">
              <table>
                <thead>
                  <tr>
                    <th>{t("ecommerce.affiliateCampaign.creator")}</th>
                    <th className="tk-v1-table-cell-numeric">
                      {t("ecommerce.affiliateCampaign.followers")}
                    </th>
                    <th>{t("ecommerce.affiliateCampaign.outreachStatus")}</th>
                    <th>{t("ecommerce.affiliateCampaign.sentAt")}</th>
                    <th>{t("ecommerce.affiliateCampaign.creatorResponse")}</th>
                    <th>{t("ecommerce.affiliateCampaign.selectionBasis")}</th>
                  </tr>
                </thead>
                <tbody>
                  {activeCreatorStatePageBuffer.items.map((state) => (
                    <CampaignCreatorStateRow
                      key={state.id}
                      state={state}
                      t={t}
                      waitingForTargetCollaborationQuota={Boolean(targetCollaborationQuota?.active)}
                      onOpen={() => setSelectedCreatorDetail(campaignCreatorDetailItem(state))}
                    />
                  ))}
                </tbody>
                {creatorStatesNextCursor && (
                  <tfoot>
                    <tr ref={setLoadMoreSentinel}>
                      <td colSpan={6}>
                        {loadingMoreCreatorStates ? (
                          <LoadingSpinner
                            variant="inline"
                            label={t("ecommerce.affiliateCampaign.loadingCreatorStates")}
                          />
                        ) : (
                          <TkButton
                            type="button"
                            variant="secondary"
                            size="sm"
                            onClick={() => void loadMoreCreatorStates()}
                          >
                            {t("ecommerce.affiliateCampaign.loadMoreCreators")}
                          </TkButton>
                        )}
                      </td>
                    </tr>
                  </tfoot>
                )}
              </table>
              {stateTableMessage}
            </TkTableFrame>
            {selectedCampaign.selectionPolicy.strategy ===
              GQL.AffiliateCampaignSelectionStrategy.AiPreApproval && (
              <TkPanelBody>
                <TkText as="p" tone="muted" size="supporting">
                  {t("ecommerce.affiliateCampaign.preApprovalDisclaimer")}
                </TkText>
              </TkPanelBody>
            )}
          </>
        }
      />
    </TkPanel>
  );
}
