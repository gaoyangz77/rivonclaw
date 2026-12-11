import { useEffect, useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { observer } from "mobx-react-lite";
import QRCode from "qrcode";
import { GQL } from "@rivonclaw/core";
import {
  TkAlert,
  TkButton,
  TkField,
  TkFormRow,
  TkFormStack,
  TkLoadingState,
  TkModal,
  TkModalBody,
  TkModalFooter,
  TkModalHeader,
  TkPanel,
  TkSelect,
  TkText,
} from "../../../components/design-system/index.js";
import { PlanRefusalAlert, isPlanRefusal } from "../../../components/billing/PlanNotices.js";
import { useOptionalToast } from "../../../components/Toast.js";
import { feishuConsoleUrl } from "../backend-channels-format.js";
import {
  useBackendChannelsController,
  useBackendChannelsStore,
} from "../BackendChannelsProvider.js";

type FormError = "appIdRequired" | "appIdFormat" | "secretRequired";
type Mode = "scan" | "manual";

const QR_SIZE = 200;

/** A failure of a request: a plan refusal renders as the plan notice, anything else as its message. */
function Failure({ error, title }: { error: unknown; title: string }) {
  if (isPlanRefusal(error)) return <PlanRefusalAlert error={error} />;
  return (
    <TkAlert tone="danger" title={title}>
      {error instanceof Error ? error.message : String(error)}
    </TkAlert>
  );
}

/**
 * Add a Feishu (or Lark) bot. The dialog opens on a QR code that creates and connects a new bot
 * (the Backend keeps the registration, this dialog shows what it reports); the App ID and secret
 * form for an app that already exists sits behind a toggle.
 */
export const FeishuConnectModal = observer(function FeishuConnectModal({
  onClose,
}: {
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const store = useBackendChannelsStore();
  const controller = useBackendChannelsController();
  const toast = useOptionalToast();
  const [mode, setMode] = useState<Mode>("scan");

  // Primitive drafts of the unsaved manual form. They survive a switch to the scan view and back.
  const [appId, setAppId] = useState("");
  const [appSecret, setAppSecret] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [domain, setDomain] = useState<GQL.FeishuDomain>(GQL.FeishuDomain.Feishu);
  const [formError, setFormError] = useState<FormError | null>(null);
  const [failure, setFailure] = useState<unknown>(null);
  const [submitting, setSubmitting] = useState(false);

  // The scan view.
  const [startFailure, setStartFailure] = useState<unknown>(null);
  const [qrImage, setQrImage] = useState<string | null>(null);
  const [qrError, setQrError] = useState<string | null>(null);

  const registration = store.feishuRegistration;
  const state = registration?.state ?? null;
  const qrcodeUrl = registration?.qrcodeUrl ?? null;
  const confirmed = state === GQL.ChannelLoginState.Confirmed;
  const expired = state === GQL.ChannelLoginState.Expired;
  const failed = state === GQL.ChannelLoginState.Failed;
  const ended = expired || failed;

  function startScan() {
    setStartFailure(null);
    controller.startFeishuRegistration().catch((error: unknown) => setStartFailure(error));
  }

  // The scan view runs a registration from the moment it shows until it is left or the dialog closes.
  useEffect(() => {
    if (mode !== "scan") return;
    startScan();
    return () => controller.cancelFeishuRegistration();
    // Once per entry into the scan view.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  // The page Feishu shows for the registration is the content of the QR code; it changes when Feishu refreshes it.
  useEffect(() => {
    if (!qrcodeUrl) {
      setQrImage(null);
      return;
    }
    let current = true;
    QRCode.toDataURL(qrcodeUrl, { margin: 1, width: QR_SIZE }).then(
      (image) => {
        if (!current) return;
        setQrImage(image);
        setQrError(null);
      },
      (error: unknown) => {
        if (current) setQrError(error instanceof Error ? error.message : String(error));
      },
    );
    return () => {
      current = false;
    };
  }, [qrcodeUrl]);

  // The account list is refreshed by the controller; the dialog only says it worked and goes away.
  useEffect(() => {
    if (!confirmed) return;
    toast?.showToast(t("backendChannels.feishu.connected"), "success");
    onClose();
    // Once, when the registration is confirmed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [confirmed]);

  function validate(): FormError | null {
    if (!appId.trim()) return "appIdRequired";
    if (!appId.trim().startsWith("cli_")) return "appIdFormat";
    if (!appSecret.trim()) return "secretRequired";
    return null;
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (mode !== "manual") return;
    const invalid = validate();
    setFormError(invalid);
    setFailure(null);
    if (invalid) return;
    setSubmitting(true);
    try {
      await controller.connectFeishu({
        appId: appId.trim(),
        appSecret: appSecret.trim(),
        displayName: displayName.trim() || null,
        domain,
      });
      onClose();
    } catch (error) {
      // The form is the boundary for the Backend's refusal (bad secret, app id taken): show it here.
      setFailure(error);
      setSubmitting(false);
    }
  }

  const showQr = registration !== null && !ended && !confirmed;

  return (
    <TkModal
      isOpen
      onClose={onClose}
      title={t("backendChannels.feishu.title")}
      hideHeader
      size="md"
      padding="none"
    >
      <TkModalHeader title={t("backendChannels.feishu.title")} />
      <form className="tk-v1-modal-form-shell" onSubmit={submit} noValidate>
        <TkModalBody scroll>
          {mode === "scan" ? (
            <TkFormStack>
              {startFailure ? (
                isPlanRefusal(startFailure) ? (
                  <PlanRefusalAlert error={startFailure} />
                ) : (
                  <TkAlert
                    tone="danger"
                    title={t("backendChannels.feishu.startFailed")}
                    actions={
                      <TkButton size="sm" variant="secondary" onClick={startScan}>
                        {t("backendChannels.feishu.again")}
                      </TkButton>
                    }
                  >
                    {startFailure instanceof Error ? startFailure.message : String(startFailure)}
                  </TkAlert>
                )
              ) : null}
              {!registration && !startFailure && (
                <TkLoadingState size="inline" label={t("backendChannels.feishu.starting")} />
              )}
              {showQr && (
                <>
                  <div className="backend-channels-scan">
                    <TkPanel variant="framed" padding="sm" className="backend-channels-scan-qr">
                      {qrImage ? (
                        <img
                          src={qrImage}
                          width={QR_SIZE}
                          height={QR_SIZE}
                          alt={t("backendChannels.feishu.qrAlt")}
                        />
                      ) : null}
                    </TkPanel>
                    <div className="backend-channels-scan-side">
                      <TkText as="p" strong>
                        {t("backendChannels.feishu.scanTitle")}
                      </TkText>
                      <ol className="backend-channels-steps">
                        <li>{t("backendChannels.feishu.scanStep1")}</li>
                        <li>{t("backendChannels.feishu.scanStep2")}</li>
                        <li>{t("backendChannels.feishu.scanStep3")}</li>
                      </ol>
                      {qrcodeUrl && (
                        <a href={qrcodeUrl} target="_blank" rel="noopener noreferrer">
                          {t("backendChannels.feishu.openOnComputer")}
                        </a>
                      )}
                    </div>
                  </div>
                  {qrError && (
                    <TkAlert tone="danger" title={t("backendChannels.wechat.qrFailed")}>
                      {qrError}
                    </TkAlert>
                  )}
                  <TkText as="p" tone="muted">
                    {t("backendChannels.feishu.waiting")}
                  </TkText>
                </>
              )}
              {ended && (
                <TkAlert
                  tone={expired ? "warning" : "danger"}
                  title={expired ? t("backendChannels.feishu.expired") : t("backendChannels.feishu.failed")}
                  actions={
                    <TkButton size="sm" variant="secondary" onClick={startScan}>
                      {t("backendChannels.feishu.again")}
                    </TkButton>
                  }
                >
                  {failed ? t("backendChannels.feishu.failedHint") : null}
                </TkAlert>
              )}
              <TkText as="p" tone="secondary">
                {t("backendChannels.feishu.createdNote")}
              </TkText>
              <div>
                <TkButton size="sm" variant="ghost" onClick={() => setMode("manual")}>
                  {t("backendChannels.feishu.useExisting")}
                </TkButton>
              </div>
            </TkFormStack>
          ) : (
            <TkFormStack>
              <div>
                <TkButton size="sm" variant="ghost" onClick={() => setMode("scan")} disabled={submitting}>
                  {t("backendChannels.feishu.backToScan")}
                </TkButton>
              </div>
              <TkText as="p" tone="secondary">
                {t("backendChannels.feishu.manualIntro")}
                <br />
                <a href={feishuConsoleUrl(domain)} target="_blank" rel="noopener noreferrer">
                  {t("backendChannels.feishu.openConsole")}
                </a>
              </TkText>
              <TkField
                width="lg"
                label={t("backendChannels.feishu.appId")}
                hint={t("backendChannels.feishu.appIdHint")}
                error={
                  formError === "appIdRequired" || formError === "appIdFormat"
                    ? t(`backendChannels.feishu.error.${formError}`)
                    : undefined
                }
                value={appId}
                onChange={(event) => setAppId(event.target.value)}
                autoComplete="off"
                spellCheck={false}
              />
              <TkField
                width="lg"
                label={t("backendChannels.feishu.appSecret")}
                type="password"
                error={
                  formError === "secretRequired"
                    ? t("backendChannels.feishu.error.secretRequired")
                    : undefined
                }
                value={appSecret}
                onChange={(event) => setAppSecret(event.target.value)}
                autoComplete="off"
              />
              <TkFormRow>
                <TkField
                  width="md"
                  label={t("backendChannels.feishu.displayName")}
                  value={displayName}
                  onChange={(event) => setDisplayName(event.target.value)}
                />
                <TkSelect
                  width="sm"
                  label={t("backendChannels.feishu.domain")}
                  value={domain}
                  onChange={(event) => setDomain(event.target.value as GQL.FeishuDomain)}
                >
                  <option value={GQL.FeishuDomain.Feishu}>
                    {t("backendChannels.feishu.domainFeishu")}
                  </option>
                  <option value={GQL.FeishuDomain.Lark}>
                    {t("backendChannels.feishu.domainLark")}
                  </option>
                </TkSelect>
              </TkFormRow>
              <TkPanel variant="subtle" padding="md">
                <TkText as="p" strong>
                  {t("backendChannels.feishu.prereqTitle")}
                </TkText>
                <ol className="backend-channels-steps">
                  <li>{t("backendChannels.feishu.prereqPermission")}</li>
                  <li>{t("backendChannels.feishu.prereqEvent")}</li>
                  <li>{t("backendChannels.feishu.prereqCallback")}</li>
                </ol>
              </TkPanel>
              {failure ? <Failure error={failure} title={t("backendChannels.feishu.error.failed")} /> : null}
            </TkFormStack>
          )}
        </TkModalBody>
        <TkModalFooter
          start={
            <TkText tone="muted" size="supporting">
              {t("backendChannels.feishu.desktopNote")}
            </TkText>
          }
          cancel={
            <TkButton variant="secondary" onClick={onClose} disabled={submitting}>
              {t("backendChannels.feishu.cancel")}
            </TkButton>
          }
          primary={
            mode === "manual" ? (
              <TkButton variant="primary" type="submit" loading={submitting}>
                {submitting
                  ? t("backendChannels.feishu.submitting")
                  : t("backendChannels.feishu.submit")}
              </TkButton>
            ) : undefined
          }
        />
      </form>
    </TkModal>
  );
});
