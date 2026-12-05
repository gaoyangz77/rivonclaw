import { useEffect, useState } from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import type { InventoryGood } from "@rivonclaw/core/models";
import { RefreshIcon } from "../../../components/icons.js";
import { ImageAssetPreview } from "../../../components/images/ImageAssetPreview.js";
import { ProductTableCell } from "../../../components/ecommerce/ProductTableCell.js";
import { TkConfirmDialog as ConfirmDialog } from "../../../components/design-system/index.js";
import {
  TkButton,
  TkEmptyState,
  TkField,
  TkIconButton,
  TkLoadingState,
  TkPanel,
  TkPanelBody,
  TkPanelHeader,
  TkTableFrame,
  TkToolbar,
  usePrivacyMode,
} from "../../../components/design-system/index.js";
import { MASKED_NAME_PLACEHOLDER } from "../../../lib/privacy-placeholder.js";
import { useEntityStore } from "../../../store/EntityStoreProvider.js";
import { inventoryGoodImageUrl } from "../../../store/models/InventoryGoodModel.js";
import { useDismissibleDetails } from "../../../hooks/useDismissibleDetails.js";

function imageUrl(good: InventoryGood) {
  return inventoryGoodImageUrl(good.imageUri);
}

function currencySymbol(currency?: string | null) {
  if (currency === "USD") return "$";
  if (currency === "CNY") return "\u00A5";
  return currency ? `${currency} ` : "";
}

function formatMoney(good: InventoryGood) {
  if (good.declaredValue == null) return "\u2014";
  return `${currencySymbol(good.declaredValueCurrency)}${good.declaredValue}`;
}

function formatDimensions(good: InventoryGood) {
  const values = [good.lengthValue, good.widthValue, good.heightValue].filter((v) => v != null);
  if (values.length === 0) return "\u2014";
  return `${[good.lengthValue ?? "-", good.widthValue ?? "-", good.heightValue ?? "-"].join(" x ")} ${good.dimensionUnit ?? ""}`.trim();
}

export const InventoryGoodsTableSection = observer(function InventoryGoodsTableSection() {
  const { t } = useTranslation();
  const privacyMode = usePrivacyMode();
  const entityStore = useEntityStore();
  const inventory = entityStore.ecommerceInventory;
  const goods = inventory.pagedInventoryGoods as InventoryGood[];
  const pageCount = inventory.inventoryGoodsPageCount;
  const filteredCount = inventory.inventoryGoodsFilteredCount;
  const [deleteOneId, setDeleteOneId] = useState<string | null>(null);
  const [confirmBulkDelete, setConfirmBulkDelete] = useState(false);
  const [pageInput, setPageInput] = useState(String(inventory.inventoryGoodsPage));
  const columnSelectorRef = useDismissibleDetails();
  const deleteOne = deleteOneId ? goods.find((good) => good.id === deleteOneId) : null;
  // `ConfirmDialog` takes a plain `string` message, so the SKU cannot carry the
  // masking marker; substituting it keeps the question itself readable.
  const deleteOneSku = privacyMode ? MASKED_NAME_PLACEHOLDER : (deleteOne?.sku ?? "");
  const allSelected =
    goods.length > 0 && goods.every((good) => inventory.isInventoryGoodSelected(good.id));
  const hasInventoryGoodsFilters = inventory.inventoryGoodsSearch.trim() !== "";
  const columnOptions = [
    { key: "good", label: t("ecommerce.inventory.inventoryGoodColumn") },
    { key: "barcodeGtin", label: t("ecommerce.inventory.barcodeGtin") },
    { key: "measurements", label: t("ecommerce.inventory.measurements") },
    { key: "declaredValue", label: t("ecommerce.inventory.declaredValueShort") },
    { key: "flags", label: t("ecommerce.inventory.flags") },
  ];
  const showColumn = (column: string) => inventory.isInventoryGoodsColumnVisible(column);

  useEffect(() => {
    setPageInput(String(inventory.inventoryGoodsPage));
  }, [inventory.inventoryGoodsPage, pageCount]);

  return (
    <>
      <TkPanel
        padding="none"
        className="ecommerce-inventory-section"
        data-tutorial-id="inventory-goods"
      >
        <TkPanelHeader
          title={t("ecommerce.inventory.inventoryGoods")}
          description={t("ecommerce.inventory.inventoryGoodsSubtitle")}
          actions={
            <div
              className="inventory-goods-header-actions"
              data-tutorial-id="inventory-goods-actions"
            >
              <TkIconButton
                variant="ghost"
                size="sm"
                label={t("ecommerce.inventory.refreshInventoryGoods")}
                onClick={() => inventory.fetchInventoryGoods().catch(() => {})}
                loading={inventory.inventoryGoodsLoading}
              >
                <RefreshIcon />
              </TkIconButton>
              {inventory.selectedInventoryGoodIds.length > 0 && (
                <TkButton
                  variant="danger"
                  size="sm"
                  onClick={() => setConfirmBulkDelete(true)}
                  disabled={inventory.deletingInventoryGoodIds.length > 0}
                >
                  {t("ecommerce.inventory.deleteSelectedInventoryGoods", {
                    count: inventory.selectedInventoryGoodIds.length,
                  })}
                </TkButton>
              )}
              <TkButton
                variant="primary"
                size="sm"
                onClick={() => inventory.openAddInventoryGoodModal()}
              >
                {t("ecommerce.inventory.addInventoryGood")}
              </TkButton>
            </div>
          }
        />

        <TkPanelBody className="inventory-goods-body">
          <form
            data-tutorial-id="inventory-goods-filters"
            onSubmit={(e) => {
              e.preventDefault();
              inventory.applyInventoryGoodsFilters().catch(() => {});
            }}
          >
            <TkToolbar variant="framed" className="inventory-goods-filter-bar">
            <TkField
              className="inventory-goods-search"
              width="lg"
              label={t("ecommerce.inventory.searchInventoryGoods")}
              value={inventory.inventoryGoodsSearch}
              onChange={(e) => inventory.setInventoryGoodsSearch(e.target.value)}
              placeholder={t("ecommerce.inventory.searchInventoryGoodsPlaceholder")}
              disabled={inventory.inventoryGoodsLoading}
            />
            <div className="inventory-goods-filter-actions">
              <TkButton type="submit" disabled={inventory.inventoryGoodsLoading}>
                {t("ecommerce.inventory.applyInventoryGoodsFilters")}
              </TkButton>
              <TkButton
                variant="ghost"
                onClick={() => inventory.resetInventoryGoodsFilters().catch(() => {})}
                disabled={inventory.inventoryGoodsLoading}
              >
                {t("ecommerce.inventory.resetInventoryGoodsFilters")}
              </TkButton>
              <details ref={columnSelectorRef} className="inventory-goods-column-selector">
                <summary className="btn btn-secondary">
                  {t("ecommerce.inventory.columns")}
                </summary>
                <div className="inventory-goods-column-menu">
                  {columnOptions.map((column) => (
                    <label className="checkbox-row" key={column.key}>
                      <input
                        type="checkbox"
                        checked={showColumn(column.key)}
                        onChange={() => inventory.toggleInventoryGoodsColumn(column.key)}
                      />
                      <span>{column.label}</span>
                    </label>
                  ))}
                </div>
              </details>
            </div>
            </TkToolbar>
          </form>

          {inventory.inventoryGoodsError && (
            <div className="form-hint form-hint-error">{inventory.inventoryGoodsError}</div>
          )}

          {inventory.inventoryGoodsLoading && goods.length === 0 ? (
            <TkLoadingState size="inline" label={t("common.loading")} />
          ) : goods.length === 0 ? (
            <TkEmptyState
              title={t(
                hasInventoryGoodsFilters
                  ? "ecommerce.inventory.noInventoryGoodsForFilters"
                  : "ecommerce.inventory.noInventoryGoods",
              )}
            />
          ) : (
            <TkTableFrame className="table-scroll-wrap inventory-goods-table-wrap">
              <table
                className="shop-table inventory-goods-table"
                data-tutorial-id="inventory-goods-table"
              >
                <thead>
                  <tr>
                    <th className="tk-v1-table-cell-shrink inventory-goods-select-cell">
                      <input
                        type="checkbox"
                        checked={allSelected}
                        onChange={(e) =>
                          inventory.setAllInventoryGoodsSelected(
                            goods.map((good) => good.id),
                            e.target.checked,
                          )
                        }
                        aria-label={t("ecommerce.inventory.selectAllInventoryGoods")}
                      />
                    </th>
                    {showColumn("good") && (
                      <th className="inventory-goods-good-cell">
                        {t("ecommerce.inventory.inventoryGoodColumn")}
                      </th>
                    )}
                    {showColumn("barcodeGtin") && (
                      <th className="inventory-goods-barcode-cell">
                        {t("ecommerce.inventory.barcodeGtin")}
                      </th>
                    )}
                    {showColumn("measurements") && (
                      <th className="inventory-goods-measurements-cell">
                        {t("ecommerce.inventory.measurements")}
                      </th>
                    )}
                    {showColumn("declaredValue") && (
                      <th className="tk-v1-table-cell-shrink tk-v1-table-cell-numeric inventory-goods-value-cell">
                        {t("ecommerce.inventory.declaredValueShort")}
                      </th>
                    )}
                    {showColumn("flags") && (
                      <th className="inventory-goods-flags-cell">
                        {t("ecommerce.inventory.flags")}
                      </th>
                    )}
                    <th className="tk-v1-table-cell-shrink tk-v1-table-cell-end">{t("ecommerce.table.headers.actions")}</th>
                  </tr>
                </thead>
                <tbody>
                  {goods.map((good) => {
                    // Withholding the source makes ImageAssetPreview render its
                    // existing empty branch: no <img>, so nothing is fetched or
                    // painted. CSS alone cannot un-render a plain <img>.
                    const src = privacyMode ? null : imageUrl(good);
                    return (
                      <tr key={good.id}>
                        <td className="tk-v1-table-cell-shrink inventory-goods-select-cell">
                          <input
                            type="checkbox"
                            checked={inventory.isInventoryGoodSelected(good.id)}
                            onChange={() => inventory.toggleInventoryGoodSelected(good.id)}
                            aria-label={t("ecommerce.inventory.selectInventoryGood", {
                              sku: good.sku,
                            })}
                          />
                        </td>
                        {showColumn("good") && (
                          <td className="inventory-goods-good-cell">
                            <ProductTableCell
                              title={good.name}
                              image={
                                <ImageAssetPreview
                                  src={src}
                                  alt={privacyMode ? "" : good.name}
                                  className="inventory-good-thumb"
                                  emptyLabel={t("ecommerce.inventory.noImage")}
                                  failedLabel={t("ecommerce.inventory.imageLoadFailed")}
                                  labelMode="hidden"
                                />
                              }
                              skus={[good.sku]}
                              skuLabel={t("ecommerce.inventory.sku")}
                            />
                          </td>
                        )}
                        {showColumn("barcodeGtin") && (
                          <td className="inventory-goods-barcode-cell">
                            <div className="inventory-good-identifiers">
                              <span title={good.barcode ?? undefined}>
                                {good.barcode || "\u2014"}
                              </span>
                              {good.gtin && <span title={good.gtin}>GTIN {good.gtin}</span>}
                              {good.hsCode && <span title={good.hsCode}>HS {good.hsCode}</span>}
                            </div>
                          </td>
                        )}
                        {showColumn("measurements") && (
                          <td className="inventory-goods-measurements-cell">
                            <div>
                              {good.weightValue == null
                                ? "\u2014"
                                : `${good.weightValue} ${good.weightUnit ?? ""}`}
                            </div>
                            <div className="td-meta">{formatDimensions(good)}</div>
                          </td>
                        )}
                        {showColumn("declaredValue") && (
                          <td className="tk-v1-table-cell-shrink tk-v1-table-cell-numeric inventory-goods-value-cell">{formatMoney(good)}</td>
                        )}
                        {showColumn("flags") && (
                          <td className="inventory-goods-flags-cell">
                            <div className="inventory-good-flag-list">
                              {good.isBattery && (
                                <span className="inventory-chip inventory-chip-blue">
                                  {t("ecommerce.inventory.isBattery")}
                                </span>
                              )}
                              {good.isHazmat && (
                                <span className="inventory-chip inventory-chip-warning">
                                  {t("ecommerce.inventory.isHazmat")}
                                </span>
                              )}
                              {!good.isBattery && !good.isHazmat && (
                                <span className="td-meta">{"\u2014"}</span>
                              )}
                            </div>
                          </td>
                        )}
                        <td className="tk-v1-table-cell-shrink tk-v1-table-cell-end">
                          <div className="td-actions shop-table-actions">
                            <TkButton
                              variant="secondary"
                              size="sm"
                              onClick={() => inventory.openEditInventoryGoodModal(good)}
                              disabled={inventory.isInventoryGoodDeleting(good.id)}
                            >
                              {t("common.edit")}
                            </TkButton>
                            <TkButton
                              variant="danger"
                              size="sm"
                              onClick={() => setDeleteOneId(good.id)}
                              disabled={inventory.isInventoryGoodDeleting(good.id)}
                            >
                              {inventory.isInventoryGoodDeleting(good.id)
                                ? t("common.loading")
                                : t("common.delete")}
                            </TkButton>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </TkTableFrame>
          )}

          <div className="inventory-goods-pagination" data-tutorial-id="inventory-pagination">
            <div className="inventory-goods-pagination-summary">
              {t("ecommerce.inventory.inventoryGoodsPageSummary", {
                page: inventory.inventoryGoodsPage,
                pages: pageCount,
                count: filteredCount,
              })}
            </div>
            <TkButton
              variant="secondary"
              size="sm"
              type="button"
              onClick={() => inventory.previousInventoryGoodsPage().catch(() => {})}
              disabled={inventory.inventoryGoodsLoading || inventory.inventoryGoodsPage <= 1}
            >
              {t("ecommerce.inventory.previousInventoryGoodsPage")}
            </TkButton>
            <span className="inventory-goods-page-label">
              {t("ecommerce.inventory.inventoryGoodsPage", { page: inventory.inventoryGoodsPage })}
            </span>
            <form
              className="inventory-goods-page-jump"
              onSubmit={(e) => {
                e.preventDefault();
                const nextPage = Number(pageInput);
                if (Number.isFinite(nextPage)) {
                  inventory.goToInventoryGoodsPage(nextPage).catch(() => {});
                }
              }}
            >
              <span>{t("ecommerce.inventory.inventoryGoodsGoToPage")}</span>
              <input
                type="number"
                min={1}
                max={pageCount}
                value={pageInput}
                onChange={(e) => setPageInput(e.target.value)}
                disabled={inventory.inventoryGoodsLoading}
              />
              <TkButton
                variant="secondary"
                size="sm"
                type="submit"
                disabled={inventory.inventoryGoodsLoading}
              >
                {t("ecommerce.inventory.inventoryGoodsGo")}
              </TkButton>
            </form>
            <TkButton
              variant="secondary"
              size="sm"
              type="button"
              onClick={() => inventory.nextInventoryGoodsPage().catch(() => {})}
              disabled={inventory.inventoryGoodsLoading || !inventory.inventoryGoodsHasNextPage}
            >
              {t("ecommerce.inventory.nextInventoryGoodsPage")}
            </TkButton>
          </div>
        </TkPanelBody>
      </TkPanel>

      <ConfirmDialog
        isOpen={Boolean(deleteOne)}
        title={t("ecommerce.inventory.deleteInventoryGood")}
        message={t("ecommerce.inventory.confirmDeleteInventoryGood", { sku: deleteOneSku })}
        confirmLabel={t("common.delete")}
        cancelLabel={t("common.cancel")}
        confirmVariant="danger"
        onCancel={() => setDeleteOneId(null)}
        onConfirm={() => {
          if (!deleteOne) return;
          inventory
            .archiveInventoryGood(deleteOne.id)
            .then(() => setDeleteOneId(null))
            .catch(() => {});
        }}
      />
      <ConfirmDialog
        isOpen={confirmBulkDelete}
        title={t("ecommerce.inventory.deleteSelectedInventoryGoodsTitle")}
        message={t("ecommerce.inventory.confirmDeleteSelectedInventoryGoods", {
          count: inventory.selectedInventoryGoodIds.length,
        })}
        confirmLabel={t("common.delete")}
        cancelLabel={t("common.cancel")}
        confirmVariant="danger"
        onCancel={() => setConfirmBulkDelete(false)}
        onConfirm={() => {
          inventory
            .archiveSelectedInventoryGoods()
            .then(() => setConfirmBulkDelete(false))
            .catch(() => {});
        }}
      />
    </>
  );
});
