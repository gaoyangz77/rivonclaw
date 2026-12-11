import { useState } from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import type { InventoryGood } from "@rivonclaw/core/models";
import { ImageAssetPreview } from "../../../components/images/ImageAssetPreview.js";
import { ProductTableCell } from "../../../components/ecommerce/ProductTableCell.js";
import { TkConfirmDialog as ConfirmDialog } from "../../../components/design-system/index.js";
import {
  TkAlert,
  TkBadge,
  TkButton,
  TkCheckbox,
  TkCluster,
  TkEmptyState,
  TkField,
  TkFilterBar,
  TkLoadingState,
  TkPagination,
  TkPanel,
  TkPanelBody,
  TkPanelFooter,
  TkPanelHeader,
  TkPopover,
  TkTableFrame,
  TkText,
  usePrivacyMode,
} from "../../../components/design-system/index.js";
import {
  filterBarLabels,
  paginationJumpLabels,
  paginationLabels,
  paginationSummary,
} from "../../../lib/pattern-labels.js";
import { MASKED_NAME_PLACEHOLDER } from "../../../lib/privacy-placeholder.js";
import { useEntityStore } from "../../../store/EntityStoreProvider.js";
import { inventoryGoodImageUrl } from "../../../store/models/InventoryGoodModel.js";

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
  const filterLabels = filterBarLabels(t);
  const deleteOne = deleteOneId ? goods.find((good) => good.id === deleteOneId) : null;
  // `ConfirmDialog` takes a plain `string` message, so the SKU cannot carry the
  // masking marker; substituting it keeps the question itself readable.
  const deleteOneSku = privacyMode ? MASKED_NAME_PLACEHOLDER : (deleteOne?.sku ?? "");
  const selectedOnPage = goods.filter((good) => inventory.isInventoryGoodSelected(good.id)).length;
  const allSelected = goods.length > 0 && selectedOnPage === goods.length;
  const someSelected = selectedOnPage > 0;
  const hasInventoryGoodsFilters = inventory.inventoryGoodsSearch.trim() !== "";
  const columnOptions = [
    { key: "good", label: t("ecommerce.inventory.inventoryGoodColumn") },
    { key: "barcodeGtin", label: t("ecommerce.inventory.barcodeGtin") },
    { key: "measurements", label: t("ecommerce.inventory.measurements") },
    { key: "declaredValue", label: t("ecommerce.inventory.declaredValueShort") },
    { key: "flags", label: t("ecommerce.inventory.flags") },
  ];
  const showColumn = (column: string) => inventory.isInventoryGoodsColumnVisible(column);

  return (
    <>
      <TkPanel padding="none" clip data-tutorial-id="inventory-goods">
        <TkPanelHeader
          headingLevel={2}
          title={
            <>
              {t("ecommerce.inventory.inventoryGoods")}{" "}
              <TkText tone="muted">{filteredCount}</TkText>
            </>
          }
          description={t("ecommerce.inventory.inventoryGoodsSubtitle")}
          actions={
            <TkCluster data-tutorial-id="inventory-goods-actions">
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
              <TkPopover
                label={t("ecommerce.inventory.columns")}
                placement="bottom-end"
                trigger={(props) => (
                  <TkButton {...props} variant="secondary" size="sm">
                    {t("ecommerce.inventory.columns")}
                  </TkButton>
                )}
              >
                <div className="tk-v1-popover-body">
                  {columnOptions.map((column) => (
                    <TkCheckbox
                      key={column.key}
                      label={column.label}
                      checked={showColumn(column.key)}
                      onChange={() => inventory.toggleInventoryGoodsColumn(column.key)}
                    />
                  ))}
                </div>
              </TkPopover>
              <TkButton
                variant="primary"
                size="sm"
                onClick={() => inventory.openAddInventoryGoodModal()}
              >
                {t("ecommerce.inventory.addInventoryGood")}
              </TkButton>
            </TkCluster>
          }
        />

        <TkFilterBar
          label={filterLabels.label}
          data-tutorial-id="inventory-goods-filters"
          search={
            <TkField
              type="search"
              width="lg"
              label={t("ecommerce.inventory.searchInventoryGoods")}
              hideLabel
              value={inventory.inventoryGoodsSearch}
              onChange={(e) => inventory.setInventoryGoodsSearch(e.target.value)}
              placeholder={t("ecommerce.inventory.searchInventoryGoodsPlaceholder")}
              disabled={inventory.inventoryGoodsLoading}
            />
          }
          reset={{
            label: filterLabels.reset,
            onClick: () => inventory.resetInventoryGoodsFilters().catch(() => {}),
            disabled: inventory.inventoryGoodsLoading || !hasInventoryGoodsFilters,
          }}
          refresh={{
            label: filterLabels.refresh,
            onClick: () => inventory.fetchInventoryGoods().catch(() => {}),
            loading: inventory.inventoryGoodsLoading,
          }}
        />

        {inventory.inventoryGoodsError && (
          <TkPanelBody>
            <TkAlert tone="danger">{inventory.inventoryGoodsError}</TkAlert>
          </TkPanelBody>
        )}

        {inventory.inventoryGoodsLoading && goods.length === 0 ? (
          <TkPanelBody>
            <TkLoadingState size="inline" label={t("common.loading")} />
          </TkPanelBody>
        ) : goods.length === 0 ? (
          <TkPanelBody>
            <TkEmptyState
              headingLevel={3}
              title={t(
                hasInventoryGoodsFilters
                  ? "ecommerce.inventory.noInventoryGoodsForFilters"
                  : "ecommerce.inventory.noInventoryGoods",
              )}
            />
          </TkPanelBody>
        ) : (
          <TkTableFrame variant="embedded" busy={inventory.inventoryGoodsLoading}>
            <table className="inventory-goods-table" data-tutorial-id="inventory-goods-table">
              <thead>
                <tr>
                  <th className="tk-v1-table-cell-shrink">
                    <TkCheckbox
                      hideLabel
                      label={t("ecommerce.inventory.selectAllInventoryGoods")}
                      checked={allSelected}
                      indeterminate={someSelected}
                      onChange={(checked) =>
                        inventory.setAllInventoryGoodsSelected(
                          goods.map((good) => good.id),
                          checked,
                        )
                      }
                    />
                  </th>
                  {showColumn("good") && (
                    <th className="inventory-goods-col-good">
                      {t("ecommerce.inventory.inventoryGoodColumn")}
                    </th>
                  )}
                  {showColumn("barcodeGtin") && (
                    <th className="inventory-goods-col-barcode">
                      {t("ecommerce.inventory.barcodeGtin")}
                    </th>
                  )}
                  {showColumn("measurements") && (
                    <th className="inventory-goods-col-measurements tk-v1-table-cell-shrink">
                      {t("ecommerce.inventory.measurements")}
                    </th>
                  )}
                  {showColumn("declaredValue") && (
                    <th className="tk-v1-table-cell-shrink tk-v1-table-cell-numeric">
                      {t("ecommerce.inventory.declaredValueShort")}
                    </th>
                  )}
                  {showColumn("flags") && (
                    <th className="inventory-goods-col-flags tk-v1-table-cell-shrink">
                      {t("ecommerce.inventory.flags")}
                    </th>
                  )}
                  <th className="tk-v1-table-cell-shrink tk-v1-table-cell-end">
                    {t("ecommerce.table.headers.actions")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {goods.map((good) => {
                  // Withholding the source makes ImageAssetPreview render its
                  // existing empty branch: no <img>, so nothing is fetched or
                  // painted. CSS alone cannot un-render a plain <img>.
                  const src = privacyMode ? null : imageUrl(good);
                  const goodId = good.id;
                  const deleting = inventory.isInventoryGoodDeleting(goodId);
                  return (
                    <tr key={goodId}>
                      <td className="tk-v1-table-cell-shrink">
                        <TkCheckbox
                          hideLabel
                          label={t("ecommerce.inventory.selectInventoryGood", { sku: good.sku })}
                          checked={inventory.isInventoryGoodSelected(goodId)}
                          onChange={() => inventory.toggleInventoryGoodSelected(goodId)}
                        />
                      </td>
                      {showColumn("good") && (
                        <td>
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
                        <td>
                          <div className="tk-v1-table-truncate" title={good.barcode ?? undefined}>
                            {good.barcode || "\u2014"}
                          </div>
                          {good.gtin && (
                            <TkText
                              as="div"
                              tone="muted"
                              size="supporting"
                              className="tk-v1-table-truncate"
                              title={good.gtin}
                            >
                              GTIN {good.gtin}
                            </TkText>
                          )}
                          {good.hsCode && (
                            <TkText
                              as="div"
                              tone="muted"
                              size="supporting"
                              className="tk-v1-table-truncate"
                              title={good.hsCode}
                            >
                              HS {good.hsCode}
                            </TkText>
                          )}
                        </td>
                      )}
                      {showColumn("measurements") && (
                        <td className="tk-v1-table-cell-shrink">
                          <div>
                            {good.weightValue == null
                              ? "\u2014"
                              : `${good.weightValue} ${good.weightUnit ?? ""}`}
                          </div>
                          <TkText as="div" tone="muted" size="supporting">
                            {formatDimensions(good)}
                          </TkText>
                        </td>
                      )}
                      {showColumn("declaredValue") && (
                        <td className="tk-v1-table-cell-shrink tk-v1-table-cell-numeric">
                          {formatMoney(good)}
                        </td>
                      )}
                      {showColumn("flags") && (
                        <td>
                          {good.isBattery || good.isHazmat ? (
                            <TkCluster gap="sm">
                              {good.isBattery && (
                                <TkBadge tone="info">{t("ecommerce.inventory.isBattery")}</TkBadge>
                              )}
                              {good.isHazmat && (
                                <TkBadge tone="warning">
                                  {t("ecommerce.inventory.isHazmat")}
                                </TkBadge>
                              )}
                            </TkCluster>
                          ) : (
                            <TkText tone="muted">{"\u2014"}</TkText>
                          )}
                        </td>
                      )}
                      <td className="tk-v1-table-cell-shrink tk-v1-table-cell-end">
                        <div className="td-actions">
                          <TkButton
                            variant="secondary"
                            size="sm"
                            onClick={() => inventory.openEditInventoryGoodModal(good)}
                            disabled={deleting}
                          >
                            {t("common.edit")}
                          </TkButton>
                          <TkButton
                            variant="danger"
                            size="sm"
                            onClick={() => setDeleteOneId(goodId)}
                            disabled={deleting}
                          >
                            {deleting ? t("common.loading") : t("common.delete")}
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

        <TkPanelFooter data-tutorial-id="inventory-pagination">
          <TkPagination
            {...paginationLabels(t)}
            summary={paginationSummary(t, {
              page: inventory.inventoryGoodsPage,
              pageSize: inventory.inventoryGoodsPageSize,
              shown: goods.length,
              total: filteredCount,
            })}
            page={inventory.inventoryGoodsPage}
            pageCount={pageCount}
            loading={inventory.inventoryGoodsLoading}
            onPageChange={(page) => inventory.goToInventoryGoodsPage(page).catch(() => {})}
            jump={paginationJumpLabels(t)}
          />
        </TkPanelFooter>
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
