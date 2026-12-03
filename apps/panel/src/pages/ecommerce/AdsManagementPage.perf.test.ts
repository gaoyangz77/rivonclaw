import { describe, expect, it } from "vitest";
import type { AdsAdvertiser, AdsStoreBinding, Shop } from "@rivonclaw/core/models";
import { buildShopCoverageGroups, createAdsReadinessIndex } from "./ads-readiness.js";

function makeFixtures() {
  const shops: Shop[] = Array.from({ length: 200 }, (_, i) => ({
    id: `shop-${i}`,
    platformShopId: `store-${i}`,
    collectionKey: `seller:${i % 50}`,
    shopName: `Seller ${i % 50} Shop ${i}`,
    alias: null,
    region: i % 2 === 0 ? "US" : "GB",
    platform: "TIKTOK_SHOP",
    authStatus: "AUTHORIZED",
  })) as unknown as Shop[];

  const advertisers: AdsAdvertiser[] = Array.from({ length: 1000 }, (_, i) => ({
    id: `mongo-adv-${i}`,
    advertiserId: `adv-${i}`,
    advertiserName: `Advertiser ${i}`,
    advertiserRole: "STANDARD",
    currency: "USD",
    platform: "TIKTOK_ADS",
    syncHealthStatus: i % 10 === 0 ? "FAILED" : "HEALTHY",
    syncIssueCode: null,
    syncIssueMessage: null,
    lastBiSyncError: null,
    auth: {
      status: i % 20 === 0 ? "REVOKED" : "AUTHORIZED",
      accessTokenExpiresAt: null,
    },
  })) as unknown as AdsAdvertiser[];

  const bindings: AdsStoreBinding[] = Array.from({ length: 10_000 }, (_, i) => {
    const shopIdx = i % 200;
    const advIdx = (shopIdx * 5 + Math.floor(i / 200)) % 1000;
    return {
      id: `binding-${i}`,
      advertiserId: `adv-${advIdx}`,
      adsAdvertiserId: `mongo-adv-${advIdx}`,
      storeId: `store-${shopIdx}`,
      exclusiveAuthorizedAdvertiserId: shopIdx % 2 === 0 ? `adv-${(shopIdx * 5) % 1000}` : null,
      isGmvMaxAvailable: shopIdx % 3 === 0,
    };
  }) as unknown as AdsStoreBinding[];

  return { shops, advertisers, bindings };
}

describe("AdsManagementPage readiness & coverage performance", () => {
  it("builds readiness index and coverage groups for 200 shops, 1,000 advertisers, and 10,000 bindings in under 25 ms", () => {
    const { shops, advertisers, bindings } = makeFixtures();

    // Warm up JIT once so V8 tiering doesn't dominate the single-run measurement
    const warmIndex = createAdsReadinessIndex(advertisers.slice(0, 50), bindings.slice(0, 200));
    buildShopCoverageGroups(
      shops.slice(0, 10),
      advertisers.slice(0, 50),
      bindings.slice(0, 200),
      warmIndex,
    );

    const start = performance.now();
    const index = createAdsReadinessIndex(advertisers, bindings);
    const groups = buildShopCoverageGroups(shops, advertisers, bindings, index);
    const elapsedMs = performance.now() - start;

    expect(groups).toHaveLength(50);
    expect(groups.reduce((sum, group) => sum + group.rows.length, 0)).toBe(200);
    expect(index.hasAuthorizedAdvertiser).toBe(true);
    expect(elapsedMs).toBeLessThan(25);
  });
});
