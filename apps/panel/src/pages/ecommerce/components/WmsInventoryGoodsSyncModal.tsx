import { useEffect, useState } from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import { usePlanFeature } from "../../../components/billing/usePlanAccess.js";
import { PlanGateRefusal } from "../../../components/billing/PlanNotices.js";
import {
  TkAlert,
  TkBadge,
  TkButton,
  TkCluster,
  TkFormStack,
  TkItemList,
  TkItemListRow,
  TkLoadingState,
  TkMetric,
  TkModal as Modal,
  TkModalBody,
  TkModalFooter,
  TkPrivate,
  TkStatGrid,
  TkText,
} from "../../../components/design-system/index.js";
import { useEntityStore } from "../../../store/EntityStoreProvider.js";

function formatCount(value: number | undefined) {
  return Number.isFinite(value) ? String(value) : "0";
}

function reasonKey(reason: string) {
  return reason === "No active InventoryGood exists with this SKU"
    ? "ecommerce.inventory.wmsCoverageReasons.noActiveInventoryGood"
    : "";
}

export const WmsInventoryGoodsSyncModal = observer(function WmsInventoryGoodsSyncModal() {
  const { t } = useTranslation();
  const entityStore = useEntityStore();
  const inventory = entityStore.ecommerceInventory;
  const [detailView, setDetailView] = useState<"summary" | "matched" | "needsSync">("summary");
  const account = inventory.wmsInventoryGoodsSyncAccountId
    ? entityStore.getWmsAccount(inventory.wmsInventoryGoodsSyncAccountId)
    : null;
  const coverage =
    inventory.wmsInventoryGoodsCoverage as GQL.WmsInventoryGoodCoveragePayload | null;
  const result = inventory.wmsInventoryGoodsSyncResult as GQL.SyncWmsInventoryGoodsPayload | null;
  const unrecognized = coverage?.unrecognizedWmsInventoryGoods ?? [];
  const recognizedCount = coverage?.recognizedWmsGoodsCount ?? 0;
  const busy = inventory.wmsInventoryGoodsCoverageLoading || inventory.wmsInventoryGoodsSyncing;
  // Syncing inventory goods from the WMS is the WMS inventory feature of the plan (ADR-136 §4).
  const wmsLocked = usePlanFeature(GQL.PlanFeature.WmsInventory).state === "missing";
  const allMatched = Boolean(coverage) && unrecognized.length === 0;
  const hasWmsInventoryGoods = Boolean(coverage) && recognizedCount + unrecognized.length > 0;

  useEffect(() => {
    if (
      !inventory.wmsInventoryGoodsSyncModalOpen ||
      result ||
      inventory.wmsInventoryGoodsCoverageLoading
    ) {
      setDetailView("summary");
    }
  }, [
    inventory.wmsInventoryGoodsSyncModalOpen,
    inventory.wmsInventoryGoodsCoverageLoading,
    result,
  ]);

  return (
    <Modal
      isOpen={inventory.wmsInventoryGoodsSyncModalOpen}
      onClose={() => inventory.closeWmsInventoryGoodsSyncModal()}
      title={t("ecommerce.inventory.syncInventoryGoodsTitle")}
      size="md"
      preventBackdropClose={busy}
      padding="none"
    >
      <TkModalBody scroll>
        <TkFormStack>
          <TkText as="p">
            <strong>
              {account?.label ?? inventory.wmsInventoryGoodsSyncAccountId ?? "\u2014"}
            </strong>
          </TkText>

          {inventory.wmsInventoryGoodsCoverageLoading && (
            <TkLoadingState
              size="inline"
              label={t("ecommerce.inventory.checkingInventoryGoodsCoverage")}
            />
          )}

          {!inventory.wmsInventoryGoodsCoverageLoading &&
            inventory.wmsInventoryGoodsSyncPlanRefusal && (
              <PlanGateRefusal gate={inventory.wmsInventoryGoodsSyncPlanRefusal} />
            )}

          {!inventory.wmsInventoryGoodsCoverageLoading && inventory.wmsInventoryGoodsSyncError && (
            <TkAlert tone="danger">{inventory.wmsInventoryGoodsSyncError}</TkAlert>
          )}

          {!inventory.wmsInventoryGoodsCoverageLoading &&
            !result &&
            coverage &&
            detailView === "summary" && (
              <>
                <TkStatGrid minItemWidth="sm">
                  <TkMetric
                    label={t("ecommerce.inventory.recognizedInventoryGoods")}
                    value={formatCount(recognizedCount)}
                  />
                  <TkMetric
                    label={t("ecommerce.inventory.unrecognizedInventoryGoods")}
                    value={formatCount(unrecognized.length)}
                  />
                </TkStatGrid>
                <TkCluster>
                  <TkButton type="button" size="sm" onClick={() => setDetailView("matched")}>
                    {`${t("ecommerce.inventory.recognizedInventoryGoods")} · ${t("ecommerce.inventory.viewDetails")}`}
                  </TkButton>
                  <TkButton type="button" size="sm" onClick={() => setDetailView("needsSync")}>
                    {`${t("ecommerce.inventory.unrecognizedInventoryGoods")} · ${t("ecommerce.inventory.viewDetails")}`}
                  </TkButton>
                </TkCluster>

                {allMatched && (
                  <TkAlert tone="info">
                    {recognizedCount > 0
                      ? t("ecommerce.inventory.allInventoryGoodsMatched")
                      : t("ecommerce.inventory.noWmsInventoryGoodsFound")}
                  </TkAlert>
                )}
              </>
            )}

          {!inventory.wmsInventoryGoodsCoverageLoading &&
            !result &&
            coverage &&
            detailView === "matched" && (
              <>
                <TkCluster justify="between">
                  <div>
                    <strong>{t("ecommerce.inventory.recognizedInventoryGoods")}</strong>
                    <TkText as="div" tone="muted" size="supporting">
                      {t("ecommerce.inventory.matchedInventoryGoodsCount", {
                        count: recognizedCount,
                      })}
                    </TkText>
                  </div>
                  <TkButton type="button" size="sm" onClick={() => setDetailView("summary")}>
                    {t("common.back")}
                  </TkButton>
                </TkCluster>
                <TkAlert tone="info">
                  {t("ecommerce.inventory.matchedInventoryGoodsDetailsUnavailable")}
                </TkAlert>
              </>
            )}

          {!inventory.wmsInventoryGoodsCoverageLoading &&
            !result &&
            coverage &&
            detailView === "needsSync" && (
              <>
                <TkCluster justify="between">
                  <div>
                    <strong>{t("ecommerce.inventory.unrecognizedInventoryGoodsList")}</strong>
                    <TkText as="div" tone="muted" size="supporting">
                      {t("ecommerce.inventory.needSyncInventoryGoodsCount", {
                        count: unrecognized.length,
                      })}
                    </TkText>
                  </div>
                  <TkButton type="button" size="sm" onClick={() => setDetailView("summary")}>
                    {t("common.back")}
                  </TkButton>
                </TkCluster>
                {unrecognized.length === 0 ? (
                  <TkAlert tone="info">{t("ecommerce.inventory.noInventoryGoodsNeedSync")}</TkAlert>
                ) : (
                  <TkItemList className="inventory-sync-list">
                    {unrecognized.map((good, index) => (
                      <TkItemListRow
                        key={`${good.sku}-${index}`}
                        title={<TkPrivate>{good.name}</TkPrivate>}
                        description={<TkPrivate>{good.sku}</TkPrivate>}
                        action={
                          <TkBadge tone="warning">
                            {reasonKey(good.reason) ? t(reasonKey(good.reason)) : good.reason}
                          </TkBadge>
                        }
                      />
                    ))}
                  </TkItemList>
                )}
              </>
            )}

          {result && (
            <>
              <TkAlert tone="info">
                {t("ecommerce.inventory.syncInventoryGoodsDone", {
                  created: result.created,
                  updated: result.updated,
                  skipped: result.skippedExisting,
                  failed: result.failed,
                })}
              </TkAlert>
              {result.errors.length > 0 && (
                <>
                  <strong>{t("ecommerce.inventory.syncInventoryGoodsErrors")}</strong>
                  <TkItemList>
                    {result.errors.slice(0, 5).map((err, index) => (
                      <TkItemListRow
                        key={`${err.sku ?? "row"}-${index}`}
                        title={
                          <TkPrivate sensitive={Boolean(err.sku)}>{err.sku ?? "\u2014"}</TkPrivate>
                        }
                        description={err.message}
                      />
                    ))}
                  </TkItemList>
                </>
              )}
            </>
          )}
        </TkFormStack>
      </TkModalBody>
      {result || detailView === "summary" ? (
        <TkModalFooter
          actions={
            !result && hasWmsInventoryGoods ? (
              <TkButton
                type="button"
                variant="secondary"
                onClick={() => inventory.syncWmsInventoryGoods(true).catch(() => {})}
                disabled={busy || wmsLocked}
              >
                {inventory.wmsInventoryGoodsSyncing
                  ? t("common.loading")
                  : t("ecommerce.inventory.syncAllInventoryGoods")}
              </TkButton>
            ) : null
          }
          cancel={
            !result && !allMatched ? (
              <TkButton
                type="button"
                variant="secondary"
                onClick={() => inventory.closeWmsInventoryGoodsSyncModal()}
                disabled={busy}
              >
                {t("common.cancel")}
              </TkButton>
            ) : null
          }
          primary={
            result ? (
              <TkButton
                type="button"
                variant="primary"
                onClick={() => inventory.closeWmsInventoryGoodsSyncModal()}
                disabled={busy}
              >
                {t("common.done")}
              </TkButton>
            ) : unrecognized.length > 0 ? (
              <TkButton
                type="button"
                variant="primary"
                onClick={() => inventory.syncWmsInventoryGoods(false).catch(() => {})}
                disabled={busy || wmsLocked}
              >
                {inventory.wmsInventoryGoodsSyncing
                  ? t("common.loading")
                  : t("ecommerce.inventory.syncNewInventoryGoods")}
              </TkButton>
            ) : (
              <TkButton
                type="button"
                variant="primary"
                onClick={() => inventory.closeWmsInventoryGoodsSyncModal()}
                disabled={busy}
              >
                {t("ecommerce.inventory.confirmInventoryGoodsSync")}
              </TkButton>
            )
          }
        />
      ) : (
        <TkModalFooter
          cancel={
            <TkButton type="button" variant="secondary" onClick={() => setDetailView("summary")}>
              {t("common.back")}
            </TkButton>
          }
        />
      )}
    </Modal>
  );
});
