/**
 * The two reads behind the Campaign list page (`affiliateCampaignPage`,
 * `affiliateCampaignPortfolio`), built from a plain list of Campaigns so a page test keeps one
 * list and the mocked queries agree with it.
 */

type CampaignLike = {
  status?: string;
  shopId?: string;
  dailyOutreachTarget?: number;
  sellerContactEmail?: string | null;
};

export function campaignPageFixture<T>(campaigns: readonly T[]) {
  return {
    items: [...campaigns],
    outcomeTotals: [],
    totalCount: campaigns.length,
    offset: 0,
    limit: 20,
    hasMore: false,
  };
}

export function campaignPortfolioFixture(campaigns: readonly CampaignLike[]) {
  const active = campaigns.filter((campaign) => campaign.status === "ACTIVE");
  const defaults = new Map<string, string>();
  for (const campaign of campaigns) {
    const email = campaign.sellerContactEmail?.trim();
    if (campaign.shopId && email && !defaults.has(campaign.shopId)) {
      defaults.set(campaign.shopId, email);
    }
  }
  return {
    totalCount: campaigns.length,
    activeCount: active.length,
    activeShopCount: new Set(active.map((campaign) => campaign.shopId)).size,
    activeDailyOutreachTarget: active.reduce(
      (sum, campaign) => sum + (campaign.dailyOutreachTarget ?? 0),
      0,
    ),
    sellerContactDefaults: [...defaults].map(([shopId, email]) => ({ shopId, email })),
  };
}

/** `data` of a mocked query that serves one shared object: adds the two reads derived from its `affiliateCampaigns`. */
export function withCampaignListReads(data: Record<string, unknown>): Record<string, unknown> {
  const campaigns = (data.affiliateCampaigns as CampaignLike[] | undefined) ?? [];
  return {
    ...data,
    affiliateCampaignPage: campaignPageFixture(campaigns),
    affiliateCampaignPortfolio: campaignPortfolioFixture(campaigns),
  };
}
