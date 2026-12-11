import { useEffect } from "react";

import { GQL } from "@rivonclaw/core";

import {
  completeOnboardingMilestone,
  resolveEffectiveMilestones,
  shouldShowModuleNuxBanner,
  syncRealShopPresence,
  useOnboardingState,
} from "../../../lib/onboarding-state.js";

import { useEntityStore } from "../../../store/EntityStoreProvider.js";

type PanelShop = ReturnType<typeof useEntityStore>["shops"][number];

/**
 * The onboarding facts the Campaign page reacts to: whether the seller has real Campaigns, which
 * milestones are done, whether the module banner shows. Completes the quickstart milestone once a
 * real Campaign exists and records that a real shop is connected.
 */
export function useCampaignNux({
  shops,
  shopsLoading,
  campaignPortfolioTotal,
  portfolioLoading,
}: {
  shops: readonly PanelShop[];
  shopsLoading: boolean;
  campaignPortfolioTotal: number;
  portfolioLoading: boolean;
}) {
  const entityStore = useEntityStore();
  const onboardingState = useOnboardingState();
  const isOwner = entityStore?.currentUser?.isOwner ?? true;
  const hasRealCampaigns = campaignPortfolioTotal > 0;
  const effectiveMilestones = resolveEffectiveMilestones(onboardingState, {
    shopCount: shops.length,
    hasAnyCsEnabled: (entityStore?.shops ?? []).some((shop) =>
      Boolean((shop as { services?: GQL.Shop["services"] }).services?.customerService?.enabled),
    ),
    hasAnyAffiliateCampaign: hasRealCampaigns,
  });
  const allCoreOnboardingDone =
    effectiveMilestones.shopConnectedAndDiagnosed &&
    effectiveMilestones.affiliateQuickstartDone &&
    effectiveMilestones.csQuickstartDone;
  const showAffiliateNuxBanner = shouldShowModuleNuxBanner(onboardingState, {
    moduleKey: "affiliate",
    isOwner,
    allCoreDone: allCoreOnboardingDone,
    alreadyConfigured: hasRealCampaigns || effectiveMilestones.affiliateQuickstartDone,
  });

  useEffect(() => {
    if (
      isOwner &&
      !portfolioLoading &&
      hasRealCampaigns &&
      !onboardingState.milestones.affiliateQuickstartDone
    ) {
      completeOnboardingMilestone("affiliateQuickstartDone");
    }
  }, [
    portfolioLoading,
    hasRealCampaigns,
    isOwner,
    onboardingState.milestones.affiliateQuickstartDone,
  ]);

  useEffect(() => {
    if (!shopsLoading && shops.length > 0) {
      syncRealShopPresence(true);
    }
  }, [shops.length, shopsLoading]);

  return {
    isOwner,
    hasRealCampaigns,
    effectiveMilestones,
    allCoreOnboardingDone,
    showAffiliateNuxBanner,
    lastCreatedCampaignId: onboardingState.lastCreatedCampaignId,
  };
}
