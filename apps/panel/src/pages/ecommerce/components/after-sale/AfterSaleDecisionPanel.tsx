import { useRef, useState } from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import {
  TkAlert,
  TkButton,
  TkChoiceSelect,
  TkConfirmDialog,
  TkFormGroup,
  TkFormStack,
  TkLoadingState,
  TkModalBody,
  TkModalFooter,
  TkText,
  TkTextArea,
} from "../../../../components/design-system/index.js";
import { MessageAttachmentPreviews } from "../../../../components/inputs/MessageAttachmentPreviews.js";
import { useToast } from "../../../../components/Toast.js";
import { useMessageAttachmentDrafts } from "../../../../hooks/useMessageAttachmentDrafts.js";
import {
  AFTER_SALE_REJECT_IMAGE_MAX_BYTES,
  AFTER_SALE_REJECT_IMAGE_TYPES,
  AFTER_SALE_REJECT_IMAGES_MAX_TOTAL_BYTES,
  afterSaleActionLabels,
  toRejectImage,
} from "../../../../lib/after-sale.js";
import { useEntityStore } from "../../../../store/EntityStoreProvider.js";
import type { AfterSaleRequestNode } from "../../../../store/models/EcommerceAfterSaleModel.js";
import {
  afterSaleDecisionErrorText,
  afterSaleKindLabel,
  afterSaleSellerActionLabel,
  afterSaleSellerDecisionLabel,
} from "../../after-sale-labels.js";

const MB = 1024 * 1024;

/** Opens the buyer's conversation for the request's order, as on Bad Reviews. */
function OpenConversationButton({
  orderId,
  disabled,
  onOpenConversation,
}: {
  orderId: string | null | undefined;
  disabled?: boolean;
  onOpenConversation: (orderId: string) => void;
}) {
  const { t } = useTranslation();
  if (!orderId) return null;
  return (
    <TkButton variant="secondary" disabled={disabled} onClick={() => onOpenConversation(orderId)}>
      {t("ecommerce.afterSale.actions.openConversation")}
    </TkButton>
  );
}

/**
 * The detail's footer (TkModalFooter): approve / reject for the open request, offered only when a
 * backend decision maps to it, and Open conversation beside them whatever the request's state. A
 * rejection opens its form above the footer; the preview above it stays scrollable.
 */
export const AfterSaleDecisionPanel = observer(function AfterSaleDecisionPanel({
  request,
  onOpenConversation,
}: {
  request: AfterSaleRequestNode;
  onOpenConversation: (orderId: string) => void;
}) {
  const { t } = useTranslation();
  const { showToast } = useToast();
  const afterSale = useEntityStore().ecommerceAfterSale;
  const detail = afterSale.detail;
  const fileInput = useRef<HTMLInputElement>(null);
  const [preparingImages, setPreparingImages] = useState(false);
  // Unsaved evidence files are a draft: they live in React and are discarded when another request
  // opens or the reject form closes. Only base64 snapshots cross into the MST action.
  const evidence = useMessageAttachmentDrafts({
    scopeKey: `${request.key}:${detail.decisionMode}`,
    disabled: detail.deciding,
    imageTypes: AFTER_SALE_REJECT_IMAGE_TYPES,
    maxImageBytes: AFTER_SALE_REJECT_IMAGE_MAX_BYTES,
    onError: (message) => showToast(message, "error"),
  });

  const openConversation = (
    <OpenConversationButton
      orderId={request.orderId}
      disabled={detail.deciding}
      onOpenConversation={onOpenConversation}
    />
  );
  // A request the seller cannot decide here keeps the footer, with the reason at its start.
  if (request.decisionAwaitingPlatform) {
    return (
      <TkModalFooter
        start={t("ecommerce.afterSale.decision.awaitingPlatform", {
          decision: afterSaleSellerDecisionLabel(t, request.sellerDecision),
        })}
        actions={openConversation}
      />
    );
  }
  if (!request.needsReview) {
    return (
      <TkModalFooter
        start={t("ecommerce.afterSale.decision.notAwaiting")}
        actions={openConversation}
      />
    );
  }
  if (!request.decision) {
    return (
      <TkModalFooter start={t("ecommerce.afterSale.decision.readOnly")} actions={openConversation} />
    );
  }

  const labels = afterSaleActionLabels(request.decision);
  const approveLabel = t(`ecommerce.afterSale.actions.${labels.approve}`);
  const rejecting = detail.decisionMode === "reject";
  const evidenceBytes = evidence.items.reduce((total, item) => total + item.file.size, 0);
  const evidenceTooLarge = evidenceBytes > AFTER_SALE_REJECT_IMAGES_MAX_TOTAL_BYTES;
  const busy = detail.deciding || preparingImages;

  async function submitReject(): Promise<void> {
    setPreparingImages(true);
    let images;
    try {
      images = await Promise.all(evidence.items.map((item) => toRejectImage(item.file)));
    } finally {
      setPreparingImages(false);
    }
    await afterSale.reject(images);
  }
  const reasonOptions = detail.rejectReasons
    .filter((reason) => reason.reasonId)
    .map((reason) => ({
      value: reason.reasonId as string,
      label: reason.reasonText || (reason.reasonId as string),
    }));

  const decisionError = detail.decisionError ? (
    <TkAlert tone="danger" title={t("ecommerce.afterSale.decision.failed")}>
      {afterSaleDecisionErrorText(t, detail.decisionError)}
    </TkAlert>
  ) : null;

  return (
    <>
      {/* The reject form and a failed decision sit in a second body that does not scroll, between
          the scrolling preview and the footer, so they are never scrolled out of sight. */}
      {rejecting ? (
        <TkModalBody>
          <TkFormStack>
            {decisionError}
            <TkFormGroup title={t(`ecommerce.afterSale.actions.${labels.reject}`)} headingLevel={3}>
              {detail.reasonsLoading ? (
                <TkLoadingState
                  size="inline"
                  label={t("ecommerce.afterSale.decision.reasonsLoading")}
                />
              ) : detail.reasonsError ? (
                <TkAlert tone="danger" title={t("ecommerce.afterSale.decision.reasonsFailed")}>
                  {detail.reasonsError}
                </TkAlert>
              ) : reasonOptions.length === 0 ? (
                <TkText as="p" tone="muted">
                  {t("ecommerce.afterSale.decision.reasonsEmpty")}
                </TkText>
              ) : (
                <TkChoiceSelect
                  width="lg"
                  label={t("ecommerce.afterSale.decision.rejectReason")}
                  placeholder={t("ecommerce.afterSale.decision.rejectReasonPlaceholder")}
                  value={detail.rejectReasonDraft}
                  options={reasonOptions}
                  disabled={busy}
                  onChange={(value) => afterSale.setRejectReason(value)}
                />
              )}
              <TkTextArea
                size="sm"
                rows={3}
                label={t("ecommerce.afterSale.decision.rejectComment")}
                value={detail.rejectCommentDraft}
                disabled={busy}
                onChange={(event) => afterSale.setRejectComment(event.target.value)}
                onPaste={evidence.onPaste}
              />
              <div className="tk-v1-field after-sale-evidence">
                <span className="tk-v1-label">
                  {t("ecommerce.afterSale.decision.evidenceImages")}
                </span>
                <MessageAttachmentPreviews
                  items={evidence.items}
                  onRemove={evidence.remove}
                  disabled={busy}
                />
                <div className="after-sale-evidence-actions">
                  <TkButton
                    size="sm"
                    variant="secondary"
                    disabled={busy}
                    onClick={() => fileInput.current?.click()}
                  >
                    {t("ecommerce.afterSale.decision.addEvidenceImages")}
                  </TkButton>
                  <span className="tk-v1-field-support">
                    {t("ecommerce.afterSale.decision.evidenceImagesHint", {
                      imageMb: AFTER_SALE_REJECT_IMAGE_MAX_BYTES / MB,
                      totalMb: AFTER_SALE_REJECT_IMAGES_MAX_TOTAL_BYTES / MB,
                    })}
                  </span>
                </div>
                {evidenceTooLarge ? (
                  <p className="after-sale-evidence-error" role="alert">
                    {t("ecommerce.afterSale.decision.evidenceImagesTooLarge", {
                      totalMb: AFTER_SALE_REJECT_IMAGES_MAX_TOTAL_BYTES / MB,
                    })}
                  </p>
                ) : null}
                <input
                  ref={fileInput}
                  className="message-attachment-file-input"
                  type="file"
                  accept={AFTER_SALE_REJECT_IMAGE_TYPES.join(",")}
                  multiple
                  disabled={busy}
                  aria-label={t("ecommerce.afterSale.decision.addEvidenceImages")}
                  onChange={(event) => {
                    void evidence.addFiles(event.currentTarget.files);
                    event.currentTarget.value = "";
                  }}
                />
              </div>
            </TkFormGroup>
          </TkFormStack>
        </TkModalBody>
      ) : decisionError ? (
        <TkModalBody>{decisionError}</TkModalBody>
      ) : null}
      {rejecting ? (
        <TkModalFooter
          cancel={
            <TkButton
              variant="secondary"
              disabled={busy}
              onClick={() => afterSale.cancelDecision()}
            >
              {t("common.cancel")}
            </TkButton>
          }
          primary={
            <TkButton
              variant="danger"
              disabled={
                busy || detail.reasonsLoading || !detail.rejectReasonDraft || evidenceTooLarge
              }
              aria-busy={busy || undefined}
              onClick={() => submitReject().catch(() => {})}
            >
              {t("ecommerce.afterSale.decision.submitReject")}
            </TkButton>
          }
        />
      ) : (
        <TkModalFooter
          start={
            <span>
              {t("ecommerce.afterSale.detail.fields.action")}:{" "}
              <strong>{afterSaleSellerActionLabel(t, request.sellerNextAction)}</strong>
            </span>
          }
          actions={
            <>
              {openConversation}
              <TkButton
                variant="danger"
                disabled={detail.deciding}
                onClick={() => afterSale.beginReject().catch(() => {})}
              >
                {t(`ecommerce.afterSale.actions.${labels.reject}`)}
              </TkButton>
            </>
          }
          primary={
            <TkButton
              variant="primary"
              disabled={detail.deciding}
              aria-busy={detail.deciding || undefined}
              onClick={() => afterSale.beginApprove()}
            >
              {approveLabel}
            </TkButton>
          }
        />
      )}
      <TkConfirmDialog
        isOpen={detail.decisionMode === "confirmApprove"}
        title={t("ecommerce.afterSale.decision.confirmActionTitle", { action: approveLabel })}
        message={t("ecommerce.afterSale.decision.confirmActionBody", {
          kind: afterSaleKindLabel(t, request.kind),
          requestId: request.requestId,
        })}
        confirmLabel={t("ecommerce.afterSale.decision.confirmApprove")}
        cancelLabel={t("common.cancel")}
        confirmVariant="primary"
        onCancel={() => afterSale.cancelDecision()}
        onConfirm={() => {
          afterSale.cancelDecision();
          afterSale.approve().catch(() => {});
        }}
      />
    </>
  );
});
