import { useId, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  TkBadge,
  TkButton,
  TkCluster,
  TkInset,
  TkText,
} from "../../../components/design-system/index.js";
import { formatShortDateTime } from "../../../lib/format-datetime.js";
import { sampleShipmentWarning, type SampleShipment } from "../affiliate-sample-shipment.js";
import "./AffiliateSampleShipment.css";

const prefix = "ecommerce.affiliateWorkspace.workbench.";

export function AffiliateSampleShipmentWarning({
  sample,
  nowMs,
}: {
  sample: SampleShipment;
  nowMs?: number;
}) {
  const { t } = useTranslation();
  const warning = sampleShipmentWarning(sample, nowMs);
  return warning ? (
    <span className="affiliate-sample-shipment-warning">
      <TkBadge tone="warning">{t(`${prefix}${warning}`)}</TkBadge>
    </span>
  ) : null;
}

export function AffiliateSampleShipment({ sample }: { sample: SampleShipment }) {
  const { t, i18n } = useTranslation();
  const [showEvents, setShowEvents] = useState(false);
  const eventsId = useId();
  const order = sample.order;
  if (!order?.trackingSyncedAt) return null;
  const events = [...(order.trackingEvents ?? [])].sort(
    (a, b) => (b.updateTimeMillis ?? 0) - (a.updateTimeMillis ?? 0),
  );
  const status =
    order.status === "CANCELED" || order.status === "CANCEL" ? "CANCELLED" : order.status;
  return (
    <section className="affiliate-sample-shipment" aria-label={t(`${prefix}shipmentStatus`)}>
      <dl className="affiliate-sample-shipment-summary">
        <TkInset padding="sm" className="affiliate-entity-fact">
          <TkText as="dt" tone="muted" size="micro">
            {t(`${prefix}shipmentStatus`)}
          </TkText>
          <TkText as="dd" strong size="body" breakAnywhere className="affiliate-sample-shipment-value">
            {status
              ? t(`${prefix}shipmentStatusLabels.${status}`, {
                  defaultValue: status.replaceAll("_", " "),
                })
              : t(`${prefix}shipmentUnknown`)}
          </TkText>
        </TkInset>
        <TkInset padding="sm" className="affiliate-entity-fact">
          <TkText as="dt" tone="muted" size="micro">
            {t(`${prefix}shipmentCheckedAt`)}
          </TkText>
          <TkText as="dd" strong size="body" breakAnywhere className="affiliate-sample-shipment-value">
            {formatShortDateTime(order.trackingSyncedAt, i18n.language)}
          </TkText>
        </TkInset>
        <TkInset padding="sm" className="affiliate-entity-fact affiliate-sample-shipment-latest">
          <TkText as="dt" tone="muted" size="micro">
            {t(`${prefix}shipmentLatestEvent`)}
          </TkText>
          <TkText as="dd" size="body" breakAnywhere className="affiliate-sample-shipment-value affiliate-sample-shipment-latest-body">
            <TkCluster justify="between" className="affiliate-sample-shipment-latest-summary">
              <div className="affiliate-sample-shipment-latest-copy">
                <TkText as="p" size="body" strong breakAnywhere>
                  {order.latestTrackingEventDescription || t(`${prefix}shipmentNoEvents`)}
                </TkText>
                {order.latestTrackingEventAt ? (
                  <TkText as="div" tone="muted" size="micro">
                    {formatShortDateTime(order.latestTrackingEventAt, i18n.language)}
                  </TkText>
                ) : null}
              </div>
              {events.length ? (
                <TkButton
                  variant="secondary"
                  size="sm"
                  aria-expanded={showEvents}
                  aria-controls={eventsId}
                  onClick={() => setShowEvents((v) => !v)}
                >
                  {t(`${prefix}${showEvents ? "shipmentHideEvents" : "shipmentShowEvents"}`)}
                </TkButton>
              ) : null}
            </TkCluster>
            <AffiliateSampleShipmentWarning sample={sample} />
            {showEvents ? (
              <TkCluster as="ul" id={eventsId} className="affiliate-sample-shipment-events">
                {events.map((event, i) => (
                  <TkInset
                    as="li"
                    padding="sm"
                    className="affiliate-entity-fact"
                    key={`${event.updateTimeMillis}:${event.actionCode}:${i}`}
                  >
                    <TkText as="p" size="body" breakAnywhere className="affiliate-sample-shipment-event-text">
                      {event.description || event.actionCode || "—"}
                    </TkText>
                    <TkText as="div" tone="muted" size="micro">
                      {event.updateTimeMillis
                        ? formatShortDateTime(
                            new Date(event.updateTimeMillis).toISOString(),
                            i18n.language,
                          )
                        : "—"}
                    </TkText>
                  </TkInset>
                ))}
              </TkCluster>
            ) : null}
          </TkText>
        </TkInset>
      </dl>
    </section>
  );
}
