import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import {
  TkBadge,
  TkKeyValueList,
  TkModal,
  TkModalBody,
  TkModalHeader,
  TkPrivate,
  TkSection,
  TkText,
  type TkKeyValueItem,
} from "../../../../components/design-system/index.js";
import { ModuleIcon } from "../../../../components/icons.js";
import { RemoteMediaImage } from "../../../../components/images/RemoteMediaImage.js";
import { shopDisplayLabel } from "../../../../lib/shop-display.js";
import { useEntityStore } from "../../../../store/EntityStoreProvider.js";
import type { AfterSaleRequestNode } from "../../../../store/models/EcommerceAfterSaleModel.js";
import {
  afterSaleKindLabel,
  afterSaleSellerActionLabel,
  afterSaleSellerDecisionLabel,
  afterSaleStatusLabel,
} from "../../after-sale-labels.js";
import {
  formatCompactDateTime,
  formatOrderMoney,
  humanizePlatformValue,
  platformValueLabel,
} from "../../customer-service-order-utils.js";
import { useNow } from "../../hooks/useNow.js";
import { AfterSaleCopyValue } from "./AfterSaleCopyValue.js";
import { AfterSaleDeadline } from "./AfterSaleDeadline.js";
import { AfterSaleDecisionPanel } from "./AfterSaleDecisionPanel.js";
import { AfterSaleHistory } from "./AfterSaleHistory.js";
import { AfterSaleOrderSection } from "./AfterSaleOrderSection.js";

const PREFIX = "ecommerce.afterSale";

/**
 * The detail's header (record detail, README 6.19): the request kind as its name, then its status
 * badges and the ids that copy themselves (the header draws the close button itself).
 */
const AfterSaleDetailHeader = observer(function AfterSaleDetailHeader({
  request,
}: {
  request: AfterSaleRequestNode;
}) {
  const { t } = useTranslation();
  return (
    <TkModalHeader
      title={t(`${PREFIX}.detail.title`, { kind: afterSaleKindLabel(t, request.kind) })}
      meta={
        <>
          <TkBadge tone={request.kind === "CANCELLATION" ? "neutral" : "info"}>
            {afterSaleKindLabel(t, request.kind)}
          </TkBadge>
          <TkBadge tone="neutral">{afterSaleStatusLabel(t, request.status)}</TkBadge>
          {request.isQuickRefund ? (
            <TkBadge tone="accent">{t(`${PREFIX}.detail.quickRefund`)}</TkBadge>
          ) : null}
          {request.decisionAwaitingPlatform ? (
            <TkBadge tone="accent">{t(`${PREFIX}.awaitingPlatform`)}</TkBadge>
          ) : null}
          <span>
            {t(`${PREFIX}.detail.fields.requestId`)}
            <AfterSaleCopyValue value={request.requestId} label={t(`${PREFIX}.copyRequestId`)} />
          </span>
          {request.orderId ? (
            <span>
              {t(`${PREFIX}.detail.fields.order`)}
              <AfterSaleCopyValue value={request.orderId} label={t(`${PREFIX}.copyOrderId`)} />
            </span>
          ) : null}
        </>
      }
    />
  );
});

/** The request's own lines: what the buyer wants refunded, returned or replaced. */
const AfterSaleDetailLines = observer(function AfterSaleDetailLines({
  request,
}: {
  request: AfterSaleRequestNode;
}) {
  const { t, i18n } = useTranslation();
  if (request.lines.length === 0) return null;
  return (
    <TkSection title={t(`${PREFIX}.detail.linesSection`)}>
      <ul className="after-sale-lines">
        {request.lines.map((line) => {
          const name = line.productName ?? line.skuName ?? null;
          return (
            <li key={line.lineItemId}>
              <span className="after-sale-thumb" aria-hidden="true">
                {line.productImageUrl ? (
                  <RemoteMediaImage
                    alt=""
                    loading="lazy"
                    sensitive
                    sourceUrl={line.productImageUrl}
                  />
                ) : (
                  <ModuleIcon size={18} />
                )}
              </span>
              <span className="after-sale-line-copy">
                <TkPrivate as="strong" sensitive={name !== null} title={name ?? undefined}>
                  {name ?? "-"}
                </TkPrivate>
                {line.skuName ? (
                  <small>
                    {t(`${PREFIX}.detail.lineSku`)}: <TkPrivate>{line.skuName}</TkPrivate>
                  </small>
                ) : null}
                {line.sellerSku ? (
                  <small>
                    {t(`${PREFIX}.detail.lineSellerSku`)}:{" "}
                    <TkPrivate className="after-sale-mono">{line.sellerSku}</TkPrivate>
                  </small>
                ) : null}
              </span>
              <span className="after-sale-amount">
                {formatOrderMoney(
                  line.refundTotal,
                  line.currency ?? request.currency,
                  i18n.language,
                )}
              </span>
            </li>
          );
        })}
      </ul>
    </TkSection>
  );
});

const AfterSaleDetailBody = observer(function AfterSaleDetailBody({
  request,
}: {
  request: AfterSaleRequestNode;
}) {
  const { t, i18n } = useTranslation();
  const entityStore = useEntityStore();
  const nowMs = useNow();
  const alias = entityStore.shops.find((shop) => shop.id === request.shopId)?.alias ?? null;
  const shop = shopDisplayLabel({ id: request.shopId, alias, shopName: request.shopName });
  // What the seller decides on comes first: the refund, the time left and the shop.
  const facts: TkKeyValueItem[] = [
    {
      id: "refund",
      label: t(`${PREFIX}.detail.fields.refund`),
      value: formatOrderMoney(request.refundTotal, request.currency, i18n.language),
    },
    ...(request.needsReview
      ? [
          {
            id: "timeLeft",
            label: t(`${PREFIX}.columns.timeLeft`),
            value: (
              <AfterSaleDeadline
                sellerActionDeadline={request.sellerActionDeadline}
                createTime={request.createTime}
                nowMs={nowMs}
              />
            ),
          },
        ]
      : []),
    {
      id: "shop",
      label: t(`${PREFIX}.detail.fields.shop`),
      value: shop.text,
      sensitive: shop.sensitive,
    },
    {
      id: "reason",
      label: t(`${PREFIX}.detail.fields.reason`),
      value: request.reasonText ?? request.reason ?? "-",
    },
    {
      id: "requestType",
      label: t(`${PREFIX}.detail.fields.requestType`),
      value: request.requestType ? humanizePlatformValue(request.requestType) : "-",
    },
    {
      id: "role",
      label: t(`${PREFIX}.detail.fields.role`),
      value: request.role ? platformValueLabel(t, "recordRole", request.role) : "-",
    },
    {
      id: "action",
      label: t(`${PREFIX}.detail.fields.action`),
      value: afterSaleSellerActionLabel(t, request.sellerNextAction),
    },
    {
      id: "deadline",
      label: t(`${PREFIX}.detail.fields.deadline`),
      value: request.sellerActionDeadline
        ? formatCompactDateTime(request.sellerActionDeadline)
        : t(`${PREFIX}.timeLeft.noDeadline`),
    },
    {
      id: "created",
      label: t(`${PREFIX}.detail.fields.created`),
      value: formatCompactDateTime(request.createTime),
    },
    {
      id: "updated",
      label: t(`${PREFIX}.detail.fields.updated`),
      value: formatCompactDateTime(request.updateTime),
    },
  ];
  if (request.sellerDecision) {
    facts.push({
      id: "sellerDecision",
      label: t(`${PREFIX}.detail.fields.sellerDecision`),
      value: (
        <>
          {afterSaleSellerDecisionLabel(t, request.sellerDecision)}
          {request.sellerDecidedAt ? ` · ${formatCompactDateTime(request.sellerDecidedAt)}` : null}
        </>
      ),
    });
  }

  return (
    <TkModalBody scroll>
      <div className="after-sale-detail-grid">
        <div className="after-sale-detail-column">
          <TkSection title={t(`${PREFIX}.detail.requestSection`)}>
            <TkKeyValueList items={facts} labelWidth="sm" />
          </TkSection>
          <AfterSaleDetailLines request={request} />
          <TkSection title={t(`${PREFIX}.detail.historySection`)}>
            {request.kind === "CANCELLATION" ? (
              <TkText as="p" tone="muted">
                {t(`${PREFIX}.history.cancellationNone`)}
              </TkText>
            ) : (
              <AfterSaleHistory />
            )}
          </TkSection>
        </div>
        <div className="after-sale-detail-column">
          <AfterSaleOrderSection />
        </div>
      </div>
    </TkModalBody>
  );
});

export const AfterSaleDetailModal = observer(function AfterSaleDetailModal() {
  const { t } = useTranslation();
  const afterSale = useEntityStore().ecommerceAfterSale;
  const request = afterSale.selectedRequest;
  return (
    <TkModal
      isOpen={request != null}
      onClose={() => afterSale.closeDetail()}
      title={
        request ? t(`${PREFIX}.detail.title`, { kind: afterSaleKindLabel(t, request.kind) }) : ""
      }
      closeLabel={t("common.close")}
      size="2xl"
      padding="none"
      hideHeader
    >
      {request ? (
        <>
          <AfterSaleDetailHeader request={request} />
          <AfterSaleDetailBody request={request} />
          {/* The decision stays under the scrolling preview; a rejection opens its form there. */}
          <AfterSaleDecisionPanel request={request} />
        </>
      ) : null}
    </TkModal>
  );
});
