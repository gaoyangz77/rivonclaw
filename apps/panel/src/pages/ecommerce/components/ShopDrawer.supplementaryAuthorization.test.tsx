// @vitest-environment jsdom
import type { ComponentProps } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ShopDrawer } from "./ShopDrawer.js";

const { store } = vi.hoisted(() => ({
  store: {
    shops: [] as unknown[],
    adsAdvertisers: [],
    adsStoreBindings: [],
    billingOverview: null,
  },
}));
vi.mock("../../../store/EntityStoreProvider.js", () => ({ useEntityStore: () => store }));
vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string, params?: Record<string, string>) =>
      params?.feature ? `${key}|${params.feature}` : key,
    i18n: { language: "en" },
  }),
}));
vi.mock("../../../components/billing/CustomerServiceBillingCta.js", () => ({
  CustomerServiceBillingCta: () => null,
}));
vi.mock("../../../components/ecommerce/ShopAiStateBadge.js", () => ({
  ShopAiStateBadge: () => null,
}));
vi.mock("./InventoryManagementTab.js", () => ({ InventoryManagementTab: () => null }));

function shop(
  authStatus: string,
  supplementaryAuthorizations: Array<Record<string, unknown>>,
) {
  return {
    id: "shop",
    shopName: "Demo",
    platformShopId: "platform-shop",
    region: "US",
    authStatus,
    refreshTokenExpiresAt: "2027-06-12T15:01:00.000Z",
    supplementaryAuthorizations,
    services: { customerService: { enabled: false }, affiliateService: { enabled: false } },
  };
}

function renderDrawer(overrides: Partial<ComponentProps<typeof ShopDrawer>> = {}) {
  const props = {
    shopId: "shop",
    isOpen: true,
    activeTab: "overview",
    onClose: vi.fn(),
    onTabChange: vi.fn(),
    upgradePrompt: false,
    warehouseMappingAvailable: false,
    oauthBusy: false,
    onReauthorize: vi.fn(),
    onAuthorizeSupplementary: vi.fn(),
    ...overrides,
  } as ComponentProps<typeof ShopDrawer>;
  render(<ShopDrawer {...props} />);
  return props;
}

afterEach(cleanup);

describe("ShopDrawer TikTok authorization section", () => {
  it("shows only the shop's own authorization when the shop has no extra entry", () => {
    store.shops = [shop("AUTHORIZED", [])];
    renderDrawer();

    expect(screen.getByText("ecommerce.supplementaryAuth.section.title")).toBeTruthy();
    expect(screen.getByText("ecommerce.supplementaryAuth.section.shopTitle")).toBeTruthy();
    expect(screen.queryByText(/section.rowTitle/)).toBeNull();
    expect(screen.queryByText("ecommerce.shopDrawer.overview.tokenExpiry")).toBeNull();
    expect(screen.queryByRole("button", { name: /reauthorize/i })).toBeNull();
  });

  it("adds a row with a button for an extra authorization that is missing", () => {
    store.shops = [
      shop("AUTHORIZED", [
        { features: ["AFFILIATE"], status: "NOT_AUTHORIZED", authorizedAt: null, expiresAt: null },
      ]),
    ];
    const props = renderDrawer();

    expect(screen.getByText(/ecommerce.supplementaryAuth.section.rowTitle/)).toBeTruthy();
    fireEvent.click(
      screen.getByRole("button", {
        name: "ecommerce.supplementaryAuth.button.authorize|ecommerce.supplementaryAuth.features.affiliate",
      }),
    );
    expect(props.onAuthorizeSupplementary).toHaveBeenCalledWith("shop");
  });

  it("offers reauthorizing the shop's own authorization when its token expired", () => {
    store.shops = [shop("TOKEN_EXPIRED", [])];
    const props = renderDrawer();

    fireEvent.click(screen.getByRole("button", { name: "ecommerce.reauthorize" }));
    expect(props.onReauthorize).toHaveBeenCalledWith("shop");
  });

  it("shows no button for an extra authorization that is in place", () => {
    store.shops = [
      shop("AUTHORIZED", [
        {
          features: ["AFFILIATE"],
          status: "AUTHORIZED",
          authorizedAt: "2026-12-01T00:00:00.000Z",
          expiresAt: "2027-06-01T00:00:00.000Z",
        },
      ]),
    ];
    renderDrawer();

    expect(screen.queryByRole("button", { name: /supplementaryAuth.button/ })).toBeNull();
  });
});
