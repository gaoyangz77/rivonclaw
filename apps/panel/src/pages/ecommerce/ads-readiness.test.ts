import { describe, expect, it } from "vitest";
import type { AdsAdvertiser, AdsStoreBinding, Shop } from "@rivonclaw/core/models";
import {
  createAdsReadinessIndex,
  findAdsBindingsForShop,
  findExclusiveAuthorizedAdvertiserId,
  filterAuthorizedAdsBindings,
  resolveShopAdsReadiness,
} from "./ads-readiness.js";

function shop(platformShopId: string): Shop {
  return { platformShopId } as Shop;
}

function binding(
  advertiserId: string,
  exclusiveAuthorizedAdvertiserId: string | null,
): AdsStoreBinding {
  return {
    advertiserId,
    storeId: "store-1",
    exclusiveAuthorizedAdvertiserId,
  } as AdsStoreBinding;
}

function advertiser(advertiserId: string, status = "AUTHORIZED"): AdsAdvertiser {
  return {
    id: `mongo-${advertiserId}`,
    advertiserId,
    auth: { status },
  } as AdsAdvertiser;
}

describe("shop Ads readiness", () => {
  it("keeps every advertiser-store access row instead of selecting only the first account", () => {
    const bindings = [
      binding("advertiser-1", "advertiser-2"),
      binding("advertiser-2", "advertiser-2"),
    ];
    const advertisers = [advertiser("advertiser-1"), advertiser("advertiser-2")];

    expect(findAdsBindingsForShop(shop("store-1"), bindings)).toHaveLength(2);
    expect(findExclusiveAuthorizedAdvertiserId(bindings)).toBe("advertiser-2");

    const readiness = resolveShopAdsReadiness(shop("store-1"), advertisers, bindings);
    expect(readiness.status).toBe("connected");
    expect(readiness.bindings).toHaveLength(2);
    expect(readiness.binding?.advertiserId).toBe("advertiser-2");
    expect(readiness.exclusiveAuthorizedAdvertiserId).toBe("advertiser-2");
  });

  it("does not claim a current GMV Max account when synced rows disagree", () => {
    const bindings = [
      binding("advertiser-1", "advertiser-1"),
      binding("advertiser-2", "advertiser-2"),
    ];

    expect(findExclusiveAuthorizedAdvertiserId(bindings)).toBeNull();
  });

  it("excludes store accesses whose advertiser is no longer authorized", () => {
    const bindings = [binding("advertiser-1", null), binding("advertiser-2", null)];
    const advertisers = [advertiser("advertiser-1", "DISCONNECTED"), advertiser("advertiser-2")];

    expect(filterAuthorizedAdsBindings(advertisers, bindings)).toEqual([bindings[1]]);
    expect(resolveShopAdsReadiness(shop("store-1"), advertisers, bindings).bindings).toEqual([
      bindings[1],
    ]);
  });

  it("still reports an uncovered shop when there are no matching accesses", () => {
    const advertisers = [advertiser("advertiser-2")];
    const readiness = resolveShopAdsReadiness(shop("store-2"), advertisers, [
      binding("advertiser-1", null),
    ]);

    expect(readiness.status).toBe("needs_link");
    expect(readiness.bindings).toEqual([]);
  });

  it("matches direct resolution across connected, needs_link, and needs_advertiser shops in createAdsReadinessIndex", () => {
    const advertisers = [
      { ...advertiser("adv-10"), advertiserName: "Account 10" },
      { ...advertiser("adv-2"), advertiserName: "Account 2" },
      { ...advertiser("adv-3", "REVOKED"), advertiserName: "Revoked 3" },
    ] as AdsAdvertiser[];
    const bindings = [
      { id: "b1", storeId: "store-1", advertiserId: "adv-10", adsAdvertiserId: "mongo-adv-10", exclusiveAuthorizedAdvertiserId: "adv-2" },
      { id: "b2", storeId: "store-1", advertiserId: "adv-2", adsAdvertiserId: "mongo-adv-2", exclusiveAuthorizedAdvertiserId: "adv-2" },
      { id: "b3", storeId: "store-1", advertiserId: "adv-3", adsAdvertiserId: "mongo-adv-3", exclusiveAuthorizedAdvertiserId: null },
      { id: "b4", storeId: "store-2", advertiserId: "adv-3", adsAdvertiserId: "mongo-adv-3", exclusiveAuthorizedAdvertiserId: null },
    ] as AdsStoreBinding[];

    const index = createAdsReadinessIndex(advertisers, bindings);

    const store1 = shop("store-1");
    const store2 = shop("store-2");
    const store3 = shop("");

    expect(index.resolveShopReadiness(store1)).toEqual(
      resolveShopAdsReadiness(store1, advertisers, bindings),
    );
    expect(index.resolveShopReadiness(store2)).toEqual(
      resolveShopAdsReadiness(store2, advertisers, bindings),
    );
    expect(index.resolveShopReadiness(store3)).toEqual(
      resolveShopAdsReadiness(store3, advertisers, bindings),
    );

    const accounts = index.resolveShopAccounts(index.resolveShopReadiness(store1).bindings);
    expect(accounts.map((entry) => entry.advertiser?.advertiserName)).toEqual([
      "Account 2",
      "Account 10",
    ]);

    const noAuthIndex = createAdsReadinessIndex([advertiser("adv-3", "REVOKED")], bindings);
    expect(noAuthIndex.resolveShopReadiness(store2).status).toBe("needs_advertiser");
  });
});
