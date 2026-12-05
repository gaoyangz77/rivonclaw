import { useState } from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import {
  TkAlert,
  TkBadge,
  TkButton,
  TkCluster,
  TkKeyValueList,
  TkLoadingState,
  TkPrivate,
  TkSection,
  TkText,
} from "../../../../components/design-system/index.js";
import { ModuleIcon } from "../../../../components/icons.js";
import { RemoteMediaImage } from "../../../../components/images/RemoteMediaImage.js";
import { useEntityStore } from "../../../../store/EntityStoreProvider.js";
import { orderTrackingNumbers } from "../../../../store/models/EcommerceAfterSaleModel.js";
import {
  formatCompactDateTime,
  formatOrderMoney,
  platformValueLabel,
} from "../../customer-service-order-utils.js";
import { AfterSaleCopyValue } from "./AfterSaleCopyValue.js";

/** Carrier events, newest first; collapsed to the latest one. */
const AfterSaleTrackingEvents = observer(function AfterSaleTrackingEvents() {
  const { t } = useTranslation();
  const detail = useEntityStore().ecommerceAfterSale.detail;
  const [expanded, setExpanded] = useState(false);
  const prefix = "ecommerce.afterSale.order";
  if (detail.trackingStatus === "loading") {
    return <TkLoadingState size="inline" label={t(`${prefix}.trackingLoading`)} />;
  }
  if (detail.trackingStatus === "error") {
    return (
      <TkText as="p" tone="muted">
        {t(`${prefix}.trackingFailed`)}
      </TkText>
    );
  }
  if (detail.trackingStatus !== "loaded") return null;
  const events = [...(detail.tracking?.events ?? [])]
    .filter((event) => event.description)
    .sort((a, b) => (b.updateTimeMillis ?? 0) - (a.updateTimeMillis ?? 0));
  if (events.length === 0) {
    return (
      <TkText as="p" tone="muted">
        {t(`${prefix}.noEvents`)}
      </TkText>
    );
  }
  const shown = expanded ? events : events.slice(0, 1);
  return (
    <div className="after-sale-tracking">
      <ol className="after-sale-tracking-events">
        {shown.map((event, index) => (
          <li key={`${event.updateTimeMillis ?? 0}:${index}`}>
            <span>{event.description}</span>
            <time>
              {event.updateTimeMillis
                ? formatCompactDateTime(new Date(event.updateTimeMillis).toISOString())
                : "-"}
            </time>
          </li>
        ))}
      </ol>
      {events.length > 1 ? (
        <TkButton variant="ghost" size="sm" onClick={() => setExpanded((value) => !value)}>
          {expanded
            ? t(`${prefix}.hideEvents`)
            : t(`${prefix}.showEvents`, { count: events.length })}
        </TkButton>
      ) : null}
    </div>
  );
});

/**
 * The order behind the open request, read live from TikTok (ADR-099 Decision 10): its status and
 * money, timeline, shipping with the latest carrier events, recipient and items.
 */
export const AfterSaleOrderSection = observer(function AfterSaleOrderSection() {
  const { t, i18n } = useTranslation();
  const afterSale = useEntityStore().ecommerceAfterSale;
  const detail = afterSale.detail;
  const prefix = "ecommerce.afterSale.order";

  if (detail.orderStatus === "idle") return null;
  if (detail.orderStatus === "loading") {
    return (
      <TkSection title={t(`${prefix}.title`)}>
        <TkLoadingState size="inline" label={t(`${prefix}.loading`)} />
      </TkSection>
    );
  }
  if (detail.orderStatus === "error") {
    return (
      <TkSection title={t(`${prefix}.title`)}>
        <TkAlert
          tone="danger"
          title={t(`${prefix}.failed`)}
          actions={
            <TkButton
              variant="secondary"
              size="sm"
              onClick={() => afterSale.retryOrder().catch(() => {})}
            >
              {t(`${prefix}.retry`)}
            </TkButton>
          }
        />
      </TkSection>
    );
  }
  const order = detail.order;
  if (!order) {
    return (
      <TkSection title={t(`${prefix}.title`)}>
        <TkText as="p" tone="muted">
          {t(`${prefix}.unavailable`)}
        </TkText>
      </TkSection>
    );
  }

  const trackingNumber = detail.tracking?.trackingNumber ?? orderTrackingNumbers(order)[0] ?? null;
  const carrier = detail.tracking?.shippingProvider ?? order.shippingProvider ?? null;
  const recipient = order.recipientAddress;
  const items = order.lineItems ?? [];

  return (
    <>
      <TkSection
        title={t(`${prefix}.title`)}
        action={
          <TkCluster>
            <TkBadge tone="info">
              {platformValueLabel(t, "orderStatus", order.status) || t(`${prefix}.unknownStatus`)}
            </TkBadge>
            <strong>{formatOrderMoney(order.totalAmount, order.currency, i18n.language)}</strong>
          </TkCluster>
        }
      >
        <TkKeyValueList
          labelWidth="sm"
          items={[
            {
              id: "ordered",
              label: t(`${prefix}.orderedAt`),
              value: formatCompactDateTime(order.createTime),
            },
            {
              id: "paid",
              label: t(`${prefix}.paidAt`),
              value: formatCompactDateTime(order.paidTime),
            },
            {
              id: "delivered",
              label: t(`${prefix}.deliveredAt`),
              value: formatCompactDateTime(order.deliveryTime),
            },
            {
              id: "payment",
              label: t(`${prefix}.paymentMethod`),
              value: order.paymentMethodName || "-",
            },
          ]}
        />
      </TkSection>

      <TkSection title={t(`${prefix}.shipping`)}>
        <TkKeyValueList
          labelWidth="sm"
          items={[
            { id: "carrier", label: t(`${prefix}.carrier`), value: carrier || "-" },
            {
              id: "tracking",
              label: t(`${prefix}.trackingNumber`),
              value: trackingNumber ? (
                <AfterSaleCopyValue
                  value={trackingNumber}
                  label={t(`${prefix}.copyTrackingNumber`)}
                />
              ) : (
                "-"
              ),
            },
          ]}
        />
        <AfterSaleTrackingEvents />
      </TkSection>

      {recipient ? (
        <TkSection title={t(`${prefix}.recipient`)}>
          <TkKeyValueList
            labelWidth="sm"
            items={[
              {
                id: "name",
                label: t(`${prefix}.recipientName`),
                value: recipient.name || "-",
                sensitive: true,
              },
              {
                id: "phone",
                label: t(`${prefix}.phone`),
                value: recipient.phone || "-",
                sensitive: true,
              },
              {
                id: "address",
                label: t(`${prefix}.address`),
                value: recipient.fullAddress || "-",
                sensitive: true,
              },
            ]}
          />
        </TkSection>
      ) : null}

      {items.length > 0 ? (
        <TkSection title={t(`${prefix}.items`, { count: items.length })}>
          <ul className="after-sale-order-items">
            {items.map((item, index) => {
              const name = item.productName ?? item.skuName ?? null;
              return (
                <li key={item.orderLineItemId ?? `${index}`}>
                  <span className="after-sale-thumb after-sale-thumb-sm" aria-hidden="true">
                    {item.skuImage ? (
                      <RemoteMediaImage alt="" loading="lazy" sensitive sourceUrl={item.skuImage} />
                    ) : (
                      <ModuleIcon size={14} />
                    )}
                  </span>
                  <span className="after-sale-order-item-copy">
                    <TkPrivate as="strong" sensitive={name !== null} title={name ?? undefined}>
                      {name ?? "-"}
                    </TkPrivate>
                    {item.sellerSku || item.skuName ? (
                      <TkPrivate as="small">{item.sellerSku || item.skuName}</TkPrivate>
                    ) : null}
                  </span>
                  <span className="after-sale-order-item-price">
                    {formatOrderMoney(
                      item.salePrice,
                      item.currency ?? order.currency,
                      i18n.language,
                    )}
                    {item.quantity ? <small>×{item.quantity}</small> : null}
                  </span>
                </li>
              );
            })}
          </ul>
        </TkSection>
      ) : null}
    </>
  );
});
