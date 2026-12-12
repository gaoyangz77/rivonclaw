import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import {
  TkAlert,
  TkLoadingState,
  TkPrivate,
  TkText,
  TkTimeline,
  TkTimelineItem,
} from "../../../../components/design-system/index.js";
import { formatCompactDateTime, platformValueLabel } from "../../customer-service-order-utils.js";
import { useEntityStore } from "../../../../store/EntityStoreProvider.js";
import { ReturnRecordEvidence } from "../ReturnRecordEvidence.js";

/** Live negotiation history of the open request, including the buyer's evidence photos and videos. */
export const AfterSaleHistory = observer(function AfterSaleHistory() {
  const { t } = useTranslation();
  const detail = useEntityStore().ecommerceAfterSale.detail;

  if (detail.recordsStatus === "loading" || detail.recordsStatus === "idle") {
    return <TkLoadingState size="inline" label={t("ecommerce.afterSale.history.loading")} />;
  }
  if (detail.recordsStatus === "error") {
    return (
      <TkAlert tone="danger" title={t("ecommerce.afterSale.history.failed")}>
        {detail.recordsError}
      </TkAlert>
    );
  }
  if (detail.records.length === 0) {
    return (
      <TkText as="p" tone="muted">
        {t("ecommerce.afterSale.history.empty")}
      </TkText>
    );
  }
  return (
    <TkTimeline>
      {detail.records.map((record, index) => (
        <TkTimelineItem
          key={index}
          meta={
            <>
              {[platformValueLabel(t, "recordRole", record.role), formatCompactDateTime(record.createTime)]
                .filter(Boolean)
                .join(" · ")}
            </>
          }
        >
          <div className="after-sale-history-item">
            <TkText as="strong">{platformValueLabel(t, "recordEvent", record.event) || "-"}</TkText>
            {record.description ? <TkText as="p">{record.description}</TkText> : null}
            {record.reasonText ? <TkText as="p">{record.reasonText}</TkText> : null}
            {record.note ? (
              <TkText as="p">
                <TkPrivate>{record.note}</TkPrivate>
              </TkText>
            ) : null}
            <ReturnRecordEvidence images={record.images} videos={record.videos} />
          </div>
        </TkTimelineItem>
      ))}
    </TkTimeline>
  );
});
