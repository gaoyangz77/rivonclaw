import { describe, expect, it, vi } from "vitest";
import { featureRefusal } from "../../../test/plan-notice-fixtures.js";
import { EcommerceInventoryModel } from "./EcommerceInventoryModel.js";

function inventoryWith(mutate: ReturnType<typeof vi.fn>) {
  return EcommerceInventoryModel.create({}, { apolloClient: { query: vi.fn(), mutate } });
}

describe("EcommerceInventoryModel plan refusals (ADR-136)", () => {
  it("keeps a refusal by the plan as structured data and no raw message", async () => {
    const refusal = featureRefusal("WMS_INVENTORY", "STARTER", "GROWTH");
    const inventory = inventoryWith(vi.fn().mockRejectedValue(refusal));
    await expect(inventory.syncWmsWarehouses("wms-1")).rejects.toBe(refusal);
    expect(inventory.wmsInventoryPlanRefusal).toEqual({
      kind: "feature",
      feature: "WMS_INVENTORY",
      currentFeatureGroup: "STARTER",
      requiredFeatureGroup: "GROWTH",
    });
    expect(inventory.wmsInventoryError).toBeNull();
  });

  it("keeps the message of any other failure and clears an earlier refusal", async () => {
    const mutate = vi
      .fn()
      .mockRejectedValueOnce(featureRefusal("WMS_INVENTORY"))
      .mockRejectedValueOnce(new Error("sync timed out"));
    const inventory = inventoryWith(mutate);
    await expect(inventory.syncWmsWarehouses("wms-1")).rejects.toBeDefined();
    await expect(inventory.syncWmsWarehouses("wms-1")).rejects.toThrow("sync timed out");
    expect(inventory.wmsInventoryPlanRefusal).toBeNull();
    expect(inventory.wmsInventoryError).toBe("sync timed out");
  });
});
