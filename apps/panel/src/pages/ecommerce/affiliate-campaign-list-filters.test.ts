import { describe, expect, it } from "vitest";
import { GQL } from "@rivonclaw/core";
import {
  CAMPAIGN_CREATOR_ADMIN_VALUE,
  campaignPageInput,
  sellerContactDefaultEmail,
  type CampaignListFilters,
} from "./affiliate-campaign-list-filters.js";

const defaults: CampaignListFilters = {
  statuses: [
    GQL.AffiliateCampaignStatus.Active,
    GQL.AffiliateCampaignStatus.Paused,
    GQL.AffiliateCampaignStatus.Draft,
  ],
  strategy: "",
  creator: "",
  createdTime: { state: "ALL_TIME" },
  needsAttentionOnly: false,
  sort: "UPDATED_DESC",
};
const supervisor = { businessDeveloperViewer: false };

describe("campaignPageInput", () => {
  it("asks for the first page of recently updated campaigns by default", () => {
    expect(campaignPageInput(defaults, 1, supervisor)).toEqual({
      statuses: ["ACTIVE", "PAUSED", "DRAFT"],
      sortBy: "UPDATED_AT",
      sortOrder: "DESC",
      offset: 0,
      limit: 20,
    });
  });

  it("turns the page number into an offset of twenty rows", () => {
    expect(campaignPageInput(defaults, 3, supervisor)).toMatchObject({ offset: 40, limit: 20 });
  });

  it("asks for only the Campaigns whose conditions look too strict when that filter is on", () => {
    expect(campaignPageInput({ ...defaults, needsAttentionOnly: true }, 1, supervisor)).toMatchObject({
      needsAttentionOnly: true,
    });
    expect(campaignPageInput(defaults, 1, supervisor)).not.toHaveProperty("needsAttentionOnly");
  });

  it("maps each sort choice to a sort key and direction", () => {
    expect(campaignPageInput({ ...defaults, sort: "CREATED_DESC" }, 1, supervisor)).toMatchObject({
      sortBy: "CREATED_AT",
      sortOrder: "DESC",
    });
    expect(campaignPageInput({ ...defaults, sort: "CREATED_ASC" }, 1, supervisor)).toMatchObject({
      sortBy: "CREATED_AT",
      sortOrder: "ASC",
    });
  });

  it("sends the strategy, a named BD, or the admin choice", () => {
    expect(
      campaignPageInput(
        { ...defaults, strategy: GQL.AffiliateCampaignSelectionStrategy.CreatorList, creator: "bd-1" },
        1,
        supervisor,
      ),
    ).toMatchObject({ strategies: ["CREATOR_LIST"], createdByBusinessDeveloperIds: ["bd-1"] });
    const admin = campaignPageInput(
      { ...defaults, creator: CAMPAIGN_CREATOR_ADMIN_VALUE },
      1,
      supervisor,
    );
    expect(admin.createdByAdmin).toBe(true);
    expect(admin.createdByBusinessDeveloperIds).toBeUndefined();
  });

  it("sends the creation time range only when it resolves to one", () => {
    expect(
      campaignPageInput(
        {
          ...defaults,
          createdTime: { state: "RANGE", geIso: "2026-12-01T00:00:00.000Z", ltIso: "2026-12-08T00:00:00.000Z" },
        },
        1,
        supervisor,
      ),
    ).toMatchObject({ createdFrom: "2026-12-01T00:00:00.000Z", createdTo: "2026-12-08T00:00:00.000Z" });
    const incomplete = campaignPageInput({ ...defaults, createdTime: { state: "INCOMPLETE" } }, 1, supervisor);
    expect(incomplete.createdFrom).toBeUndefined();
    expect(incomplete.createdTo).toBeUndefined();
  });

  it("sends a BD login neither a creator nor a strategy", () => {
    const input = campaignPageInput(
      { ...defaults, strategy: GQL.AffiliateCampaignSelectionStrategy.AiPreApproval, creator: "bd-2" },
      1,
      { businessDeveloperViewer: true },
    );
    expect(input.strategies).toBeUndefined();
    expect(input.createdByBusinessDeveloperIds).toBeUndefined();
    expect(input.createdByAdmin).toBeUndefined();
  });
});

describe("sellerContactDefaultEmail", () => {
  it("reads the shop's default from the portfolio, or nothing", () => {
    const entries = [
      { shopId: "shop-a", email: " a@a.com " },
      { shopId: "shop-b", email: "b@b.com" },
    ];
    expect(sellerContactDefaultEmail(entries, "shop-a")).toBe("a@a.com");
    expect(sellerContactDefaultEmail(entries, "shop-c")).toBe("");
    expect(sellerContactDefaultEmail([], "shop-a")).toBe("");
  });
});
