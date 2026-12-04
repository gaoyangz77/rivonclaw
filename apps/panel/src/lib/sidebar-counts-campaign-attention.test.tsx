import { describe, expect, it } from "vitest";
import { ROUTES } from "../routes.js";
import { routeCountTotal, SIDEBAR_COUNT_TONES, SIDEBAR_FETCHED_COUNT_KEYS } from "./sidebar-counts.js";

describe("Campaign attention sidebar count", () => {
  const campaignRoute = ROUTES.find((route) => route.path === "/commerce/affiliate/campaigns");

  it("is a fetched, red count on the Campaign route", () => {
    expect(SIDEBAR_FETCHED_COUNT_KEYS).toContain("affiliateCampaignAttention");
    expect(SIDEBAR_COUNT_TONES.affiliateCampaignAttention).toBe("attention");
    expect(campaignRoute?.navCount).toBe("affiliateCampaignAttention");
  });

  it("shows the store's count on that route's entry", () => {
    expect(routeCountTotal(campaignRoute?.navCount, { affiliateCampaignAttention: 4 })).toBe(4);
    expect(routeCountTotal(campaignRoute?.navCount, {})).toBeUndefined();
  });
});
