import { useEffect } from "react";
import { GQL } from "@rivonclaw/core";
import { useEntityStore } from "../../../store/EntityStoreProvider.js";

/**
 * Whether a shop's warehouse-mapping tab exists: the account holds the inventory plan feature (the
 * INVENTORY scope, the same one that opens the inventory page) and has connected a WMS account.
 * The WMS accounts are read here because only the inventory page loads them otherwise.
 *
 * Call it from an observer component: it reads the entity store.
 */
export function useWarehouseMappingAvailable(): boolean {
  const entityStore = useEntityStore();
  const user = entityStore.currentUser;
  const hasInventoryFeature = Boolean(
    user?.permissionScopes.includes(GQL.PermissionScope.Inventory),
  );

  useEffect(() => {
    if (!hasInventoryFeature) return;
    entityStore.ecommerceInventory.fetchWmsInventory().catch(() => {});
  }, [entityStore, hasInventoryFeature]);

  return hasInventoryFeature && entityStore.wmsAccounts.length > 0;
}
