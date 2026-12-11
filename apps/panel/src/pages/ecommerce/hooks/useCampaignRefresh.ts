import { useEntityStore } from "../../../store/EntityStoreProvider.js";
import type { CampaignDetail } from "./useCampaignDetail.js";
import type { CampaignDirectory } from "./useCampaignDirectory.js";

/**
 * What to read again after a change to Campaigns. The list page and the portfolio facts always;
 * the open Campaign's own read too, except after a removal (archive, delete), whose by-id read has
 * nothing left to show.
 */
export function useCampaignRefresh({
  directory,
  detail,
  selectedCampaignId,
}: {
  directory: Pick<CampaignDirectory, "campaignPageQuery" | "portfolioQuery">;
  detail: Pick<CampaignDetail, "selectedCampaignQuery">;
  selectedCampaignId: string;
}) {
  const entityStore = useEntityStore();
  const refreshCampaignList = (): Promise<unknown> =>
    Promise.all([directory.campaignPageQuery.refetch(), directory.portfolioQuery.refetch()]);
  const refreshCampaigns = (): Promise<unknown> =>
    Promise.all([
      refreshCampaignList(),
      selectedCampaignId ? detail.selectedCampaignQuery.refetch() : undefined,
    ]);
  // The sidebar's count of Campaigns needing attention changes whenever a Campaign is edited,
  // paused, resumed, archived or dismissed; read it now instead of waiting for the slow timer.
  const refreshAttentionCount = async () => {
    const failures = await entityStore.sidebarCounts.refresh(["affiliateCampaignAttention"]);
    for (const { error } of failures) {
      console.error("[sidebar-counts] could not read the Campaign attention count", error);
    }
  };
  return { refreshCampaignList, refreshCampaigns, refreshAttentionCount };
}

export type CampaignRefresh = ReturnType<typeof useCampaignRefresh>;
