import { useEffect, useRef, useState } from "react";
import { useQuery } from "@apollo/client/react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";

import { GQL } from "@rivonclaw/core";

import { useWorkspaceTab } from "../../../lib/workspace-tab-context.js";

import { useToast } from "../../../components/Toast.js";

import { type CreatorRelationshipDetailItem } from "../AffiliateManagementPage.js";

import { type CreatorListProgress } from "../components/AffiliateCampaignCreatorList.js";

import {
  AFFILIATE_CAMPAIGNS_QUERY,
  AFFILIATE_CAMPAIGN_SELECTION_READINESS_QUERY,
  AFFILIATE_CAMPAIGN_CREATOR_STATES_QUERY,
  AFFILIATE_CAMPAIGN_SEARCH_PLAN_SUMMARIES_QUERY,
  AFFILIATE_CAMPAIGN_QUOTA_STATUS_QUERY,
  AFFILIATE_CAMPAIGN_SUMMARY_QUERY,
  AFFILIATE_CAMPAIGN_GUIDANCE_INTERPRETATION_QUERY,
  AFFILIATE_CAMPAIGN_CREATOR_LIST_SUMMARY_QUERY,
  AFFILIATE_CAMPAIGN_SCREENING_BREAKDOWN_QUERY,
  AFFILIATE_CAMPAIGN_PRODUCT_SUMMARIES_QUERY,
} from "../../../api/shops-queries.js";

import {
  appendCursorPageBuffer,
  emptyCursorPageBuffer,
  replaceCursorPageBufferFirstPage,
} from "../../../lib/cursor-page-buffer.js";
import { guidanceChecklistView } from "../affiliate-campaign-form.js";
import {
  CampaignCreatorState,
  CampaignCreatorStatePage,
  CampaignSearchPlanSummaryView,
  CampaignSearchWorkspaceView,
  applySentCreatorStatePreset,
  campaignCreatorStatesViewState,
  campaignDetailPollingOptions,
} from "../affiliate-campaign-view.js";

type SelectedCampaignRead = {
  selectedCampaignId: string;
  setSelectedCampaignId: (id: string) => void;
  visibleCampaigns: readonly GQL.AffiliateCampaign[];
  searchCampaignsAllowed: boolean;
};

/**
 * The open Campaign's detail: its by-id read, the summary, quota, funnel, search plan and Creator
 * state reads with their cursor buffers, and the state of the search workspace and the text panels.
 * Every id and filter it holds is a primitive; the Campaign itself is read from Apollo each render.
 */
export function useCampaignDetail({
  selectedCampaignId,
  setSelectedCampaignId,
  visibleCampaigns,
  searchCampaignsAllowed,
}: SelectedCampaignRead) {
  const workspaceTab = useWorkspaceTab();
  const { t } = useTranslation();
  const { showToast } = useToast();
  const [selectedSearchPlanId, setSelectedSearchPlanId] = useState("");
  const [searchWorkspaceView, setSearchWorkspaceView] =
    useState<CampaignSearchWorkspaceView>("creators");
  const searchWorkspaceRef = useRef<HTMLDivElement | null>(null);

  // Creator-table pagination. The sentinel row lives inside the table's scroll
  // layer; the in-flight flag stops the observer and the manual button from
  // issuing a second `fetchMore` for the same cursor.
  const [loadMoreSentinel, setLoadMoreSentinel] = useState<HTMLTableRowElement | null>(null);
  const loadMoreCreatorStatesInFlightRef = useRef(false);
  const loadMoreCreatorStatesRef = useRef<() => Promise<void>>(async () => {});
  const [loadingMoreCreatorStates, setLoadingMoreCreatorStates] = useState(false);
  const loadMoreSearchPlansInFlightRef = useRef(false);
  const [loadingMoreSearchPlans, setLoadingMoreSearchPlans] = useState(false);
  const [messageTemplateOpen, setMessageTemplateOpen] = useState(false);
  const [invitationTextOpen, setInvitationTextOpen] = useState(false);
  const [guidanceChecklistOpen, setGuidanceChecklistOpen] = useState(false);
  const [creatorListOpen, setCreatorListOpen] = useState(false);
  const [selectedCreatorDetail, setSelectedCreatorDetail] =
    useState<CreatorRelationshipDetailItem | null>(null);

  const [stateStatuses, setStateStatuses] = useState<GQL.AffiliateCampaignCreatorStateStatus[]>([]);
  const [eligibilityCategories, setEligibilityCategories] = useState<
    GQL.AffiliateCampaignEligibilityCategory[]
  >([]);
  const [eligibilityReasons, setEligibilityReasons] = useState<string[]>([]);

  // The open and the edited Campaign are read by id, so a page or filter change never closes them.
  const selectedCampaignQuery = useQuery<{ affiliateCampaigns: GQL.AffiliateCampaign[] }>(
    AFFILIATE_CAMPAIGNS_QUERY,
    {
      variables: { input: { id: selectedCampaignId, limit: 1 } },
      skip: !selectedCampaignId,
      fetchPolicy: "cache-and-network",
    },
  );

  const selectedCampaign =
    visibleCampaigns.find((campaign) => campaign.id === selectedCampaignId) ??
    selectedCampaignQuery.data?.affiliateCampaigns.find(
      (campaign) => campaign.id === selectedCampaignId,
    ) ??
    null;

  const summaryQuery = useQuery<{ affiliateCampaignSummary: GQL.AffiliateCampaignSummary }>(
    AFFILIATE_CAMPAIGN_SUMMARY_QUERY,
    {
      variables: { campaignId: selectedCampaignId },
      skip: !selectedCampaignId,
      ...campaignDetailPollingOptions(workspaceTab.active, selectedCampaignId),
    },
  );
  // ADR-162 §2: TikTok's weekly quota and the ranked "why not enough today" checks. Its own query,
  // so a failed quota read never takes the summary or the page down. The Backend keeps one TikTok
  // read per shop per 5 minutes, so polling beside the summary costs no extra Provider calls.
  const quotaStatusQuery = useQuery<{
    affiliateCampaignQuotaStatus: GQL.AffiliateCampaignQuotaStatus;
  }>(AFFILIATE_CAMPAIGN_QUOTA_STATUS_QUERY, {
    variables: { campaignId: selectedCampaignId },
    skip: !selectedCampaignId,
    ...campaignDetailPollingOptions(workspaceTab.active, selectedCampaignId),
  });
  const quotaStatus = quotaStatusQuery.data?.affiliateCampaignQuotaStatus ?? null;
  // Detail-only: the stored interpretation is not part of the list fragment.
  const guidanceInterpretationQuery = useQuery<{
    affiliateCampaigns: Array<
      Pick<GQL.AffiliateCampaign, "id"> & {
        guidanceInterpretation?: {
          checklist: GQL.AffiliateCampaignGuidanceChecklistItem[];
          restatement?: string | null;
        } | null;
      }
    >;
  }>(AFFILIATE_CAMPAIGN_GUIDANCE_INTERPRETATION_QUERY, {
    variables: { input: { id: selectedCampaignId, limit: 1 } },
    skip: !selectedCampaignId,
    fetchPolicy: "cache-and-network",
  });
  const selectedCampaignIsCreatorList =
    selectedCampaign?.selectionPolicy.strategy ===
    GQL.AffiliateCampaignSelectionStrategy.CreatorList;
  // Detail-only (ADR-106): one aggregation per Campaign, so never part of the list query.
  const creatorListQuery = useQuery<{
    affiliateCampaigns: Array<
      Pick<GQL.AffiliateCampaign, "id"> & { creatorList?: CreatorListProgress | null }
    >;
  }>(AFFILIATE_CAMPAIGN_CREATOR_LIST_SUMMARY_QUERY, {
    variables: { input: { id: selectedCampaignId, limit: 1 } },
    skip: !selectedCampaignId || !selectedCampaignIsCreatorList,
    fetchPolicy: "cache-and-network",
    ...campaignDetailPollingOptions(workspaceTab.active, selectedCampaignId),
  });
  // The size of the list being edited, for the wizard; the edited Campaign need not be the open one.
  const screeningQuery = useQuery<{
    affiliateCampaignScreeningBreakdown: GQL.AffiliateCampaignScreeningBreakdown;
  }>(AFFILIATE_CAMPAIGN_SCREENING_BREAKDOWN_QUERY, {
    variables: { campaignId: selectedCampaignId },
    skip: !selectedCampaignId,
    ...campaignDetailPollingOptions(workspaceTab.active, selectedCampaignId),
  });
  // Campaign-wide by default; a selected search plan narrows the same query.
  const creatorStatesQuery = useQuery<{
    affiliateCampaignCreatorStates: CampaignCreatorStatePage;
  }>(AFFILIATE_CAMPAIGN_CREATOR_STATES_QUERY, {
    variables: {
      input: {
        campaignId: selectedCampaignId,
        limit: 50,
        ...(selectedSearchPlanId ? { searchPlanId: selectedSearchPlanId } : {}),
        ...(stateStatuses.length ? { statuses: stateStatuses } : {}),
        ...(eligibilityCategories.length ? { eligibilityCategories } : {}),
        ...(eligibilityReasons.length ? { reasonCodes: eligibilityReasons } : {}),
      },
    },
    skip: !selectedCampaignId,
    ...campaignDetailPollingOptions(workspaceTab.active, selectedCampaignId),
  });
  const selectionReadinessQuery = useQuery<{
    affiliateCampaignSelectionReadiness: GQL.AffiliateCampaignSelectionReadiness;
  }>(AFFILIATE_CAMPAIGN_SELECTION_READINESS_QUERY, {
    variables: { campaignId: selectedCampaignId },
    skip: !selectedCampaignId,
    ...campaignDetailPollingOptions(workspaceTab.active, selectedCampaignId),
  });
  const searchPlansQuery = useQuery<{
    affiliateCampaignSearchPlanSummaries: {
      items: CampaignSearchPlanSummaryView[];
      nextCursor?: string | null;
    };
  }>(AFFILIATE_CAMPAIGN_SEARCH_PLAN_SUMMARIES_QUERY, {
    variables: { input: { campaignId: selectedCampaignId, limit: 20 } },
    skip: !selectedCampaignId || !searchCampaignsAllowed,
    ...campaignDetailPollingOptions(workspaceTab.active, selectedCampaignId),
  });
  const searchPlanPageQueryKey = selectedCampaignId;
  const [searchPlanPageBuffer, setSearchPlanPageBuffer] = useState(() =>
    emptyCursorPageBuffer<CampaignSearchPlanSummaryView>(searchPlanPageQueryKey),
  );
  const firstSearchPlanPage = searchPlansQuery.data?.affiliateCampaignSearchPlanSummaries;
  const activeSearchPlanPageBuffer =
    searchPlanPageBuffer.queryKey === searchPlanPageQueryKey
      ? searchPlanPageBuffer
      : emptyCursorPageBuffer<CampaignSearchPlanSummaryView>(searchPlanPageQueryKey);
  useEffect(() => {
    if (!firstSearchPlanPage) return;
    setSearchPlanPageBuffer((current) =>
      replaceCursorPageBufferFirstPage(
        current,
        searchPlanPageQueryKey,
        firstSearchPlanPage,
        (summary) => summary.plan.id,
      ),
    );
  }, [firstSearchPlanPage, searchPlanPageQueryKey]);
  const creatorStatePageQueryKey = JSON.stringify([
    selectedCampaignId,
    selectedSearchPlanId,
    stateStatuses,
    eligibilityCategories,
    eligibilityReasons,
  ]);
  const [creatorStatePageBuffer, setCreatorStatePageBuffer] = useState(() =>
    emptyCursorPageBuffer<CampaignCreatorState>(creatorStatePageQueryKey),
  );
  const activeCreatorStatePageBuffer =
    creatorStatePageBuffer.queryKey === creatorStatePageQueryKey
      ? creatorStatePageBuffer
      : emptyCursorPageBuffer<CampaignCreatorState>(creatorStatePageQueryKey);
  const firstCreatorStatePage = creatorStatesQuery.data?.affiliateCampaignCreatorStates;
  useEffect(() => {
    if (!firstCreatorStatePage) return;
    setCreatorStatePageBuffer((current) =>
      replaceCursorPageBufferFirstPage(
        current,
        creatorStatePageQueryKey,
        firstCreatorStatePage,
        (state) => state.id,
      ),
    );
  }, [firstCreatorStatePage, creatorStatePageQueryKey]);
  const creatorStatesViewState = campaignCreatorStatesViewState({
    loading: creatorStatesQuery.loading,
    hasError: Boolean(creatorStatesQuery.error),
    itemCount: activeCreatorStatePageBuffer.items.length,
  });

  const selectedCampaignProductRefs =
    selectedCampaign?.products.map((product) => ({
      shopId: selectedCampaign.shopId,
      productId: product.productId,
    })) ?? [];
  const { data: selectedCampaignProductData } = useQuery<
    { affiliateCampaignProductSummaries: GQL.AffiliateRelationshipProductSummary[] },
    { input: GQL.AffiliateProductSummaryBatchInput }
  >(AFFILIATE_CAMPAIGN_PRODUCT_SUMMARIES_QUERY, {
    variables: { input: { refs: selectedCampaignProductRefs } },
    skip: selectedCampaignProductRefs.length === 0,
    fetchPolicy: "cache-first",
  });
  const selectedCampaignProductSummaries =
    selectedCampaignProductData?.affiliateCampaignProductSummaries ?? [];
  const summary = summaryQuery.data?.affiliateCampaignSummary;
  const latestExecution = summary?.latestExecution;
  const targetCollaborationQuota = summary?.targetCollaborationCreateQuota;
  const deliveryRetryReasons = summary?.deliveryRetryReasons ?? [];

  const selectedCampaignInterpretationNode =
    guidanceInterpretationQuery.data?.affiliateCampaigns.find(
      (campaign) => campaign.id === selectedCampaignId,
    )?.guidanceInterpretation;
  const selectedCampaignInterpretation = selectedCampaignInterpretationNode
    ? {
        checklist: guidanceChecklistView(selectedCampaignInterpretationNode.checklist),
        restatement: selectedCampaignInterpretationNode.restatement ?? null,
      }
    : null;
  // Editing the guidance bumps the Campaign's config revision; the stored
  // interpretation is for the old text, so read it again.
  const refetchGuidanceInterpretation = guidanceInterpretationQuery.refetch;
  const guidanceRevisionRef = useRef<string | null>(null);
  const guidanceRevisionKey = selectedCampaign
    ? `${selectedCampaign.id}:${selectedCampaign.configRevision}`
    : null;
  useEffect(() => {
    const previous = guidanceRevisionRef.current;
    guidanceRevisionRef.current = guidanceRevisionKey;
    if (previous === null || guidanceRevisionKey === null) return;
    if (previous.split(":")[0] !== guidanceRevisionKey.split(":")[0]) return;
    if (previous !== guidanceRevisionKey) void refetchGuidanceInterpretation();
  }, [guidanceRevisionKey, refetchGuidanceInterpretation]);
  const selectionReadiness = selectionReadinessQuery.data?.affiliateCampaignSelectionReadiness;
  const selectedCreatorListProgress = selectedCampaignIsCreatorList
    ? (creatorListQuery.data?.affiliateCampaigns.find(
        (campaign) => campaign.id === selectedCampaignId,
      )?.creatorList ?? null)
    : null;
  const searchPlanSummaries = activeSearchPlanPageBuffer.items;
  const selectedSearchPlanSummary =
    searchPlanSummaries.find((summaryItem) => summaryItem.plan.id === selectedSearchPlanId) ?? null;
  const currentSearchPlan = selectedSearchPlanSummary?.plan ?? null;
  const activeSearchPlan =
    searchPlanSummaries.find(
      (summaryItem) => summaryItem.plan.id === selectedCampaign?.searchPlanning.activePlanId,
    )?.plan ?? null;

  // An open Campaign that no longer exists (deleted, archived away, or not this login's) closes.
  // Only a finished by-id read decides that: a page or filter change never closes the detail.
  useEffect(() => {
    if (
      selectedCampaignId &&
      !selectedCampaign &&
      !selectedCampaignQuery.loading &&
      selectedCampaignQuery.data
    ) {
      setSelectedCampaignId("");
    }
  }, [
    selectedCampaign,
    selectedCampaignId,
    selectedCampaignQuery.loading,
    selectedCampaignQuery.data,
  ]);

  useEffect(() => {
    setStateStatuses([]);
    setEligibilityCategories([]);
    setEligibilityReasons([]);
    setSelectedCreatorDetail(null);
    setSelectedSearchPlanId("");
    setSearchWorkspaceView("creators");
    setMessageTemplateOpen(false);
    setInvitationTextOpen(false);
    setGuidanceChecklistOpen(false);
    setCreatorListOpen(false);
  }, [selectedCampaignId]);

  useEffect(() => {
    if (!selectedSearchPlanId) return;
    if (searchPlanSummaries.some((item) => item.plan.id === selectedSearchPlanId)) return;
    setSelectedSearchPlanId("");
  }, [searchPlanSummaries, selectedSearchPlanId]);

  useEffect(() => {
    setSelectedCreatorDetail(null);
  }, [selectedSearchPlanId]);

  const creatorStatesNextCursor = activeCreatorStatePageBuffer.nextCursor;
  const loadMoreCreatorStates = async () => {
    const nextCursor = activeCreatorStatePageBuffer.nextCursor;
    if (!nextCursor || loadMoreCreatorStatesInFlightRef.current) return;
    loadMoreCreatorStatesInFlightRef.current = true;
    setLoadingMoreCreatorStates(true);
    try {
      const result = await creatorStatesQuery.fetchMore({
        variables: {
          input: {
            campaignId: selectedCampaignId,
            limit: 50,
            cursor: nextCursor,
            ...(selectedSearchPlanId ? { searchPlanId: selectedSearchPlanId } : {}),
            ...(stateStatuses.length ? { statuses: stateStatuses } : {}),
            ...(eligibilityCategories.length ? { eligibilityCategories } : {}),
            ...(eligibilityReasons.length ? { reasonCodes: eligibilityReasons } : {}),
          },
        },
        // The query cache stays the first page for polling. Loaded pages live
        // in the cursor buffer, so a refresh cannot reset the advanced cursor.
        updateQuery: (previous) => previous,
      });
      if (result.data?.affiliateCampaignCreatorStates) {
        setCreatorStatePageBuffer((current) =>
          appendCursorPageBuffer(
            current,
            creatorStatePageQueryKey,
            result.data!.affiliateCampaignCreatorStates,
            (state) => state.id,
          ),
        );
      }
    } finally {
      loadMoreCreatorStatesInFlightRef.current = false;
      setLoadingMoreCreatorStates(false);
    }
  };
  loadMoreCreatorStatesRef.current = loadMoreCreatorStates;

  // Auto-load the next Creator page when the sentinel row scrolls into the
  // table wrap. Re-armed on every cursor change so a page that still leaves the
  // sentinel visible keeps loading until the list outgrows the viewport.
  useEffect(() => {
    const sentinel = loadMoreSentinel;
    if (!sentinel || !creatorStatesNextCursor) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          void loadMoreCreatorStatesRef.current();
        }
      },
      {
        root: sentinel.closest<HTMLElement>(".tk-v1-table-frame"),
        rootMargin: "0px 0px 160px 0px",
      },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [loadMoreSentinel, creatorStatesNextCursor]);

  // Search-workspace navigation. A selected search plan only exists while the
  // Creator table is on screen, so leaving for the conditions pane clears it.
  const openSearchConditions = () => {
    setSelectedSearchPlanId("");
    setSearchWorkspaceView("conditions");
  };
  const showCampaignCreators = () => {
    setSelectedSearchPlanId("");
    setSearchWorkspaceView("creators");
  };
  const showSearchPlanCreators = (planId: string) => {
    setSelectedSearchPlanId(planId);
    setSearchWorkspaceView("creators");
  };
  const showSentCreators = () => {
    setStateStatuses(applySentCreatorStatePreset);
    showCampaignCreators();
    searchWorkspaceRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const loadMoreSearchPlans = async () => {
    const nextCursor = activeSearchPlanPageBuffer.nextCursor;
    if (!nextCursor || !selectedCampaignId || loadMoreSearchPlansInFlightRef.current) return;
    const requestQueryKey = searchPlanPageQueryKey;
    loadMoreSearchPlansInFlightRef.current = true;
    setLoadingMoreSearchPlans(true);
    try {
      const result = await searchPlansQuery.fetchMore({
        variables: {
          input: {
            campaignId: selectedCampaignId,
            limit: 20,
            cursor: nextCursor,
          },
        },
        updateQuery: (current) => current,
      });
      const nextPage = result.data?.affiliateCampaignSearchPlanSummaries;
      if (!nextPage) return;
      setSearchPlanPageBuffer((current) =>
        appendCursorPageBuffer(current, requestQueryKey, nextPage, (summary) => summary.plan.id),
      );
    } finally {
      loadMoreSearchPlansInFlightRef.current = false;
      setLoadingMoreSearchPlans(false);
    }
  };

  const copyFirstMessage = async () => {
    if (!selectedCampaign) return;
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error(t("ecommerce.affiliateCampaign.firstMessageCopyFailed"));
      }
      await navigator.clipboard.writeText(selectedCampaign.messageTemplateText);
      showToast(t("ecommerce.affiliateCampaign.firstMessageCopied"), "success");
    } catch {
      showToast(t("ecommerce.affiliateCampaign.firstMessageCopyFailed"), "error");
    }
  };

  const copyCampaignProductId = async (productId: string) => {
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(productId);
      showToast(t("common.copied"), "success");
    } catch {
      showToast(t("ecommerce.affiliateWorkspace.copyFailed"), "error");
    }
  };

  return {
    selectedSearchPlanId,
    setSelectedSearchPlanId,
    searchWorkspaceView,
    setSearchWorkspaceView,
    searchWorkspaceRef,
    loadMoreSentinel,
    setLoadMoreSentinel,
    loadMoreCreatorStatesInFlightRef,
    loadMoreCreatorStatesRef,
    loadingMoreCreatorStates,
    setLoadingMoreCreatorStates,
    loadMoreSearchPlansInFlightRef,
    loadingMoreSearchPlans,
    setLoadingMoreSearchPlans,
    messageTemplateOpen,
    setMessageTemplateOpen,
    invitationTextOpen,
    setInvitationTextOpen,
    guidanceChecklistOpen,
    setGuidanceChecklistOpen,
    creatorListOpen,
    setCreatorListOpen,
    selectedCreatorDetail,
    setSelectedCreatorDetail,
    stateStatuses,
    setStateStatuses,
    eligibilityCategories,
    setEligibilityCategories,
    eligibilityReasons,
    setEligibilityReasons,
    selectedCampaignQuery,
    selectedCampaign,
    summaryQuery,
    quotaStatusQuery,
    quotaStatus,
    guidanceInterpretationQuery,
    selectedCampaignIsCreatorList,
    creatorListQuery,
    screeningQuery,
    creatorStatesQuery,
    selectionReadinessQuery,
    searchPlansQuery,
    searchPlanPageQueryKey,
    searchPlanPageBuffer,
    setSearchPlanPageBuffer,
    firstSearchPlanPage,
    activeSearchPlanPageBuffer,
    creatorStatePageQueryKey,
    creatorStatePageBuffer,
    setCreatorStatePageBuffer,
    activeCreatorStatePageBuffer,
    firstCreatorStatePage,
    creatorStatesViewState,
    selectedCampaignProductRefs,
    selectedCampaignProductData,
    selectedCampaignProductSummaries,
    summary,
    latestExecution,
    targetCollaborationQuota,
    deliveryRetryReasons,
    selectedCampaignInterpretationNode,
    selectedCampaignInterpretation,
    refetchGuidanceInterpretation,
    guidanceRevisionRef,
    guidanceRevisionKey,
    selectionReadiness,
    selectedCreatorListProgress,
    searchPlanSummaries,
    selectedSearchPlanSummary,
    currentSearchPlan,
    activeSearchPlan,
    creatorStatesNextCursor,
    loadMoreCreatorStates,
    openSearchConditions,
    showCampaignCreators,
    showSearchPlanCreators,
    showSentCreators,
    loadMoreSearchPlans,
    copyFirstMessage,
    copyCampaignProductId,
  };
}

export type CampaignDetail = ReturnType<typeof useCampaignDetail>;
