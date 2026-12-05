import { useEffect, useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { observer } from "mobx-react-lite";
import QRCode from "qrcode";
import { GQL } from "@rivonclaw/core";
import {
  TkAlert,
  TkButton,
  TkCluster,
  TkField,
  TkFormStack,
  TkLoadingState,
  TkModal,
  TkModalBody,
  TkModalFooter,
  TkModalHeader,
  TkText,
} from "../../../components/design-system/index.js";
import {
  useBackendChannelsController,
  useBackendChannelsStore,
} from "../BackendChannelsProvider.js";
import { ConnectNotice } from "./ConnectNotice.js";

/** The WeChat QR login: the Backend keeps the login, this dialog shows what it reports. */
export const WechatConnectModal = observer(function WechatConnectModal({
  onClose,
}: {
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const store = useBackendChannelsStore();
  const controller = useBackendChannelsController();
  const [startError, setStartError] = useState<string | null>(null);
  const [verifyCode, setVerifyCode] = useState("");
  const [qrImage, setQrImage] = useState<string | null>(null);
  const [qrError, setQrError] = useState<string | null>(null);

  const login = store.login;
  const state = login?.state ?? null;
  const qrcodeUrl = login?.qrcodeUrl ?? null;
  const message = login?.message ?? null;
  const verifying = login?.verifying ?? false;

  function start() {
    setStartError(null);
    setVerifyCode("");
    controller
      .startWechatLogin()
      .catch((error: unknown) =>
        setStartError(error instanceof Error ? error.message : String(error)),
      );
  }

  useEffect(() => {
    start();
    return () => controller.cancelWechatLogin();
    // Once per opening of the dialog.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The page WeChat shows for the login is the content of the QR code; it changes when WeChat refreshes it.
  useEffect(() => {
    if (!qrcodeUrl) {
      setQrImage(null);
      return;
    }
    let current = true;
    QRCode.toDataURL(qrcodeUrl, { margin: 1, width: 240 }).then(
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

  function submitCode(event: FormEvent) {
    event.preventDefault();
    if (!verifyCode.trim()) return;
    void controller.submitVerifyCode(verifyCode.trim());
    setVerifyCode("");
  }

  const ended = state === GQL.ChannelLoginState.Expired || state === GQL.ChannelLoginState.Failed;
  const confirmed = state === GQL.ChannelLoginState.Confirmed;
  const needsCode = state === GQL.ChannelLoginState.NeedsVerifyCode;
  const showQr = login !== null && !ended && !confirmed;

  return (
    <TkModal
      isOpen
      onClose={onClose}
      title={t("backendChannels.wechat.title")}
      hideHeader
      size="sm"
      padding="none"
    >
      <TkModalHeader title={t("backendChannels.wechat.title")} />
      <TkModalBody scroll>
        <TkFormStack>
          <ConnectNotice />
          {startError && (
            <TkAlert
              tone="danger"
              title={t("backendChannels.wechat.startFailed")}
              actions={
                <TkButton size="sm" variant="secondary" onClick={start}>
                  {t("backendChannels.wechat.again")}
                </TkButton>
              }
            >
              {startError}
            </TkAlert>
          )}
          {!login && !startError && (
            <TkLoadingState size="inline" label={t("backendChannels.wechat.starting")} />
          )}
          {showQr && (
            <div className="backend-channels-qr">
              {qrImage ? (
                <img
                  src={qrImage}
                  width={240}
                  height={240}
                  alt={t("backendChannels.wechat.qrAlt")}
                />
              ) : null}
              {qrError && (
                <TkAlert tone="danger" title={t("backendChannels.wechat.qrFailed")}>
                  {qrError}
                </TkAlert>
              )}
              <p>{t("backendChannels.wechat.scan")}</p>
            </div>
          )}
          {state === GQL.ChannelLoginState.Scanned && (
            <TkAlert tone="info">{t("backendChannels.wechat.scanned")}</TkAlert>
          )}
          {needsCode && (
            <form onSubmit={submitCode} noValidate>
              <TkFormStack>
                <TkAlert tone="info" title={t("backendChannels.wechat.verifyTitle")}>
                  {message}
                </TkAlert>
                <TkField
                  width="sm"
                  label={t("backendChannels.wechat.verifyLabel")}
                  value={verifyCode}
                  onChange={(event) => setVerifyCode(event.target.value)}
                  inputMode="numeric"
                  autoComplete="off"
                />
                <TkCluster justify="end">
                  <TkButton
                    variant="primary"
                    type="submit"
                    loading={verifying}
                    disabled={!verifyCode.trim()}
                  >
                    {verifying
                      ? t("backendChannels.wechat.verifying")
                      : t("backendChannels.wechat.verifySubmit")}
                  </TkButton>
                </TkCluster>
              </TkFormStack>
            </form>
          )}
          {confirmed && <TkAlert tone="success">{t("backendChannels.wechat.confirmed")}</TkAlert>}
          {ended && (
            <TkAlert
              tone={state === GQL.ChannelLoginState.Expired ? "warning" : "danger"}
              actions={
                <TkButton size="sm" variant="secondary" onClick={start}>
                  {t("backendChannels.wechat.again")}
                </TkButton>
              }
            >
              {state === GQL.ChannelLoginState.Expired
                ? t("backendChannels.wechat.expired")
                : message || t("backendChannels.wechat.failed")}
            </TkAlert>
          )}
          <TkText as="p" tone="secondary">
            {t("backendChannels.wechat.severalHint")}
          </TkText>
        </TkFormStack>
      </TkModalBody>
      <TkModalFooter
        cancel={
          <TkButton variant="secondary" onClick={onClose}>
            {confirmed ? t("backendChannels.wechat.close") : t("backendChannels.wechat.cancel")}
          </TkButton>
        }
      />
    </TkModal>
  );
});
