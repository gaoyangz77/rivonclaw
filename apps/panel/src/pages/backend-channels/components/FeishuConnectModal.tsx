import { useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import {
  TkAlert,
  TkButton,
  TkField,
  TkFormStack,
  TkModal,
  TkModalBody,
  TkModalFooter,
  TkModalHeader,
  TkSelect,
} from "../../../components/design-system/index.js";
import { PlanRefusalAlert, isPlanRefusal } from "../../../components/billing/PlanNotices.js";
import { useBackendChannelsController } from "../BackendChannelsProvider.js";
import { ConnectNotice } from "./ConnectNotice.js";

type FormError = "appIdRequired" | "appIdFormat" | "secretRequired";

/** Connect a Feishu (or Lark) app with its App ID and secret. The Backend checks the secret with Feishu. */
export function FeishuConnectModal({ onClose }: { onClose: () => void }) {
  const { t } = useTranslation();
  const controller = useBackendChannelsController();
  // Primitive drafts of the unsaved form.
  const [appId, setAppId] = useState("");
  const [appSecret, setAppSecret] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [domain, setDomain] = useState<GQL.FeishuDomain>(GQL.FeishuDomain.Feishu);
  const [formError, setFormError] = useState<FormError | null>(null);
  // The failed request: a plan refusal renders as the plan notice, anything else as its message.
  const [failure, setFailure] = useState<unknown>(null);
  const [submitting, setSubmitting] = useState(false);

  function validate(): FormError | null {
    if (!appId.trim()) return "appIdRequired";
    if (!appId.trim().startsWith("cli_")) return "appIdFormat";
    if (!appSecret.trim()) return "secretRequired";
    return null;
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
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
          <TkFormStack>
            <ConnectNotice />
            <div className="backend-channels-setup">
              <strong>{t("backendChannels.feishu.setupTitle")}</strong>
              <ul>
                <li>{t("backendChannels.feishu.setupEvent")}</li>
                <li>{t("backendChannels.feishu.setupCallback")}</li>
                <li>{t("backendChannels.feishu.setupPermission")}</li>
              </ul>
            </div>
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
            <TkField
              width="md"
              label={t("backendChannels.feishu.displayName")}
              value={displayName}
              onChange={(event) => setDisplayName(event.target.value)}
            />
            <TkSelect
              width="md"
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
            {isPlanRefusal(failure) ? (
              <PlanRefusalAlert error={failure} />
            ) : failure ? (
              <TkAlert tone="danger" title={t("backendChannels.feishu.error.failed")}>
                {failure instanceof Error ? failure.message : String(failure)}
              </TkAlert>
            ) : null}
          </TkFormStack>
        </TkModalBody>
        <TkModalFooter
          cancel={
            <TkButton variant="secondary" onClick={onClose} disabled={submitting}>
              {t("backendChannels.feishu.cancel")}
            </TkButton>
          }
          primary={
            <TkButton variant="primary" type="submit" loading={submitting}>
              {submitting
                ? t("backendChannels.feishu.submitting")
                : t("backendChannels.feishu.submit")}
            </TkButton>
          }
        />
      </form>
    </TkModal>
  );
}
