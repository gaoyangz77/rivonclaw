import { Fragment, useState } from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import type { Warehouse, WmsAccount } from "@rivonclaw/core/models";
import { GQL } from "@rivonclaw/core";
import { usePlanFeature } from "../../../components/billing/usePlanAccess.js";
import { PlanGateRefusal } from "../../../components/billing/PlanNotices.js";
import { ChevronRightIcon, HelpCircleIcon, RefreshIcon } from "../../../components/icons.js";
import { TkConfirmDialog as ConfirmDialog } from "../../../components/design-system/index.js";
import {
  TkButton,
  TkEmptyState,
  TkIconButton,
  TkPanel,
  TkPanelBody,
  TkPanelHeader,
  TkTableFrame,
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
    <TkPanel padding="none" className="ecommerce-inventory-section" data-tutorial-id="shops-wms">
      <TkPanelHeader
        title={t("ecommerce.inventory.wmsAccounts")}
        description={t("ecommerce.inventory.wmsAccountsSubtitle")}
        actions={
          <div className="tk-v1-page-action-group">
            <TkIconButton
              variant="ghost"
              size="sm"
              label={t("ecommerce.inventory.refreshInventory")}
              onClick={() => inventory.fetchWmsInventory().catch(() => {})}
              loading={inventory.wmsInventoryLoading}
            >
              <RefreshIcon />
            </TkIconButton>
            <span
              className="inventory-wms-help-icon inventory-wms-support-tooltip has-tooltip"
              data-tooltip={t("ecommerce.inventory.wmsProviderSupportTooltip")}
              aria-label={t("ecommerce.inventory.wmsProviderSupportTooltip")}
              tabIndex={0}
            >
              <HelpCircleIcon size={14} />
            </span>
            <TkButton variant="primary" size="sm" onClick={onAddAccount} disabled={wmsLocked}>
              {t("ecommerce.inventory.addWmsAccount")}
            </TkButton>
          </div>
        }
      />

      <TkPanelBody className="ecommerce-inventory-body">
        {inventory.wmsInventoryPlanRefusal && (
          <PlanGateRefusal gate={inventory.wmsInventoryPlanRefusal} />
        )}
        {inventory.wmsInventoryError && (
          <div className="form-hint form-hint-error">{inventory.wmsInventoryError}</div>
        )}

        {accounts.length === 0 ? (
          <TkEmptyState title={t("ecommerce.inventory.noWmsAccounts")} />
        ) : (
          <TkTableFrame className="table-scroll-wrap wms-table-wrap">
            <table className="wms-account-table">
              <thead>
                <tr>
                  <th className="tk-v1-table-cell-shrink" />
                  <th>{t("ecommerce.inventory.label")}</th>
                  <th>{t("ecommerce.inventory.provider")}</th>
                  <th className="tk-v1-table-cell-shrink">{t("ecommerce.inventory.currency")}</th>
                  <th>{t("ecommerce.inventory.endpoint")}</th>
                  <th className="tk-v1-table-cell-shrink tk-v1-table-cell-numeric">{t("ecommerce.inventory.syncedWarehouses")}</th>
                  <th className="tk-v1-table-cell-shrink">{t("ecommerce.inventory.lastSyncedAt")}</th>
                  <th className="tk-v1-table-cell-shrink tk-v1-table-cell-end">{t("ecommerce.table.headers.actions")}</th>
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

                  return (
                    <Fragment key={account.id}>
                      <tr>
                        <td className="tk-v1-table-cell-shrink wms-expand-cell">
                          <button
                            className={`wms-expand-btn${expanded ? " wms-expand-btn-open" : ""}`}
                            onClick={() => inventory.toggleWmsAccountExpanded(account.id)}
                            aria-label={
                              expanded
                                ? t("ecommerce.inventory.collapse")
                                : t("ecommerce.inventory.expand")
                            }
                          >
                            <ChevronRightIcon />
                          </button>
                        </td>
                        <td>
                          <div className="wms-account-label">
                            <span className="tk-v1-table-record-name">{account.label}</span>
                            {account.lastSyncError && (
                              <span className="badge badge-danger">
                                {t("ecommerce.inventory.syncError")}
                              </span>
                            )}
                          </div>
                        </td>
                        <td>
                          {t(`ecommerce.inventory.providers.${account.provider}`, {
                            defaultValue: account.provider,
                          })}
                        </td>
                        <td className="tk-v1-table-cell-shrink">{currencyLabel(t, account.declaredValueCurrency)}</td>
                        <td className="td-meta">
                          <span className="tk-v1-table-truncate" title={account.endpoint}>
                            {account.endpoint}
                          </span>
                        </td>
                        <td className="tk-v1-table-cell-shrink tk-v1-table-cell-numeric">{accountWarehouses.length}</td>
                        <td className="tk-v1-table-cell-shrink td-date">
                          {formatLocalizedDateTime(account.lastSyncedAt, i18n.language)}
                        </td>
                        <td className="tk-v1-table-cell-shrink tk-v1-table-cell-end">
                          <div className="td-actions shop-table-actions wms-account-actions">
                            <TkButton
                              variant="secondary"
                              size="sm"
                              onClick={() =>
                                inventory.syncWmsWarehouses(account.id).catch(() => {})
                              }
                              disabled={syncing || syncingGoods || deleting || wmsLocked}
                            >
                              {syncing
                                ? t("common.loading")
                                : t("ecommerce.inventory.syncWarehouses")}
                            </TkButton>
                            <TkButton
                              variant="secondary"
                              size="sm"
                              onClick={() => inventory.openEditWmsAccountModal(account)}
                              disabled={syncing || syncingGoods || deleting || wmsLocked}
                            >
                              {t("common.edit")}
                            </TkButton>
                            <TkButton
                              variant="secondary"
                              size="sm"
                              onClick={() =>
                                inventory
                                  .startWmsInventoryGoodsSyncWorkflow(account.id)
                                  .catch(() => {})
                              }
                              disabled={syncing || syncingGoods || deleting || wmsLocked}
                            >
                              {syncingGoods
                                ? t("common.loading")
                                : t("ecommerce.inventory.syncInventoryGoods")}
                            </TkButton>
                            <TkButton
                              variant="danger"
                              size="sm"
                              onClick={() => setDeleteAccountId(account.id)}
                              disabled={syncing || syncingGoods || deleting || wmsLocked}
                            >
                              {deleting ? t("common.loading") : t("common.delete")}
                            </TkButton>
                          </div>
                        </td>
                      </tr>
                      {expanded && (
                        <tr className="wms-expanded-row">
                          <td />
                          <td colSpan={7}>
                            {account.lastSyncError && (
                              <div className="form-hint form-hint-error">
                                {account.lastSyncError}
                              </div>
                            )}
                            {accountWarehouses.length === 0 ? (
                              <div className="empty-cell">
                                {t("ecommerce.inventory.noSyncedWarehouses")}
                              </div>
                            ) : (
                              <div className="wms-warehouse-list">
                                <div className="wms-warehouse-list-header">
                                  <span>{t("ecommerce.inventory.warehouseName")}</span>
                                  <span>{t("ecommerce.inventory.warehouseCode")}</span>
                                  <span>{t("ecommerce.inventory.warehouseType")}</span>
                                  <span>{t("ecommerce.inventory.region")}</span>
                                </div>
                                {accountWarehouses.map((warehouse) => (
                                  <div className="wms-warehouse-row" key={warehouse.id}>
                                    <div className="tk-v1-table-record-name">{warehouse.name}</div>
                                    <div className="td-meta">{warehouseCode(warehouse)}</div>
                                    <div>
                                      {t(
                                        `ecommerce.inventory.warehouseTypes.${warehouse.warehouseType}`,
                                        { defaultValue: warehouse.warehouseType },
                                      )}
                                    </div>
                                    <div>{warehouse.regionCode || "\u2014"}</div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </TkTableFrame>
        )}
      </TkPanelBody>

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
