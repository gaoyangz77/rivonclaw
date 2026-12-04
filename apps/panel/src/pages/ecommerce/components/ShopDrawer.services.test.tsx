// @vitest-environment jsdom
import type { ComponentProps } from "react";
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ShopDrawer } from "./ShopDrawer.js";

const { store } = vi.hoisted(() => ({
  store: {
    shops: [
      {
        id: "shop",
        shopName: "Demo",
        platformShopId: "platform-shop",
        region: "IT",
        authStatus: "AUTHORIZED",
        // Both AI services are off: the shop still has every business tab.
        services: {
          customerService: { enabled: false },
          affiliateService: { enabled: false },
        },
      },
    ],
    adsAdvertisers: [],
    adsStoreBindings: [],
    billingOverview: null,
  },
}));
vi.mock("../../../store/EntityStoreProvider.js", () => ({ useEntityStore: () => store }));
vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string) => key, i18n: { language: "en" } }),
}));
vi.mock("../../../components/billing/CustomerServiceBillingCta.js", () => ({
  CustomerServiceBillingCta: () => null,
}));
vi.mock("../../../components/ecommerce/ShopAiStateBadge.js", () => ({
  ShopAiStateBadge: ({ kind, enabled }: { kind: string; enabled: boolean }) => (
    <span data-testid={`ai-${kind}`}>{enabled ? "on" : "off"}</span>
  ),
}));
vi.mock("./AiCustomerServiceTab.js", () => ({
  AiCustomerServiceTab: () => <div>AI Customer Service tab body</div>,
}));
vi.mock("./AffiliateManagementTab.js", () => ({
  AffiliateManagementTab: () => <div>Affiliate tab body</div>,
}));
vi.mock("./InventoryManagementTab.js", () => ({
  InventoryManagementTab: () => <div>Warehouse tab body</div>,
}));

// The overview and the tab bar read only the props below; the tab bodies are stubbed.
function renderDrawer(
  overrides: Partial<ComponentProps<typeof ShopDrawer>> & { activeTab?: string } = {},
) {
  const props = {
    shopId: "shop",
    isOpen: true,
    activeTab: "overview",
    onClose: vi.fn(),
    onTabChange: vi.fn(),
    upgradePrompt: false,
    warehouseMappingAvailable: false,
    ...overrides,
  } as unknown as ComponentProps<typeof ShopDrawer>;
  return render(<ShopDrawer {...props} />);
}

afterEach(cleanup);

describe("ShopDrawer service state", () => {
  it("shows the AI state of the shop read-only, with no business switch", () => {
    renderDrawer();

    expect(screen.getByTestId("ai-customerService").textContent).toBe("off");
    expect(screen.getByTestId("ai-affiliate").textContent).toBe("off");
    expect(screen.queryByRole("switch")).toBeNull();
    expect(screen.queryByRole("checkbox")).toBeNull();
  });

  it("offers the Customer Service and Affiliate tabs whatever the AI state says", () => {
    renderDrawer();

    const tabs = within(screen.getByRole("tablist"));
    expect(
      tabs.getByRole("tab", { name: "ecommerce.shopDrawer.tabs.aiCustomerService" }),
    ).toBeTruthy();
    expect(
      tabs.getByRole("tab", { name: "ecommerce.shopDrawer.tabs.affiliateManagement" }),
    ).toBeTruthy();
  });

  it.each([
    ["aiCustomerService", "AI Customer Service tab body"],
    ["affiliateManagement", "Affiliate tab body"],
  ])("renders the %s tab body for a shop whose AI is off", (activeTab, body) => {
    renderDrawer({ activeTab } as never);

    expect(screen.getByText(body)).toBeTruthy();
  });

  it("offers the warehouse tab only where the account can map warehouses", () => {
    const { unmount } = renderDrawer();
    expect(screen.queryByRole("tab", { name: "ecommerce.inventory.shopMappings" })).toBeNull();
    unmount();

    renderDrawer({ warehouseMappingAvailable: true, activeTab: "warehouseMapping" } as never);
    expect(screen.getByRole("tab", { name: "ecommerce.inventory.shopMappings" })).toBeTruthy();
    expect(screen.getByText("Warehouse tab body")).toBeTruthy();
  });

  it("does not render the warehouse tab body when warehouse mapping is unavailable", () => {
    renderDrawer({ activeTab: "warehouseMapping" } as never);

    expect(screen.queryByText("Warehouse tab body")).toBeNull();
  });
});
