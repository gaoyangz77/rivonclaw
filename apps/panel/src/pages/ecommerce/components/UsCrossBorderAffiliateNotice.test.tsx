// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GQL } from "@rivonclaw/core";
import i18n from "../../../i18n/index.js";
import { AffiliatePageFrame } from "./AffiliateUi.js";
import { UsCrossBorderAffiliateNotice } from "./UsCrossBorderAffiliateNotice.js";

const mockStore = vi.hoisted(() => ({
  currentUser: { userId: "owner-1", isOwner: true } as { userId: string; isOwner: boolean } | null,
  shops: [] as Array<{
    id: string;
    platformAppId?: string | null;
    region?: string | null;
    shopName?: string | null;
    alias?: string | null;
    authStatus?: string | null;
  }>,
  platformApps: [] as Array<{
    id: string;
    market: string;
    sellerType: string;
  }>,
  fetchPlatformApps: vi.fn(async () => {}),
}));

vi.mock("../../../store/EntityStoreProvider.js", () => ({
  useEntityStore: () => mockStore,
}));

const PLATFORM_APPS = [
  { id: "app_us_local", market: GQL.PlatformMarket.Us, sellerType: GQL.PlatformSellerType.Local },
  {
    id: "app_us_cb",
    market: GQL.PlatformMarket.Us,
    sellerType: GQL.PlatformSellerType.CrossBorder,
  },
  {
    id: "app_gb_cb",
    market: GQL.PlatformMarket.Gb,
    sellerType: GQL.PlatformSellerType.CrossBorder,
  },
];

describe("UsCrossBorderAffiliateNotice", () => {
  beforeEach(async () => {
    await i18n.changeLanguage("en");
    mockStore.currentUser = { userId: "owner-1", isOwner: true };
    mockStore.shops = [];
    mockStore.platformApps = [...PLATFORM_APPS];
    mockStore.fetchPlatformApps.mockReset();
    mockStore.fetchPlatformApps.mockResolvedValue(undefined);
  });

  afterEach(() => {
    cleanup();
  });

  it("renders nothing when only US Local and UK Cross-Border shops are connected", () => {
    mockStore.shops = [
      {
        id: "shop-us-local",
        platformAppId: "app_us_local",
        region: "US",
        shopName: "GlowLab Beauty US",
        authStatus: GQL.ShopAuthStatus.Authorized,
      },
      {
        id: "shop-gb-cb",
        platformAppId: "app_gb_cb",
        region: "GB",
        shopName: "GlowLab Skincare UK",
        authStatus: GQL.ShopAuthStatus.Authorized,
      },
    ];

    render(<UsCrossBorderAffiliateNotice />);

    expect(screen.queryByTestId("affiliate-us-cross-border-notice")).toBeNull();
  });

  it("renders a page-level notice naming detected US Cross-Border shops", () => {
    mockStore.shops = [
      {
        id: "shop-us-local",
        platformAppId: "app_us_local",
        region: "US",
        shopName: "GlowLab Beauty US",
        authStatus: GQL.ShopAuthStatus.Authorized,
      },
      {
        id: "shop-us-cb",
        platformAppId: "app_us_cb",
        region: "US",
        shopName: "GlowLab Home US",
        alias: "Home US (CB)",
        authStatus: GQL.ShopAuthStatus.Authorized,
      },
    ];

    render(<UsCrossBorderAffiliateNotice />);

    const alert = screen.getByTestId("affiliate-us-cross-border-notice");
    expect(alert.textContent).toContain("Creator Outreach for US cross-border shops is coming soon");
    expect(alert.textContent).toContain("Home US (CB)");
    expect(alert.textContent).not.toContain("GlowLab Beauty US");
  });

  it("supports shopId mode for Step 1 campaign selection", () => {
    mockStore.shops = [
      {
        id: "shop-us-local",
        platformAppId: "app_us_local",
        region: "US",
        shopName: "GlowLab Beauty US",
      },
      {
        id: "shop-us-cb",
        platformAppId: "app_us_cb",
        region: "US",
        shopName: "GlowLab Home US",
      },
    ];

    const { rerender } = render(<UsCrossBorderAffiliateNotice shopId="shop-us-local" />);
    expect(screen.queryByTestId("affiliate-campaign-us-cb-shop-notice")).toBeNull();

    rerender(<UsCrossBorderAffiliateNotice shopId="shop-us-cb" />);
    const warning = screen.getByTestId("affiliate-campaign-us-cb-shop-notice");
    expect(warning.textContent).toContain("GlowLab Home US");
  });

  it("lazily triggers fetchPlatformApps once when platformApps is empty and a US shop exists", async () => {
    mockStore.platformApps = [];
    mockStore.shops = [
      {
        id: "shop-us-cb",
        platformAppId: "app_us_cb",
        region: "US",
        shopName: "GlowLab Home US",
      },
    ];

    render(<UsCrossBorderAffiliateNotice />);

    await waitFor(() => {
      expect(mockStore.fetchPlatformApps).toHaveBeenCalledTimes(1);
    });
  });

  it("mounts inside AffiliatePageFrame unless className contains is-detail-only", () => {
    mockStore.shops = [
      {
        id: "shop-us-cb",
        platformAppId: "app_us_cb",
        region: "US",
        shopName: "GlowLab Home US",
        authStatus: GQL.ShopAuthStatus.Authorized,
      },
    ];

    const { rerender } = render(
      <AffiliatePageFrame className="affiliate-team-page is-detail-only">
        <div>Detail</div>
      </AffiliatePageFrame>,
    );
    expect(screen.queryByTestId("affiliate-us-cross-border-notice")).toBeNull();

    rerender(
      <AffiliatePageFrame className="affiliate-campaign-page">
        <div>Page</div>
      </AffiliatePageFrame>,
    );
    expect(screen.getByTestId("affiliate-us-cross-border-notice")).toBeTruthy();
  });
});
