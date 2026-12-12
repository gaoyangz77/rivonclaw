import { useEffect } from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import {
  TkAlert,
  TkBadge,
  TkButton,
  TkCluster,
  TkEmptyState,
  TkFormStack,
  TkLoadingState,
  TkPanel,
  TkPanelBody,
  TkSection,
  TkTableFrame,
  TkTabs,
  TkText,
  type TkBadgeTone,
} from "../../../components/design-system/index.js";
import type { Shop, ShopWarehouse, Warehouse } from "@rivonclaw/core/models";
import { Select } from "../../../components/inputs/Select.js";
import { RefreshIcon } from "../../../components/icons.js";
import { useEntityStore } from "../../../store/EntityStoreProvider.js";

interface InventoryManagementTabProps {
  shop: Shop;
}

function formatWarehouseOption(warehouse: Warehouse) {
  const code = warehouse.code || warehouse.externalWarehouseId;
  const suffix = [code, warehouse.regionCode].filter(Boolean).join(" · ");
  return suffix ? `${warehouse.name} (${suffix})` : warehouse.name;
}

function platformWarehouseCode(shopWarehouse: ShopWarehouse) {
  return shopWarehouse.platformEntityId || shopWarehouse.platformWarehouseId;
}

function shopWarehouseMappingState(shopWarehouse: ShopWarehouse) {
  return shopWarehouse.warehouseId ? "MAPPED" : "UNMAPPED";
}

function shopWarehouseRoleDirection(type: string) {
  if (type === "RETURN") return "\u2190";
  if (type === "SALES") return "\u2192";
  return "";
}

function shopWarehouseRoleTone(type: string): TkBadgeTone {
  if (type === "RETURN") return "warning";
  if (type === "SALES") return "accent";
  return "neutral";
}

interface ShopWarehouseRow {
  shopWarehouse: ShopWarehouse;
  mappedWarehouse: Warehouse | null;
  isReadOnlyMapping: boolean;
}

export const InventoryManagementTab = observer(function InventoryManagementTab({
  shop,
}: InventoryManagementTabProps) {
  const { t } = useTranslation();
  const entityStore = useEntityStore();
  const inventory = entityStore.ecommerceInventory;

  const shopWarehouses = entityStore.shopWarehouses.filter(
    (warehouse) => warehouse.shopId === shop.id,
  );
  const canonicalWarehouses = entityStore.warehouses.filter(
    (warehouse) => warehouse.status === "ACTIVE",
  );
  const manuallyMappableWarehouses = canonicalWarehouses.filter(
    (warehouse) => warehouse.warehouseType !== "OFFICIAL_PLATFORM",
  );
  const activeShopWarehouseTab = inventory.getShopWarehouseTab(shop.id);

  useEffect(() => {
    inventory.fetchShopInventory(shop.id).catch(() => {});
  }, [inventory, shop.id]);

  const shopWarehouseRows: ShopWarehouseRow[] = shopWarehouses.map((shopWarehouse) => {
    const mappedWarehouse = shopWarehouse.warehouseId
      ? (canonicalWarehouses.find((warehouse) => warehouse.id === shopWarehouse.warehouseId) ??
        null)
      : null;
    const isOfficialMapping = mappedWarehouse?.warehouseType === "OFFICIAL_PLATFORM";

    return {
      shopWarehouse,
      mappedWarehouse,
      isReadOnlyMapping: isOfficialMapping,
    };
  });
  const readOnlyWarehouseRows = shopWarehouseRows.filter((row) => row.isReadOnlyMapping);
  const editableWarehouseRows = shopWarehouseRows.filter((row) => !row.isReadOnlyMapping);
  const activeWarehouseRows =
    activeShopWarehouseTab === "official" ? readOnlyWarehouseRows : editableWarehouseRows;

  const warehouseOptions = manuallyMappableWarehouses.map((warehouse) => ({
    value: warehouse.id,
    label: formatWarehouseOption(warehouse),
    description: t(`ecommerce.inventory.warehouseProviders.${warehouse.provider}`, {
      defaultValue: warehouse.provider,
    }),
  }));

  return (
    <TkSection
      title={t("ecommerce.inventory.shopWarehouses")}
      description={t("ecommerce.inventory.shopWarehousesHint")}
      action={
        <TkButton
          size="sm"
          leadingIcon={<RefreshIcon />}
          loading={inventory.isShopSyncing(shop.id)}
          onClick={() => inventory.syncShopWarehouses(shop.id).catch(() => {})}
        >
          {inventory.isShopSyncing(shop.id)
            ? t("common.loading")
            : t("ecommerce.inventory.syncShopWarehouses")}
        </TkButton>
      }
    >
      <TkFormStack>
        {inventory.shopInventoryError && (
          <TkAlert tone="danger">{inventory.shopInventoryError}</TkAlert>
        )}

        {inventory.isShopInventoryLoading(shop.id) && shopWarehouses.length === 0 ? (
          <TkLoadingState label={t("common.loading")} />
        ) : shopWarehouses.length === 0 ? (
          <TkEmptyState
            title={t("ecommerce.inventory.noShopWarehouses")}
            action={
              <TkButton
                variant="primary"
                size="sm"
                onClick={() => inventory.syncShopWarehouses(shop.id).catch(() => {})}
                disabled={inventory.isShopSyncing(shop.id)}
              >
                {inventory.isShopSyncing(shop.id)
                  ? t("common.loading")
                  : t("ecommerce.inventory.syncShopWarehouses")}
              </TkButton>
            }
          />
        ) : (
          <TkPanel padding="none">
            <TkTabs
              items={[
                {
                  id: "thirdParty",
                  label: t("ecommerce.inventory.thirdPartyWarehouseTab"),
                  count: editableWarehouseRows.length,
                },
                {
                  id: "official",
                  label: t("ecommerce.inventory.officialWarehouseTab"),
                  count: readOnlyWarehouseRows.length,
                },
              ]}
              value={activeShopWarehouseTab}
              onChange={(value) =>
                inventory.setShopWarehouseTab(shop.id, value as "thirdParty" | "official")
              }
              label={t("ecommerce.inventory.shopWarehouseMapping")}
            />

            {activeWarehouseRows.length === 0 ? (
              <TkPanelBody>
                <TkText as="p" tone="muted" size="supporting">
                  {activeShopWarehouseTab === "official"
                    ? t("ecommerce.inventory.noOfficialShopWarehouses")
                    : t("ecommerce.inventory.noThirdPartyShopWarehouses")}
                </TkText>
              </TkPanelBody>
            ) : (
              <TkTableFrame variant="embedded">
                <table className="inventory-mapping-table">
                  <thead>
                    <tr>
                      <th>{t("ecommerce.inventory.shopWarehouseColumn")}</th>
                      <th className="tk-v1-table-cell-shrink">
                        {t("ecommerce.inventory.warehouseStatusColumn")}
                      </th>
                      <th>{t("ecommerce.inventory.canonicalWarehouseColumn")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {activeWarehouseRows.map(
                      ({ shopWarehouse, mappedWarehouse, isReadOnlyMapping }) => {
                        const saving = inventory.isShopWarehouseMappingSaving(shopWarehouse.id);
                        const mappingState = shopWarehouseMappingState(shopWarehouse);

                        return (
                          <tr key={shopWarehouse.id}>
                            <td>
                              <TkCluster gap="sm">
                                <strong>{shopWarehouse.name}</strong>
                                {shopWarehouse.isDefault && (
                                  <TkBadge tone="accent">
                                    {t("ecommerce.inventory.defaultWarehouse")}
                                  </TkBadge>
                                )}
                                <TkBadge tone={shopWarehouseRoleTone(shopWarehouse.warehouseType)}>
                                  {shopWarehouseRoleDirection(shopWarehouse.warehouseType)}{" "}
                                  {t(
                                    `ecommerce.inventory.shopWarehouseTypes.${shopWarehouse.warehouseType}`,
                                    { defaultValue: shopWarehouse.warehouseType },
                                  )}
                                </TkBadge>
                              </TkCluster>
                              <TkText
                                as="div"
                                tone="muted"
                                size="supporting"
                                truncate
                                title={platformWarehouseCode(shopWarehouse)}
                              >
                                {platformWarehouseCode(shopWarehouse)}
                              </TkText>
                            </td>
                            <td className="tk-v1-table-cell-shrink">
                              <TkBadge tone={shopWarehouse.warehouseId ? "success" : "neutral"}>
                                {t(`ecommerce.inventory.mappingState.${mappingState}`, {
                                  defaultValue: mappingState,
                                })}
                              </TkBadge>
                            </td>
                            <td>
                              {isReadOnlyMapping ? (
                                <>
                                  <TkText as="div" strong truncate>
                                    {mappedWarehouse ? formatWarehouseOption(mappedWarehouse) : "\u2014"}
                                  </TkText>
                                  <TkText as="div" tone="muted" size="supporting">
                                    {t("ecommerce.inventory.managedByPlatform")}
                                  </TkText>
                                </>
                              ) : (
                                <div className="inventory-mapping-control">
                                  <Select
                                    value={shopWarehouse.warehouseId ?? ""}
                                    onChange={(warehouseId) => {
                                      inventory
                                        .writeShopWarehouseMapping(
                                          shop.id,
                                          shopWarehouse.id,
                                          warehouseId || null,
                                        )
                                        .catch(() => {});
                                    }}
                                    options={warehouseOptions}
                                    disabled={saving}
                                    searchable
                                    className="input-full"
                                  />
                                  <TkButton
                                    size="sm"
                                    onClick={() =>
                                      inventory
                                        .writeShopWarehouseMapping(shop.id, shopWarehouse.id, null)
                                        .catch(() => {})
                                    }
                                    disabled={saving || !shopWarehouse.warehouseId}
                                  >
                                    {saving
                                      ? t("common.loading")
                                      : t("ecommerce.inventory.clearMapping")}
                                  </TkButton>
                                </div>
                              )}
                            </td>
                          </tr>
                        );
                      },
                    )}
                  </tbody>
                </table>
              </TkTableFrame>
            )}
          </TkPanel>
        )}
      </TkFormStack>
    </TkSection>
  );
});
