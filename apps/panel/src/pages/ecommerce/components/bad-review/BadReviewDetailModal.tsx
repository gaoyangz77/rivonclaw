import { useEffect, useState } from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import {
  TkAlert,
  TkBadge,
  TkButton,
  TkChoiceSelect,
  TkFormStack,
  TkKeyValueList,
  TkModal,
  TkModalBody,
  TkModalFooter,
  TkModalHeader,
  TkPrivate,
  TkSection,
  TkText,
  TkTextArea,
  type TkKeyValueItem,
} from "../../../../components/design-system/index.js";
import {
  BAD_REVIEW_PICKABLE_STATUSES,
  type BadReviewHandlingStatus,
} from "../../../../lib/bad-review.js";
import { useEntityStore } from "../../../../store/EntityStoreProvider.js";
import {
  badReviewAiProgressLabel,
  badReviewSourceLabel,
  badReviewStatusLabel,
} from "../../bad-review-labels.js";
import { formatCompactDateTime } from "../../customer-service-order-utils.js";
import { AfterSaleCopyValue } from "../after-sale/AfterSaleCopyValue.js";
import { BadReviewActions } from "./BadReviewActions.js";

const PREFIX = "ecommerce.badReview";

export const BadReviewDetailModal = observer(function BadReviewDetailModal({
  onStart,
  onOpenConversation,
}: {
  onStart: (shopId: string, reviewId: string) => void;
  onOpenConversation: (orderId: string) => void;
}) {
  const { t } = useTranslation();
  const badReview = useEntityStore().ecommerceBadReview;
  const review = badReview.selectedReview;
  const reviewId = review?.id ?? null;
  // Unsaved input only; the saved status and history are read from the store row.
  const [draftStatus, setDraftStatus] = useState("");
  const [draftNote, setDraftNote] = useState("");
  useEffect(() => {
    setDraftStatus("");
    setDraftNote("");
  }, [reviewId]);

  const save = () => {
    const current = badReview.selectedReview;
    if (!current) return;
    const status = (draftStatus || current.handlingStatus) as BadReviewHandlingStatus | null;
    if (!status) return;
    badReview
      .updateFollowUpStatus(current.shopId, current.id, status, draftNote)
      .then(() => {
        setDraftStatus("");
        setDraftNote("");
      })
      .catch(() => {});
  };

  const facts: TkKeyValueItem[] = review
    ? [
        { id: "shop", label: t(`${PREFIX}.columns.shop`), value: review.shopName },
        {
          id: "rating",
          label: t(`${PREFIX}.columns.rating`),
          value: review.rating == null ? "-" : String(review.rating),
        },
        {
          id: "reviewTime",
          label: t(`${PREFIX}.columns.reviewTime`),
          value: review.reviewTime ? formatCompactDateTime(review.reviewTime) : "-",
        },
        { id: "source", label: t(`${PREFIX}.columns.source`), value: badReviewSourceLabel(t, review.source) },
        { id: "ai", label: t(`${PREFIX}.columns.ai`), value: badReviewAiProgressLabel(t, review) },
        // Every fact of a review is masked in privacy mode, as before.
      ].map((item) => ({ ...item, sensitive: true }))
    : [];
  const busy = review ? badReview.busyReviewIds.includes(review.id) : false;

  return (
    <TkModal
      isOpen={review != null}
      onClose={() => badReview.selectReview(null)}
      title={t(`${PREFIX}.detail.title`)}
      closeLabel={t("common.close")}
      size="lg"
      padding="none"
      hideHeader
    >
      {review ? (
        <>
          <TkModalHeader
            title={t(`${PREFIX}.detail.title`)}
            meta={
              <>
                <TkBadge
                  tone={
                    review.handlingStatus === GQL.ProductReviewHandlingStatus.InProgress
                      ? "warning"
                      : "neutral"
                  }
                >
                  {badReviewStatusLabel(t, review.handlingStatus)}
                </TkBadge>
                {review.orderId ? (
                  <span>
                    {t(`${PREFIX}.columns.order`)}{" "}
                    <AfterSaleCopyValue value={review.orderId} label={t(`${PREFIX}.columns.order`)} />
                  </span>
                ) : null}
              </>
            }
          />
          <TkModalBody scroll>
            <div className="bad-review-detail">
              {badReview.actionError ? (
                <TkAlert tone="danger" title={t(`${PREFIX}.actions.failed`)}>
                  {badReview.actionError}
                </TkAlert>
              ) : null}
              <TkKeyValueList items={facts} labelWidth="sm" />
              <TkSection title={t(`${PREFIX}.detail.content`)}>
                <TkText as="p" className="bad-review-content">
                  <TkPrivate>
                    {review.content || review.title || t(`${PREFIX}.detail.noContent`)}
                  </TkPrivate>
                </TkText>
              </TkSection>
              <TkSection title={t(`${PREFIX}.detail.statusSection`)}>
                <TkFormStack gap="sm">
                  <TkChoiceSelect
                    width="sm"
                    label={t(`${PREFIX}.columns.status`)}
                    value={draftStatus || review.handlingStatus || ""}
                    options={[
                      ...(review.handlingStatus &&
                      !BAD_REVIEW_PICKABLE_STATUSES.includes(review.handlingStatus)
                        ? [
                            {
                              value: review.handlingStatus,
                              label: badReviewStatusLabel(t, review.handlingStatus),
                            },
                          ]
                        : []),
                      ...(review.handlingStatus
                        ? []
                        : [{ value: "", label: badReviewStatusLabel(t, null) }]),
                      ...BAD_REVIEW_PICKABLE_STATUSES.map((status) => ({
                        value: status,
                        label: badReviewStatusLabel(t, status),
                      })),
                    ]}
                    onChange={setDraftStatus}
                  />
                  <TkTextArea
                    rows={2}
                    label={t(`${PREFIX}.detail.note`)}
                    value={draftNote}
                    maxLength={2000}
                    showCount
                    onChange={(event) => setDraftNote(event.target.value)}
                  />
                  <div>
                    <TkButton
                      variant="primary"
                      disabled={!draftStatus && !draftNote.trim()}
                      loading={busy}
                      onClick={save}
                    >
                      {t(`${PREFIX}.detail.save`)}
                    </TkButton>
                  </div>
                </TkFormStack>
              </TkSection>
              <TkSection title={t(`${PREFIX}.detail.history`)}>
                {review.handlingEvents.length === 0 ? (
                  <TkText as="p" tone="muted">
                    {t(`${PREFIX}.detail.noHistory`)}
                  </TkText>
                ) : (
                  <ol className="bad-review-history">
                    {[...review.handlingEvents].reverse().map((event, index) => (
                      <li key={`${event.at}:${event.to}:${index}`}>
                        <strong>{badReviewStatusLabel(t, event.to)}</strong>
                        <TkText tone="muted">
                          {formatCompactDateTime(event.at)} ·{" "}
                          {t(`${PREFIX}.eventSource.${event.source}`)}
                        </TkText>
                        {event.note ? (
                          <TkText as="p" className="bad-review-content">
                            <TkPrivate>{event.note}</TkPrivate>
                          </TkText>
                        ) : null}
                      </li>
                    ))}
                  </ol>
                )}
              </TkSection>
            </div>
          </TkModalBody>
          {/* The review's own actions: start the follow-up, open the buyer's conversation. */}
          <TkModalFooter
            actions={
              <BadReviewActions
                review={review}
                busy={busy}
                onStart={onStart}
                onOpenConversation={onOpenConversation}
              />
            }
          />
        </>
      ) : null}
    </TkModal>
  );
});
