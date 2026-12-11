import { useState } from "react";
import { useMutation } from "@apollo/client/react";

import { useTranslation } from "react-i18next";

import { GQL } from "@rivonclaw/core";

import { useToast } from "../../../components/Toast.js";

import { useEntityStore } from "../../../store/EntityStoreProvider.js";

import {
  DELETE_AFFILIATE_CAMPAIGN_DRAFT_MUTATION,
  DUPLICATE_AFFILIATE_CAMPAIGN_MUTATION,
  ACKNOWLEDGE_AFFILIATE_CAMPAIGN_LOW_YIELD_MUTATION,
  SET_AFFILIATE_CAMPAIGN_STATUS_MUTATION,
  RETRY_AFFILIATE_CAMPAIGN_SEARCH_PLAN_MUTATION,
} from "../../../api/shops-queries.js";

import { campaignErrorMessage, campaignLeadProductId } from "../affiliate-campaign-view.js";

import { defaultCampaignName, useCampaignNamingContext } from "./useCampaignDefaultName.js";

import type { CampaignDetail } from "./useCampaignDetail.js";
import { type CampaignRefresh } from "./useCampaignRefresh.js";

type PanelShop = ReturnType<typeof useEntityStore>["shops"][number];

/**
 * What the seller does to a Campaign from the list or the detail: pause or resume, archive, copy,
 * delete a draft, keep a low-yield one, retry a search plan. Every action refreshes through
 * `refresh` and reports through a toast.
 */
export function useCampaignActions({
  shops,
  selectedCampaignId,
  setSelectedCampaignId,
  detail,
  refresh,
  openEdit,
}: {
  shops: readonly PanelShop[];
  selectedCampaignId: string;
  setSelectedCampaignId: (id: string) => void;
  detail: Pick<CampaignDetail, "summaryQuery" | "searchPlansQuery">;
  refresh: CampaignRefresh;
  openEdit: (campaign: GQL.AffiliateCampaign) => void;
}) {
  const { t } = useTranslation();
  const { showToast } = useToast();
  const { summaryQuery, searchPlansQuery } = detail;
  const { refreshCampaignList, refreshCampaigns, refreshAttentionCount } = refresh;
  const [confirmation, setConfirmation] = useState<
    | { kind: "delete-draft"; campaignId: string; campaignName: string }
    | { kind: "archive"; campaignId: string; campaignName: string }
    | null
  >(null);

  const [setCampaignStatus, statusMutationState] = useMutation<
    { setAffiliateCampaignStatus: GQL.AffiliateCampaign },
    { input: GQL.SetAffiliateCampaignStatusInput }
  >(SET_AFFILIATE_CAMPAIGN_STATUS_MUTATION);
  const [acknowledgeLowYield, acknowledgeLowYieldState] = useMutation<
    { acknowledgeAffiliateCampaignLowYield: GQL.AffiliateCampaign },
    { input: GQL.AcknowledgeAffiliateCampaignLowYieldInput }
  >(ACKNOWLEDGE_AFFILIATE_CAMPAIGN_LOW_YIELD_MUTATION);
  const [duplicateCampaign, duplicateCampaignState] = useMutation<
    { duplicateAffiliateCampaign: GQL.AffiliateCampaign },
    { input: GQL.DuplicateAffiliateCampaignInput }
  >(DUPLICATE_AFFILIATE_CAMPAIGN_MUTATION);
  const fetchCampaignNamingContext = useCampaignNamingContext();
  const [deleteDraft, deleteDraftState] = useMutation<
    { deleteAffiliateCampaignDraft: boolean },
    { input: GQL.DeleteAffiliateCampaignDraftInput }
  >(DELETE_AFFILIATE_CAMPAIGN_DRAFT_MUTATION);
  const [retrySearchPlan, retrySearchPlanState] = useMutation(
    RETRY_AFFILIATE_CAMPAIGN_SEARCH_PLAN_MUTATION,
  );

  const changeStatus = async (campaign: GQL.AffiliateCampaign) => {
    const nextStatus =
      campaign.status === GQL.AffiliateCampaignStatus.Active
        ? GQL.AffiliateCampaignStatus.Paused
        : GQL.AffiliateCampaignStatus.Active;
    const campaignShop = shops.find((shop) => shop.id === campaign.shopId);
    if (
      nextStatus === GQL.AffiliateCampaignStatus.Active &&
      !campaignShop?.services?.affiliateService?.campaignDailyCreatorOutreachLimit
    ) {
      showToast(t("ecommerce.affiliateCampaign.dailyCreatorOutreachLimitRequired"), "error");
      return;
    }
    try {
      await setCampaignStatus({
        variables: { input: { campaignId: campaign.id, status: nextStatus } },
      });
      await Promise.all([refreshCampaigns(), summaryQuery.refetch(), refreshAttentionCount()]);
      showToast(
        t(
          nextStatus === GQL.AffiliateCampaignStatus.Active
            ? "ecommerce.affiliateCampaign.resumed"
            : "ecommerce.affiliateCampaign.paused",
        ),
        "success",
      );
    } catch (error) {
      showToast(campaignErrorMessage(error, t), "error");
    }
  };

  const keepLowYieldCampaign = async (campaignId: string) => {
    try {
      await acknowledgeLowYield({ variables: { input: { campaignId } } });
      await Promise.all([refreshCampaigns(), refreshAttentionCount()]);
      showToast(t("ecommerce.affiliateCampaign.lowYield.keptToast"), "success");
    } catch (error) {
      showToast(campaignErrorMessage(error, t), "error");
    }
  };

  const archiveCampaign = (campaign: GQL.AffiliateCampaign) => {
    setConfirmation({
      kind: "archive",
      campaignId: campaign.id,
      campaignName: campaign.name,
    });
  };

  const executeArchiveCampaign = async (campaignId: string) => {
    try {
      await setCampaignStatus({
        variables: {
          input: {
            campaignId,
            status: GQL.AffiliateCampaignStatus.Archived,
          },
        },
      });
      setSelectedCampaignId("");
      await Promise.all([refreshCampaignList(), refreshAttentionCount()]);
      showToast(t("ecommerce.affiliateCampaign.archivedToast"), "success");
    } catch (error) {
      showToast(campaignErrorMessage(error, t), "error");
    }
  };

  const copyCampaign = async (campaign: GQL.AffiliateCampaign) => {
    try {
      // ADR-120: the seller's default name for the source's shop and lead product; without a template
      // (or when it renders to nothing) the copy keeps the "<source> (Copy)" name.
      const sourceLeadProductId = campaignLeadProductId(campaign).trim();
      const defaultName = sourceLeadProductId
        ? defaultCampaignName(
            await fetchCampaignNamingContext(campaign.shopId, sourceLeadProductId),
            sourceLeadProductId,
          )
        : "";
      const result = await duplicateCampaign({
        variables: {
          input: {
            campaignId: campaign.id,
            name: defaultName || t("ecommerce.affiliateCampaign.copyName", { name: campaign.name }),
          },
        },
      });
      const copy = result.data?.duplicateAffiliateCampaign;
      if (!copy) throw new Error(t("ecommerce.affiliateCampaign.copyFailed"));
      await refreshCampaignList();
      setSelectedCampaignId("");
      openEdit(copy);
      showToast(t("ecommerce.affiliateCampaign.copiedAsDraft"), "success");
    } catch (error) {
      showToast(campaignErrorMessage(error, t), "error");
    }
  };

  const deleteDraftCampaign = (campaign: GQL.AffiliateCampaign) => {
    setConfirmation({
      kind: "delete-draft",
      campaignId: campaign.id,
      campaignName: campaign.name,
    });
  };

  const executeDeleteDraftCampaign = async (campaignId: string) => {
    try {
      const result = await deleteDraft({
        variables: { input: { campaignId } },
      });
      if (!result.data?.deleteAffiliateCampaignDraft) {
        throw new Error("CAMPAIGN_DRAFT_DELETE_FAILED");
      }
      setSelectedCampaignId("");
      await refreshCampaignList();
      showToast(t("ecommerce.affiliateCampaign.draftDeleted"), "success");
    } catch (error) {
      showToast(campaignErrorMessage(error, t), "error");
    }
  };

  const confirmPendingAction = () => {
    const pending = confirmation;
    setConfirmation(null);
    if (!pending) return;
    if (pending.kind === "archive") {
      void executeArchiveCampaign(pending.campaignId);
      return;
    }
    void executeDeleteDraftCampaign(pending.campaignId);
  };

  const retryCurrentSearchPlan = async () => {
    if (!selectedCampaignId) return;
    try {
      await retrySearchPlan({ variables: { campaignId: selectedCampaignId } });
      await Promise.all([searchPlansQuery.refetch(), refreshCampaigns()]);
      showToast(t("ecommerce.affiliateCampaign.searchPlanRetryScheduled"), "success");
    } catch (error) {
      showToast(campaignErrorMessage(error, t), "error");
    }
  };

  return {
    confirmation,
    setConfirmation,
    setCampaignStatus,
    statusMutationState,
    acknowledgeLowYield,
    acknowledgeLowYieldState,
    duplicateCampaign,
    duplicateCampaignState,
    fetchCampaignNamingContext,
    deleteDraft,
    deleteDraftState,
    retrySearchPlan,
    retrySearchPlanState,
    changeStatus,
    keepLowYieldCampaign,
    archiveCampaign,
    executeArchiveCampaign,
    copyCampaign,
    deleteDraftCampaign,
    executeDeleteDraftCampaign,
    confirmPendingAction,
    retryCurrentSearchPlan,
  };
}

export type CampaignActions = ReturnType<typeof useCampaignActions>;
