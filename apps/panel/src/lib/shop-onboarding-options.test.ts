import { describe, expect, it } from "vitest";
import { GQL } from "@rivonclaw/core";
import {
  findUsCrossBorderShops,
  isUsCrossBorderShop,
  onboardingMarkets,
  onboardingPlatforms,
  onboardingSellerTypes,
  platformAppsForOnboardingSelection,
} from "./shop-onboarding-options.js";

const apps = [
  { id: "us-local", market: "US", platform: "TIKTOK_SHOP", sellerType: "LOCAL" },
  { id: "gb-local", market: "GB", platform: "TIKTOK_SHOP", sellerType: "LOCAL" },
  { id: "nl-local", market: "NL", platform: "TIKTOK_SHOP", sellerType: "LOCAL" },
  { id: "mx-local", market: "MX", platform: "TIKTOK_SHOP", sellerType: "LOCAL" },
  {
    id: "mx-cross-border",
    market: "MX",
    platform: "TIKTOK_SHOP",
    sellerType: "CROSS_BORDER",
  },
  { id: "legacy-row", market: "ROW", platform: "TIKTOK_SHOP", sellerType: "LOCAL" },
];

describe("shop onboarding combinations", () => {
  it("derives concrete platforms and markets from available PlatformApps", () => {
    expect(onboardingPlatforms(apps)).toEqual([GQL.PlatformType.TiktokShop]);
    expect(onboardingMarkets(apps, GQL.PlatformType.TiktokShop)).toEqual([
      GQL.PlatformMarket.Us,
      GQL.PlatformMarket.Gb,
      GQL.PlatformMarket.Nl,
      GQL.PlatformMarket.Mx,
    ]);
  });

  it("derives seller types from the selected platform and market", () => {
    expect(onboardingSellerTypes(apps, "TIKTOK_SHOP", "US")).toEqual(["LOCAL"]);
    expect(onboardingSellerTypes(apps, "TIKTOK_SHOP", "MX")).toEqual(["LOCAL", "CROSS_BORDER"]);
    expect(onboardingSellerTypes(apps, "TIKTOK_SHOP", "GB")).toEqual(["LOCAL"]);
  });

  it("resolves only the exact three-part selection", () => {
    expect(platformAppsForOnboardingSelection(apps, "TIKTOK_SHOP", "MX", "CROSS_BORDER")).toEqual([
      apps[4],
    ]);
    expect(platformAppsForOnboardingSelection(apps, "TIKTOK_SHOP", "US", "CROSS_BORDER")).toEqual(
      [],
    );
    expect(platformAppsForOnboardingSelection(apps, "TIKTOK_SHOP", "ROW", "LOCAL")).toEqual([]);
  });

  it("does not expose legacy ROW routing records as real markets", () => {
    expect(onboardingMarkets([apps[5]], "TIKTOK_SHOP")).toEqual([]);
  });

  it("offers Brazil when its authorization app is available", () => {
    const brazilApp = {
      id: "br-local",
      market: GQL.PlatformMarket.Br,
      platform: GQL.PlatformType.TiktokShop,
      sellerType: GQL.PlatformSellerType.Local,
    };
    const availableApps = [...apps, brazilApp];
    expect(onboardingMarkets(availableApps, "TIKTOK_SHOP")).toContain("BR");
    expect(onboardingSellerTypes(availableApps, "TIKTOK_SHOP", "BR")).toEqual(["LOCAL"]);
    expect(platformAppsForOnboardingSelection(availableApps, "TIKTOK_SHOP", "BR", "LOCAL")).toEqual([
      brazilApp,
    ]);
  });

  it("detects US Cross-Border shops via platformAppId and market/region", () => {
    const platformApps = [
      { id: "us-local", market: GQL.PlatformMarket.Us, sellerType: GQL.PlatformSellerType.Local },
      {
        id: "us-cb",
        market: GQL.PlatformMarket.Us,
        sellerType: GQL.PlatformSellerType.CrossBorder,
      },
      {
        id: "gb-cb",
        market: GQL.PlatformMarket.Gb,
        sellerType: GQL.PlatformSellerType.CrossBorder,
      },
      {
        id: "legacy-cb",
        market: GQL.PlatformMarket.Row,
        sellerType: GQL.PlatformSellerType.CrossBorder,
      },
    ];
    const shops = [
      { id: "s1", platformAppId: "us-local", region: "US", shopName: "US Local Shop" },
      { id: "s2", platformAppId: "us-cb", region: "US", shopName: "US CB Shop" },
      { id: "s3", platformAppId: "gb-cb", region: "GB", shopName: "UK CB Shop" },
      { id: "s4", platformAppId: "legacy-cb", region: "US", shopName: "Legacy US CB" },
      { id: "s5", platformAppId: null, region: "US", shopName: "Missing App" },
    ];

    expect(isUsCrossBorderShop(null, platformApps)).toBe(false);
    expect(isUsCrossBorderShop(shops[0], platformApps)).toBe(false);
    expect(isUsCrossBorderShop(shops[1], platformApps)).toBe(true);
    expect(isUsCrossBorderShop(shops[2], platformApps)).toBe(false);
    expect(isUsCrossBorderShop(shops[3], platformApps)).toBe(true);
    expect(isUsCrossBorderShop(shops[4], platformApps)).toBe(false);
    expect(findUsCrossBorderShops(shops, platformApps).map((s) => s.id)).toEqual(["s2", "s4"]);
  });
});
