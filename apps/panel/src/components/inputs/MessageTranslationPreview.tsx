import { useTranslation } from "react-i18next";
import {
  TkAlert,
  TkBadge,
  TkButton,
  TkModal,
  TkModalBody,
  TkModalFooter,
  TkText,
  TkTextArea,
} from "../design-system/index.js";
import type { useMessageTranslation } from "../../hooks/useMessageTranslation.js";
import { languageLabel } from "../../lib/message-translation.js";
import "./MessageTranslationPreview.css";

export function MessageTranslationPreview({
  controller,
}: {
  controller: ReturnType<typeof useMessageTranslation>;
}) {
  const { t, i18n } = useTranslation();
  const preview = controller.preview;
  if (!preview) return null;
  const language = preview.language ? languageLabel(preview.language, i18n.language) : null;
  return (
    <TkModal
      isOpen
      title={t("messageTranslation.title")}
      onClose={controller.close}
      closeLabel={t("common.close")}
      hideCloseButton={preview.sending}
      preventBackdropClose={preview.sending}
      size="lg"
      padding="none"
    >
      <TkModalBody
        className="message-translation-preview"
        aria-busy={preview.loading || preview.sending}
      >
        {language ? (
          <div className="message-translation-language">
            <strong>{t("messageTranslation.target", { language })}</strong>
            <TkBadge tone="neutral">{t(`messageTranslation.source.${preview.source}`)}</TkBadge>
          </div>
        ) : null}
        <TkTextArea
          label={t("messageTranslation.original")}
          value={preview.original}
          readOnly
          rows={3}
        />
        {preview.fromAutoSend && preview.source === "site" && !preview.textSent ? (
          <TkText as="p" tone="muted" size="supporting">{t("messageTranslation.siteReview")}</TkText>
        ) : null}
        {preview.loading ? <p role="status">{t("messageTranslation.generating")}</p> : null}
        {preview.language ? (
          <TkTextArea
            label={t("messageTranslation.translated")}
            value={preview.text}
            rows={5}
            dir="auto"
            disabled={preview.sending || preview.textSent || preview.freezeText}
            onChange={(event) => controller.edit(event.target.value)}
          />
        ) : null}
        {preview.textSent ? <TkText as="p" tone="muted" size="supporting">{t("messageTranslation.textSent")}</TkText> : null}
        {preview.freezeText ? (
          <TkText as="p" tone="muted" size="supporting">{t("messageTranslation.deliveryUncertain")}</TkText>
        ) : null}
        {preview.error ? (
          <TkAlert tone="danger" title={t("messageTranslation.failed")}>
            {preview.error}
          </TkAlert>
        ) : null}
      </TkModalBody>
      <TkModalFooter
        actions={
          !preview.loading && !preview.language ? (
            <TkButton variant="secondary" onClick={() => void controller.generate()}>
              {t("messageTranslation.retry")}
            </TkButton>
          ) : null
        }
        cancel={
          <TkButton disabled={preview.sending} variant="secondary" onClick={controller.close}>
            {t("common.cancel")}
          </TkButton>
        }
        primary={
          <TkButton
            variant="primary"
            disabled={preview.loading || !preview.text.trim()}
            loading={preview.sending}
            onClick={() => void controller.confirm()}
          >
            {t(preview.textSent ? "messageTranslation.retryRemaining" : "messageTranslation.send")}
          </TkButton>
        }
      />
    </TkModal>
  );
}
