// @vitest-environment jsdom
import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { GQL } from "@rivonclaw/core";
import { useWarehouseMappingAvailable } from "./useWarehouseMappingAvailable.js";

const store = vi.hoisted(() => ({
  currentUser: null as { permissionScopes: string[] } | null,
  wmsAccounts: [] as Array<{ id: string }>,
  ecommerceInventory: { fetchWmsInventory: vi.fn() },
}));
vi.mock("../../../store/EntityStoreProvider.js", () => ({ useEntityStore: () => store }));

beforeEach(() => {
  store.currentUser = { permissionScopes: [GQL.PermissionScope.Inventory] };
  store.wmsAccounts = [{ id: "wms-1" }];
  store.ecommerceInventory.fetchWmsInventory.mockReset().mockResolvedValue(undefined);
});

describe("useWarehouseMappingAvailable", () => {
  it("is on with the inventory feature and a WMS account, and loads the WMS accounts", () => {
    const { result } = renderHook(() => useWarehouseMappingAvailable());

    expect(result.current).toBe(true);
    expect(store.ecommerceInventory.fetchWmsInventory).toHaveBeenCalledTimes(1);
  });

  it("is off without a WMS account", () => {
    store.wmsAccounts = [];
    const { result } = renderHook(() => useWarehouseMappingAvailable());

    expect(result.current).toBe(false);
  });

  it("is off, and loads nothing, without the inventory feature", () => {
    store.currentUser = { permissionScopes: [GQL.PermissionScope.ShopManagement] };
    const { result } = renderHook(() => useWarehouseMappingAvailable());

    expect(result.current).toBe(false);
    expect(store.ecommerceInventory.fetchWmsInventory).not.toHaveBeenCalled();
  });
});
