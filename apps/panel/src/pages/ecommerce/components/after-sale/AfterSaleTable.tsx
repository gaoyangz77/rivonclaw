import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { CompactProductField } from "../../../../components/ecommerce/CompactProductField.js";
import {
  TkAlert,
  TkBadge,
  TkButton,
  TkConfirmDialog,
  TkEmptyState,
  TkInteractiveTableRow,
  TkLoadingState,
  TkPanelBody,
  TkPanelFooter,
  TkPrivate,
  TkTableFrame,
  TkText,
  TkHoverTip,
} from "../../../../components/design-system/index.js";
import { shopDisplayLabel } from "../../../../lib/shop-display.js";
import { useEntityStore } from "../../../../store/EntityStoreProvider.js";
import {
  AFTER_SALE_MAX_WINDOW_DAYS,
  type AfterSaleRequestNode,
} from "../../../../store/models/EcommerceAfterSaleModel.js";
import {
  afterSaleDecisionErrorText,
  afterSaleKindLabel,
  afterSaleSellerActionLabel,
  afterSaleStatusLabel,
} from "../../after-sale-labels.js";
import { afterSaleActionLabels } from "../../../../lib/after-sale.js";
import { AfterSaleCopyValue } from "./AfterSaleCopyValue.js";
import { formatOrderMoney } from "../../customer-service-order-utils.js";
import { useNow } from "../../hooks/useNow.js";
import { AfterSaleDeadline } from "./AfterSaleDeadline.js";

/**
 * The suggested decision of a row as buttons (none when the workspace cannot decide the request),
 * then Open conversation for any request with an order.
 */
const AfterSaleRowActions = observer(function AfterSaleRowActions({
  request,
  deciding,
  busy,
  onApprove,
  onReject,
  onOpenConversation,
}: {
  request: AfterSaleRequestNode;
  /** This row's approval is running. */
  deciding: boolean;
  /** Another approval from the list is running. */
  busy: boolean;
  onApprove: (key: string) => void;
  onReject: (key: string) => void;
  onOpenConversation: (orderId: string) => void;
}) {
  const { t } = useTranslation();
  const decision = request.decision;
  const orderId = request.orderId;
  if (!decision && !orderId) return <TkText tone="muted">-</TkText>;
  const labels = decision ? afterSaleActionLabels(decision) : null;
  const key = request.key;
  return (
    <span className="after-sale-row-actions">
      {labels ? (
        <>
          <TkButton
            size="sm"
            variant="primary"
            loading={deciding}
            disabled={busy}
            onClick={(event) => {
              event.stopPropagation();
              onApprove(key);
            }}
          >
            {t(`ecommerce.afterSale.actions.${labels.approve}`)}
          </TkButton>
          <TkButton
            size="sm"
            variant="secondary"
            disabled={busy || deciding}
            onClick={(event) => {
              event.stopPropagation();
              onReject(key);
            }}
          >
            {t(`ecommerce.afterSale.actions.${labels.reject}`)}
          </TkButton>
        </>
      ) : null}
      {orderId ? (
        <TkButton
          size="sm"
          variant="secondary"
          onClick={(event) => {
            event.stopPropagation();
            onOpenConversation(orderId);
          }}
        >
          {t("ecommerce.afterSale.actions.openConversation")}
        </TkButton>
      ) : null}
    </span>
  );
});

const AfterSaleRow = observer(function AfterSaleRow({
  request,
  shopAlias,
  nowMs,
  decidingKey,
  onOpen,
  onApprove,
  onReject,
  onOpenConversation,
}: {
  request: AfterSaleRequestNode;
  shopAlias: string | null;
  nowMs: number;
  /** The request being approved from the list, if any. */
  decidingKey: string | null;
  onOpen: (key: string) => void;
  onApprove: (key: string) => void;
  onReject: (key: string) => void;
  onOpenConversation: (orderId: string) => void;
}) {
  const { t, i18n } = useTranslation();
  const shop = shopDisplayLabel({
    id: request.shopId,
    alias: shopAlias,
    shopName: request.shopName,
  });
  const firstLine = request.lines[0];
  const productImage =
    request.lines.find((line) => line.productImageUrl?.trim())?.productImageUrl?.trim() ?? null;
  const key = request.key;
  return (
    <TkInteractiveTableRow onActivate={() => onOpen(key)}>
      <td className="tk-v1-table-cell-shrink">
        <TkBadge tone={request.kind === "CANCELLATION" ? "neutral" : "info"}>
          {afterSaleKindLabel(t, request.kind)}
        </TkBadge>
      </td>
      <td>
        {request.needsReview ? (
          <AfterSaleDeadline
            sellerActionDeadline={request.sellerActionDeadline}
            createTime={request.createTime}
            nowMs={nowMs}
          />
        ) : (
          "-"
        )}
      </td>
      <td className="after-sale-shop-cell">
        <TkPrivate sensitive={shop.sensitive} className="tk-v1-table-truncate" title={shop.text}>
          {shop.text}
        </TkPrivate>
      </td>
      <td className="after-sale-order-cell">
        {request.orderId ? (
          <AfterSaleCopyValue
            value={request.orderId}
            label={t("ecommerce.afterSale.copyOrderId")}
          />
        ) : (
          "-"
        )}
      </td>
      <td className="after-sale-product-cell">
        <CompactProductField
          title={firstLine?.productName ?? firstLine?.skuName}
          imageUrl={productImage}
          skus={request.lines.map((line) => line.sellerSku)}
          extraSkuCount={Math.max(0, request.lines.length - 1)}
          skuLabel={t("ecommerce.afterSale.detail.lineSellerSku")}
        />
      </td>
      <td className="tk-v1-table-cell-numeric">
        {formatOrderMoney(request.refundTotal, request.currency, i18n.language)}
      </td>
      <td>
        <span className="after-sale-status-cell">
          <TkBadge tone="neutral">{afterSaleStatusLabel(t, request.status)}</TkBadge>
          {request.decisionAwaitingPlatform ? (
            <TkBadge tone="accent">{t("ecommerce.afterSale.awaitingPlatform")}</TkBadge>
          ) : null}
        </span>
      </td>
      <td>
        <TkHoverTip onlyWhenClipped
          className="tk-v1-table-truncate"
          label={afterSaleSellerActionLabel(t, request.sellerNextAction)}
        >
          {afterSaleSellerActionLabel(t, request.sellerNextAction)}
        </TkHoverTip>
      </td>
      <td className="tk-v1-table-cell-end">
        <AfterSaleRowActions
          request={request}
          deciding={decidingKey === key}
          busy={decidingKey !== null && decidingKey !== key}
          onApprove={onApprove}
          onReject={onReject}
          onOpenConversation={onOpenConversation}
        />
      </td>
    </TkInteractiveTableRow>
  );
});

/** Column helpers (README 6.6): the kind badge takes only its room, the refund compares, actions trail. */
const AFTER_SALE_COLUMN_CLASS: Partial<Record<string, string>> = {
  kind: "tk-v1-table-cell-shrink",
  refund: "tk-v1-table-cell-numeric",
  actions: "tk-v1-table-cell-end",
};

export const AfterSaleTable = observer(function AfterSaleTable({
  onOpenConversation,
}: {
  onOpenConversation: (orderId: string) => void;
}) {
  const { t } = useTranslation();
  const entityStore = useEntityStore();
  const afterSale = entityStore.ecommerceAfterSale;
  const nowMs = useNow();

  // Every state sits in the panel body, the same place on every list page (README 6.19).
  if (afterSale.loading && !afterSale.loaded) {
    return (
      <TkPanelBody>
        <TkLoadingState label={t("common.loading")} />
      </TkPanelBody>
    );
  }
  if (!afterSale.allShops && afterSale.shopIds.length === 0) {
    return (
      <TkPanelBody>
        <TkEmptyState title={t("ecommerce.afterSale.shopsRequired")} />
      </TkPanelBody>
    );
  }
  if (afterSale.windowIssue) {
    return (
      <TkPanelBody>
        <TkEmptyState
          title={t(`ecommerce.afterSale.windowIssue.${afterSale.windowIssue}`, {
            days: AFTER_SALE_MAX_WINDOW_DAYS,
          })}
        />
      </TkPanelBody>
    );
  }
  if (afterSale.loaded && afterSale.requests.length === 0) {
    const toReview = afterSale.view === "TO_REVIEW";
    return (
      <TkPanelBody>
        <TkEmptyState
          title={t(
            toReview
              ? "ecommerce.afterSale.empty.toReviewTitle"
              : "ecommerce.afterSale.empty.allTitle",
          )}
          description={t(
            toReview
              ? "ecommerce.afterSale.empty.toReviewBody"
              : "ecommerce.afterSale.empty.allBody",
          )}
        />
      </TkPanelBody>
    );
  }

  const aliasByShopId = new Map(entityStore.shops.map((shop) => [shop.id, shop.alias ?? null]));
  // Time left is the decision the view is ordered by, so it sits next to the kind and is never
  // pushed out of a narrow pane.
  const headers = [
    "kind",
    "timeLeft",
    "shop",
    "order",
    "product",
    "refund",
    "status",
    "action",
    "actions",
  ];
  const approveRequest = afterSale.rowApproveRequest;
  const approveDecision = approveRequest?.decision;
  const rowError = afterSale.rowDecisionError;
  return (
    <>
      {rowError ? (
        <TkPanelBody>
          <TkAlert
            tone="danger"
            title={t("ecommerce.afterSale.rowDecisionFailed", { requestId: rowError.requestId })}
            actions={
              <TkButton
                variant="ghost"
                size="sm"
                onClick={() => afterSale.dismissRowDecisionError()}
              >
                {t("ecommerce.afterSale.notice.dismiss")}
              </TkButton>
            }
          >
            {afterSaleDecisionErrorText(t, rowError.message)}
          </TkAlert>
        </TkPanelBody>
      ) : null}
      <TkTableFrame variant="embedded" nowrap>
        <table className="after-sale-table">
          <thead>
            <tr>
              {headers.map((header) => (
                <th
                  key={header}
                  className={AFTER_SALE_COLUMN_CLASS[header]}
                >
                  {t(`ecommerce.afterSale.columns.${header}`)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {afterSale.requests.map((request) => (
              <AfterSaleRow
                key={request.key}
                request={request}
                shopAlias={aliasByShopId.get(request.shopId) ?? null}
                nowMs={nowMs}
                decidingKey={afterSale.rowDecidingKey}
                onOpen={(key) => afterSale.openDetail(key).catch(() => {})}
                onApprove={(key) => afterSale.beginRowApprove(key)}
                onReject={(key) => afterSale.openDetailForReject(key).catch(() => {})}
                onOpenConversation={onOpenConversation}
              />
            ))}
          </tbody>
        </table>
      </TkTableFrame>
      {/* An append-style list, not paging: it keeps its own footer (README 6.21). */}
      {afterSale.hasMore ? (
        <TkPanelFooter>
          <TkButton
            variant="secondary"
            disabled={afterSale.loadingMore}
            aria-busy={afterSale.loadingMore || undefined}
            onClick={() => afterSale.fetchMore().catch(() => {})}
          >
            {afterSale.loadingMore ? t("common.loading") : t("ecommerce.afterSale.loadMore")}
          </TkButton>
        </TkPanelFooter>
      ) : null}
      <TkConfirmDialog
        isOpen={approveDecision != null}
        title={
          approveDecision
            ? t("ecommerce.afterSale.decision.confirmActionTitle", {
                action: t(
                  `ecommerce.afterSale.actions.${afterSaleActionLabels(approveDecision).approve}`,
                ),
              })
            : ""
        }
        message={
          approveRequest
            ? t("ecommerce.afterSale.decision.confirmActionBody", {
                kind: afterSaleKindLabel(t, approveRequest.kind),
                requestId: approveRequest.requestId,
              })
            : ""
        }
        confirmLabel={t("ecommerce.afterSale.decision.confirmApprove")}
        cancelLabel={t("common.cancel")}
        confirmVariant="primary"
        onCancel={() => afterSale.cancelRowApprove()}
        onConfirm={() => afterSale.approveFromList().catch(() => {})}
      />
    </>
  );
});
