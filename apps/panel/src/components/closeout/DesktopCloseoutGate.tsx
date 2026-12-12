import { useState } from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { submitCloseout, CloseoutSubmitError, type CloseoutSubmitResult } from "../../api/closeout.js";
import { trackEvent } from "../../api/settings.js";
import { useEntityStore } from "../../store/EntityStoreProvider.js";
import { useRuntimeStatus } from "../../store/RuntimeStatusProvider.js";
import { AuthModal } from "../modals/AuthModal.js";
import {
  TkAlert,
  TkButton,
  TkModal,
  TkModalBody,
  TkModalFooter,
  TkText,
} from "../design-system/index.js";
import "./Closeout.css";

const KNOWN_ERROR_CODES = new Set([
  "NOT_SIGNED_IN",
  "DEVICE_ID_UNKNOWN",
  "GATEWAY_NOT_READY",
  "CHANNELS_TOO_LARGE",
  "SCHEDULED_TASKS_TOO_LARGE",
  "COLLECT_FAILED",
  "UPLOAD_FAILED",
  "RELEASE_FAILED",
]);

interface SubmitFailure {
  code: string;
  detail: string;
}

/**
 * The blocking "Migrate to the web version" step of the Desktop closeout release (ADR-134).
 *
 * Open while the device has not migrated and cannot be dismissed. A successful submit flips
 * `closeout.submittedAt` through the runtime status store, which would close the modal at
 * once; the receipt is kept in local state so the person sees what was sent and closes it
 * with "Continue". Everything here is UI state (flags and the receipt as plain data).
 */
export const DesktopCloseoutGate = observer(function DesktopCloseoutGate() {
  const { t } = useTranslation();
  const runtimeStatus = useRuntimeStatus();
  const entityStore = useEntityStore();
  const signedIn = Boolean(entityStore.currentUser);
  const [submitting, setSubmitting] = useState(false);
  const [failure, setFailure] = useState<SubmitFailure | null>(null);
  const [result, setResult] = useState<CloseoutSubmitResult | null>(null);
  const [signInOpen, setSignInOpen] = useState(false);

  const isOpen = runtimeStatus.closeout.blocked || result !== null;
  if (!isOpen) return null;

  async function migrate() {
    setSubmitting(true);
    setFailure(null);
    try {
      const submitted = await submitCloseout();
      trackEvent("closeout.submitted");
      setResult(submitted);
    } catch (error) {
      const code = error instanceof CloseoutSubmitError && error.code ? error.code : "UNKNOWN";
      trackEvent("closeout.failed", { code });
      setFailure({ code, detail: error instanceof Error ? error.message : String(error) });
    } finally {
      setSubmitting(false);
    }
  }

  const skippedIds = result ? [...result.skipped.weixin, ...result.skipped.feishu] : [];

  return (
    <>
      <TkModal
        isOpen
        onClose={() => {}}
        title={result ? t("closeout.resultTitle") : t("closeout.modalTitle")}
        size="md"
        hideCloseButton
        preventBackdropClose
        padding="none"
      >
        {result ? (
          <>
            <TkModalBody className="closeout-gate-body">
              <TkText as="p" size="body">
                {t("closeout.resultCounts", {
                  wechat: result.receipt.wechatAccounts,
                  feishu: result.receipt.feishuAccounts,
                  tasks: result.receipt.scheduledTasks,
                  files: result.receipt.files,
                })}
              </TkText>
              {skippedIds.length > 0 && (
                <TkAlert tone="warning">
                  {t("closeout.skippedAccounts", { ids: skippedIds.join(", ") })}
                </TkAlert>
              )}
              {result.filesOverTotalCap > 0 && (
                <TkAlert tone="warning">
                  {t("closeout.filesOverCap", { count: result.filesOverTotalCap })}
                </TkAlert>
              )}
            </TkModalBody>
            <TkModalFooter
              primary={
                <TkButton variant="primary" onClick={() => setResult(null)}>
                  {t("closeout.done")}
                </TkButton>
              }
            />
          </>
        ) : (
          <>
            <TkModalBody className="closeout-gate-body">
              <TkText as="p" size="body">
                {t("closeout.modalIntro")}
              </TkText>
              <TkText as="p" size="body" tone="secondary">
                {t("closeout.modalWhat")}
              </TkText>
              <TkText as="p" size="body" tone="secondary">
                {t("closeout.modalHandover")}
              </TkText>
              {!signedIn && <TkAlert tone="info">{t("closeout.signInRequired")}</TkAlert>}
              {failure && (
                <TkAlert tone="danger" title={t("closeout.errorTitle")}>
                  <p>
                    {KNOWN_ERROR_CODES.has(failure.code)
                      ? t(`closeout.errors.${failure.code}`)
                      : t("closeout.errors.UNKNOWN")}
                  </p>
                  <TkText as="p" tone="secondary" breakAnywhere>
                    {t("closeout.errorDetail", { detail: failure.detail })}
                  </TkText>
                </TkAlert>
              )}
            </TkModalBody>
            <TkModalFooter
              primary={
                signedIn ? (
                  <TkButton variant="primary" loading={submitting} onClick={() => void migrate()}>
                    {submitting
                      ? t("closeout.migrating")
                      : failure
                        ? t("closeout.retry")
                        : t("closeout.migrate")}
                  </TkButton>
                ) : (
                  <TkButton variant="primary" onClick={() => setSignInOpen(true)}>
                    {t("closeout.signIn")}
                  </TkButton>
                )
              }
            />
          </>
        )}
      </TkModal>
      <AuthModal isOpen={signInOpen} onClose={() => setSignInOpen(false)} />
    </>
  );
});
