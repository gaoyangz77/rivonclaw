// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import i18n from "../../i18n/index.js";
import { plainPlanStore, plainUser } from "../../../test/plan-notice-fixtures.js";
import { InventoryManagementPage } from "./InventoryManagementPage.js";

const state = vi.hoisted(() => ({ store: {} as Record<string, unknown> }));
vi.mock("../../store/EntityStoreProvider.js", () => ({ useEntityStore: () => state.store }));
vi.mock("./components/AddWmsAccountModal.js", () => ({ AddWmsAccountModal: () => null }));
vi.mock("./components/InventoryGoodModal.js", () => ({ InventoryGoodModal: () => null }));
vi.mock("./components/InventoryGoodsTableSection.js", () => ({ InventoryGoodsTableSection: () => null }));
vi.mock("./components/WmsInventoryGoodsSyncModal.js", () => ({ WmsInventoryGoodsSyncModal: () => null }));

const account = {
  id: "wms-1",
  label: "Main WMS",
  provider: "YEJOIN",
  declaredValueCurrency: "USD",
  endpoint: "https://wms.example.test",
  lastSyncedAt: null,
  lastSyncError: null,
};

function inventory(overrides: Record<string, unknown> = {}) {
  return {
    wmsInventoryLoading: false,
    wmsInventoryError: null,
    wmsInventoryPlanRefusal: null,
    fetchWmsInventory: vi.fn(async () => {}),
    fetchInventoryGoods: vi.fn(async () => {}),
    setAddWmsAccountModalOpen: vi.fn(),
    isWmsAccountExpanded: () => false,
    isWmsAccountSyncing: () => false,
    isWmsAccountDeleting: () => false,
    isWmsInventoryGoodsWorkflowBusy: () => false,
    ...overrides,
  };
}

function mount(plan: ReturnType<typeof plainPlanStore>, ecommerceInventory = inventory()) {
  state.store = {
    currentUser: plainUser(),
    copilotPlan: plan,
    ecommerceInventory,
    wmsAccounts: [account],
    warehouses: [],
  };
  render(<InventoryManagementPage />);
  return ecommerceInventory;
}

const button = (name: string) => screen.getByRole("button", { name }) as HTMLButtonElement;

beforeEach(async () => {
  await i18n.changeLanguage("en");
});
afterEach(cleanup);

describe("InventoryManagementPage plan notices (ADR-136)", () => {
  it("changes nothing while credit plans are off", () => {
    mount(plainPlanStore({ enabled: false }));
    expect(screen.queryByText("Inventory management: Not included in your plan")).toBeNull();
    expect(button("Add WMS account").disabled).toBe(false);
    expect(button("Sync warehouses").disabled).toBe(false);
  });

  it("tells a plan without the WMS feature at the top and disables every WMS write and sync", () => {
    mount(plainPlanStore({ enabled: true, group: "PROFESSIONAL" }));
    expect(screen.getByText("Inventory management: Not included in your plan")).toBeTruthy();
    expect(screen.getByText("Professional doesn't include this feature. Upgrade to Growth or higher to unlock it.")).toBeTruthy();
    expect(screen.getByRole("button", { name: "View plans" })).toBeTruthy();
    for (const name of ["Add WMS account", "Sync warehouses", "Edit"]) {
      expect(button(name).disabled, name).toBe(true);
    }
    // The rarer row actions sit in the row's menu; they are disabled there too.
    fireEvent.click(screen.getByRole("button", { name: /Main WMS/ }));
    for (const name of ["Sync catalog items", "Delete"]) {
      const item = screen.getByRole("menuitem", { name }) as HTMLButtonElement;
      expect(item.disabled, name).toBe(true);
    }
  });

  it("offers everything to a plan that has the feature", () => {
    mount(plainPlanStore({ enabled: true, group: "GROWTH" }));
    expect(screen.queryByText("Inventory management: Not included in your plan")).toBeNull();
    expect(button("Add WMS account").disabled).toBe(false);
  });

  it("shows a refused WMS request as the plan notice instead of the raw message", () => {
    mount(
      plainPlanStore({ enabled: true, group: "GROWTH" }),
      inventory({
        wmsInventoryPlanRefusal: {
          kind: "feature",
          feature: "WMS_INVENTORY",
          currentFeatureGroup: "STARTER",
          requiredFeatureGroup: "GROWTH",
        },
      }),
    );
    const section = screen.getByText("WMS accounts").closest("[data-tutorial-id='shops-wms']") as HTMLElement;
    expect(within(section).getByText("Starter doesn't include this feature. Upgrade to Growth or higher to unlock it.")).toBeTruthy();
  });

  it("keeps showing the raw message of a failure that is not the plan's", () => {
    mount(plainPlanStore({ enabled: true, group: "GROWTH" }), inventory({ wmsInventoryError: "sync timed out" }));
    expect(screen.getByText("sync timed out")).toBeTruthy();
  });
});
