import { Fragment, useState } from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import type { Warehouse, WmsAccount } from "@rivonclaw/core/models";
import { GQL } from "@rivonclaw/core";
import { usePlanFeature } from "../../../components/billing/usePlanAccess.js";
import { PlanGateRefusal } from "../../../components/billing/PlanNotices.js";
import { ChevronDown, ChevronRight } from "lucide-react";
import { RefreshIcon } from "../../../components/icons.js";
import { TkConfirmDialog as ConfirmDialog } from "../../../components/design-system/index.js";
import {
  TkAlert,
  TkBadge,
  TkButton,
  TkCluster,
  TkEmptyState,
  TkIconButton,
  TkInfoTip,
  TkLoadingState,
  TkMenu,
  TkPanel,
  TkPanelBody,
  TkPanelHeader,
  TkTableDetailRow,
  TkTableFrame,
  TkText,
  TkHoverTip,
} from "../../../components/design-system/index.js";
import { useEntityStore } from "../../../store/EntityStoreProvider.js";
import { formatLocalizedDateTime } from "../../../lib/format-datetime.js";

interface WmsAccountTableProps {
  accounts: WmsAccount[];
  warehouses: Warehouse[];
  onAddAccount: () => void;
}

function warehouseCode(warehouse: Warehouse) {
  return warehouse.code || warehouse.externalWarehouseId || "\u2014";
}

function currencyLabel(t: (key: string, options?: any) => string, currency?: string | null) {
  return currency
    ? t(`ecommerce.inventory.currencies.${currency}`, { defaultValue: currency })
    : "\u2014";
}

export const WmsAccountTable = observer(function WmsAccountTable({
  accounts,
  warehouses,
  onAddAccount,
}: WmsAccountTableProps) {
  const { t, i18n } = useTranslation();
  const entityStore = useEntityStore();
  const inventory = entityStore.ecommerceInventory;
  // Every WMS write and sync is the WMS inventory feature of the plan (ADR-136 §4).
  const wmsLocked = usePlanFeature(GQL.PlanFeature.WmsInventory).state === "missing";
  const [deleteAccountId, setDeleteAccountId] = useState<string | null>(null);
  const deleteAccount = deleteAccountId
    ? accounts.find((account) => account.id === deleteAccountId)
    : null;

  return (
    <TkPanel padding="none" clip data-tutorial-id="shops-wms">
      <TkPanelHeader
        headingLevel={2}
        title={
          <>
            {t("ecommerce.inventory.wmsAccounts")} <TkText tone="muted">{accounts.length}</TkText>
          </>
        }
        description={t("ecommerce.inventory.wmsAccountsSubtitle")}
        actions={
          <>
            <TkIconButton
              variant="ghost"
              size="sm"
              label={t("ecommerce.inventory.refreshInventory")}
              onClick={() => inventory.fetchWmsInventory().catch(() => {})}
              loading={inventory.wmsInventoryLoading}
            >
              <RefreshIcon />
            </TkIconButton>
            <TkInfoTip label={t("ecommerce.inventory.wmsProviderSupportTooltip")} />
            <TkButton variant="primary" size="sm" onClick={onAddAccount} disabled={wmsLocked}>
              {t("ecommerce.inventory.addWmsAccount")}
            </TkButton>
          </>
        }
      />

      {(inventory.wmsInventoryPlanRefusal || inventory.wmsInventoryError) && (
        <TkPanelBody>
          {inventory.wmsInventoryPlanRefusal && (
            <PlanGateRefusal gate={inventory.wmsInventoryPlanRefusal} />
          )}
          {inventory.wmsInventoryError && (
            <TkAlert tone="danger">{inventory.wmsInventoryError}</TkAlert>
          )}
        </TkPanelBody>
      )}

      {inventory.wmsInventoryLoading && accounts.length === 0 ? (
        <TkPanelBody>
          <TkLoadingState size="inline" label={t("common.loading")} />
        </TkPanelBody>
      ) : accounts.length === 0 ? (
        <TkPanelBody>
          <TkEmptyState headingLevel={3} title={t("ecommerce.inventory.noWmsAccounts")} />
        </TkPanelBody>
      ) : (
        <TkTableFrame variant="embedded" busy={inventory.wmsInventoryLoading}>
          <table className="inventory-wms-table">
            <thead>
              <tr>
                <th className="tk-v1-table-cell-shrink" />
                <th className="inventory-wms-col-label">{t("ecommerce.inventory.label")}</th>
                <th className="tk-v1-table-cell-shrink">{t("ecommerce.inventory.provider")}</th>
                <th className="tk-v1-table-cell-shrink">{t("ecommerce.inventory.currency")}</th>
                <th className="inventory-wms-col-endpoint">{t("ecommerce.inventory.endpoint")}</th>
                <th className="tk-v1-table-cell-shrink tk-v1-table-cell-numeric">
                  {t("ecommerce.inventory.syncedWarehouses")}
                </th>
                <th className="tk-v1-table-cell-shrink">{t("ecommerce.inventory.lastSyncedAt")}</th>
                <th className="tk-v1-table-cell-shrink tk-v1-table-cell-end">
                  {t("ecommerce.table.headers.actions")}
                </th>
              </tr>
            </thead>
            <tbody>
              {accounts.map((account) => {
                const accountWarehouses = warehouses.filter(
                  (warehouse) => warehouse.sourceId === account.id,
                );
                const expanded = inventory.isWmsAccountExpanded(account.id);
                const syncing = inventory.isWmsAccountSyncing(account.id);
                const syncingGoods = inventory.isWmsInventoryGoodsWorkflowBusy(account.id);
                const deleting = inventory.isWmsAccountDeleting(account.id);
                const rowBusy = syncing || syncingGoods || deleting || wmsLocked;
                const accountId = account.id;

                return (
                  <Fragment key={accountId}>
                    <tr>
                      <td className="tk-v1-table-cell-shrink">
                        <TkIconButton
                          variant="ghost"
                          size="sm"
                          aria-expanded={expanded}
                          label={
                            expanded
                              ? t("ecommerce.inventory.collapse")
                              : t("ecommerce.inventory.expand")
                          }
                          onClick={() => inventory.toggleWmsAccountExpanded(accountId)}
                        >
                          {expanded ? (
                            <ChevronDown strokeWidth={1.75} aria-hidden="true" />
                          ) : (
                            <ChevronRight strokeWidth={1.75} aria-hidden="true" />
                          )}
                        </TkIconButton>
                      </td>
                      <td>
                        <TkCluster gap="sm" align="center">
                          <TkHoverTip onlyWhenClipped className="tk-v1-table-record-name" label={account.label}>
                            {account.label}
                          </TkHoverTip>
                          {account.lastSyncError && (
                            <TkBadge tone="danger">{t("ecommerce.inventory.syncError")}</TkBadge>
                          )}
                        </TkCluster>
                      </td>
                      <td className="tk-v1-table-cell-shrink">
                        {t(`ecommerce.inventory.providers.${account.provider}`, {
                          defaultValue: account.provider,
                        })}
                      </td>
                      <td className="tk-v1-table-cell-shrink">
                        {currencyLabel(t, account.declaredValueCurrency)}
                      </td>
                      <td>
                        <TkHoverTip onlyWhenClipped className="tk-v1-table-truncate" label={account.endpoint}>
                          {account.endpoint}
                        </TkHoverTip>
                      </td>
                      <td className="tk-v1-table-cell-shrink tk-v1-table-cell-numeric">
                        {accountWarehouses.length}
                      </td>
                      <td className="tk-v1-table-cell-shrink">
                        {formatLocalizedDateTime(account.lastSyncedAt, i18n.language)}
                      </td>
                      <td className="tk-v1-table-cell-shrink tk-v1-table-cell-end">
                        <TkCluster nowrap justify="end">
                          <TkButton
                            variant="secondary"
                            size="sm"
                            onClick={() => inventory.syncWmsWarehouses(accountId).catch(() => {})}
                            disabled={rowBusy}
                          >
                            {syncing
                              ? t("common.loading")
                              : t("ecommerce.inventory.syncWarehouses")}
                          </TkButton>
                          <TkButton
                            variant="secondary"
                            size="sm"
                            onClick={() => inventory.openEditWmsAccountModal(account)}
                            disabled={rowBusy}
                          >
                            {t("common.edit")}
                          </TkButton>
                          <TkMenu
                            label={`${t("ecommerce.table.headers.actions")}: ${account.label}`}
                            triggerLabel={"\u2026"}
                            triggerAriaLabel={`${t("ecommerce.table.headers.actions")}: ${account.label}`}
                            triggerVariant="ghost"
                            triggerSize="sm"
                            placement="bottom-end"
                            items={[
                              {
                                id: "sync-goods",
                                label: syncingGoods
                                  ? t("common.loading")
                                  : t("ecommerce.inventory.syncInventoryGoods"),
                                disabled: rowBusy,
                                onSelect: () =>
                                  inventory
                                    .startWmsInventoryGoodsSyncWorkflow(accountId)
                                    .catch(() => {}),
                              },
                              { type: "separator", id: "separator" },
                              {
                                id: "delete",
                                label: deleting ? t("common.loading") : t("common.delete"),
                                tone: "danger",
                                disabled: rowBusy,
                                onSelect: () => setDeleteAccountId(accountId),
                              },
                            ]}
                          />
                        </TkCluster>
                      </td>
                    </tr>
                    {expanded && (
                      <TkTableDetailRow colSpan={8} indent>
                        {account.lastSyncError && (
                          <TkAlert tone="danger">{account.lastSyncError}</TkAlert>
                        )}
                        {accountWarehouses.length === 0 ? (
                          <TkText as="p" tone="muted">
                            {t("ecommerce.inventory.noSyncedWarehouses")}
                          </TkText>
                        ) : (
                          <TkTableFrame variant="embedded" compact>
                            <table className="wms-warehouse-table">
                              <thead>
                                <tr>
                                  <th>{t("ecommerce.inventory.warehouseName")}</th>
                                  <th>{t("ecommerce.inventory.warehouseCode")}</th>
                                  <th>{t("ecommerce.inventory.warehouseType")}</th>
                                  <th>{t("ecommerce.inventory.region")}</th>
                                </tr>
                              </thead>
                              <tbody>
                                {accountWarehouses.map((warehouse) => (
                                  <tr key={warehouse.id}>
                                    <td>
                                      <TkHoverTip as="div" onlyWhenClipped
                                        className="tk-v1-table-record-name"
                                        label={warehouse.name}
                                      >
                                        {warehouse.name}
                                      </TkHoverTip>
                                    </td>
                                    <td>
                                      <TkText tone="muted">{warehouseCode(warehouse)}</TkText>
                                    </td>
                                    <td>
                                      {t(
                                        `ecommerce.inventory.warehouseTypes.${warehouse.warehouseType}`,
                                        { defaultValue: warehouse.warehouseType },
                                      )}
                                    </td>
                                    <td>{warehouse.regionCode || "\u2014"}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </TkTableFrame>
                        )}
                      </TkTableDetailRow>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </TkTableFrame>
      )}

      <ConfirmDialog
        isOpen={Boolean(deleteAccount)}
        title={t("ecommerce.inventory.deleteWmsAccount")}
        message={t("ecommerce.inventory.confirmDeleteWmsAccount", {
          label: deleteAccount?.label ?? "",
        })}
        confirmLabel={t("common.delete")}
        cancelLabel={t("common.cancel")}
        confirmVariant="danger"
        onCancel={() => setDeleteAccountId(null)}
        onConfirm={() => {
          if (!deleteAccount) return;
          inventory
            .archiveWmsAccount(deleteAccount.id)
            .then(() => setDeleteAccountId(null))
            .catch(() => {});
        }}
      />
    </TkPanel>
  );
});
