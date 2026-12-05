import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import {
  TkBadge,
  TkButton,
  TkChoiceSelect,
  TkCluster,
  TkField,
  TkFormStack,
  TkModalBody,
  TkModalFooter,
  TkPanel,
  TkPanelBody,
  TkSwitch,
  TkText,
  TkTextArea,
} from "../../../components/design-system/index.js";
import { hostSupports } from "../../../host/index.js";
import { useServiceExecutors } from "../hooks/useServiceExecutors.js";
import { AffiliateBusinessDeveloperShopScopeEditor } from "./AffiliateBusinessDeveloperShopScopeEditor.js";
import {
  validDeveloperIntake,
  validDeveloperShopScope,
  validIntakeLimit,
  type DeveloperForm,
} from "../affiliate-developer-form.js";

type Translate = ReturnType<typeof useTranslation>["t"];

export function DeveloperIntakeLimits({
  form,
  setForm,
}: {
  form: DeveloperForm;
  setForm: (form: DeveloperForm) => void;
}) {
  const { t } = useTranslation();
  if (!form.acceptingCreators) return null;
  // A sub-setting of intake, so it is a nested row of the same panel rather than a section of its
  // own. The quota rules sit right under the switch but outside its <label>: TkSwitch's
  // description would fold the whole paragraph into the switch's accessible name.
  return (
    <TkFormStack gap="sm" data-testid="developer-intake-limits">
      <TkSwitch
        label={t("ecommerce.affiliateTeam.intakeLimitsEnabled")}
        checked={form.creatorIntakeLimitsEnabled}
        onChange={(checked) => setForm({ ...form, creatorIntakeLimitsEnabled: checked })}
      />
      <TkText tone="muted" size="supporting" as="p" measure>
        {t("ecommerce.affiliateTeam.creatorIntakeLimitsHint")}
      </TkText>
      {form.creatorIntakeLimitsEnabled &&
        (["weeklyCreatorLimit", "monthlyCreatorLimit"] as const).map((field) => (
          <TkField
            key={field}
            label={t(`ecommerce.affiliateTeam.${field}`)}
            width="xs"
            type="number"
            min={1}
            max={2_147_483_647}
            step={1}
            value={form[field] || ""}
            error={
              !validIntakeLimit(form[field])
                ? t("ecommerce.affiliateTeam.creatorIntakeLimitInvalid")
                : undefined
            }
            onChange={(event) => setForm({ ...form, [field]: Number(event.target.value) })}
          />
        ))}
    </TkFormStack>
  );
}

export function DeveloperCreatorIntake({
  form,
  setForm,
}: {
  form: DeveloperForm;
  setForm: (form: DeveloperForm) => void;
}) {
  const { t } = useTranslation();
  return (
    <TkPanel variant="subtle" padding="none" data-testid="developer-creator-intake">
      <TkPanelBody>
        <TkFormStack>
          <TkSwitch
            label={t("ecommerce.affiliateTeam.acceptingCreators")}
            checked={form.acceptingCreators}
            onChange={(checked) => setForm({ ...form, acceptingCreators: checked })}
          />
          <DeveloperIntakeLimits form={form} setForm={setForm} />
        </TkFormStack>
      </TkPanelBody>
    </TkPanel>
  );
}

/**
 * The fields of a BD's profile, in one order for both places that edit it: the new-BD dialog and
 * the Work settings tab of the BD detail.
 */
export function DeveloperProfileEditor({
  form,
  setForm,
  myDeviceId,
  t,
}: {
  form: DeveloperForm;
  setForm: (form: DeveloperForm) => void;
  myDeviceId: string | null;
  t: Translate;
}) {
  return (
    <TkFormStack>
      <TkField
        label={t("ecommerce.affiliateTeam.internalName")}
        width="md"
        value={form.displayName}
        onChange={(event) => setForm({ ...form, displayName: event.target.value })}
        hint={t("ecommerce.affiliateTeam.internalNameHint")}
      />
      <TkField
        label={t("ecommerce.affiliateTeam.creatorDisplayName")}
        width="md"
        value={form.creatorDisplayName}
        onChange={(event) => setForm({ ...form, creatorDisplayName: event.target.value })}
        placeholder={t("ecommerce.affiliateTeam.creatorDisplayNamePlaceholder")}
        hint={t("ecommerce.affiliateTeam.creatorDisplayNameHint")}
      />
      <TkChoiceSelect
        label={t("ecommerce.affiliateTeam.workMode")}
        width="md"
        value={form.agentAssistanceMode}
        onChange={(value) =>
          setForm({ ...form, agentAssistanceMode: value as GQL.AffiliateAgentAssistanceMode })
        }
        options={[
          {
            value: GQL.AffiliateAgentAssistanceMode.AiAssisted,
            label: t("ecommerce.affiliateTeam.aiAssisted"),
          },
          {
            value: GQL.AffiliateAgentAssistanceMode.HumanOnly,
            label: t("ecommerce.affiliateTeam.humanOnly"),
          },
        ]}
      />
      <DeveloperDeviceBinding form={form} setForm={setForm} myDeviceId={myDeviceId} t={t} />
      <AffiliateBusinessDeveloperShopScopeEditor
        value={form}
        onChange={(scope) => setForm({ ...form, ...scope })}
      />
      <DeveloperCreatorIntake form={form} setForm={setForm} />
      <TkTextArea
        label={t("ecommerce.affiliateTeam.workingStyle")}
        rows={5}
        value={form.businessPrompt}
        onChange={(event) => setForm({ ...form, businessPrompt: event.target.value })}
        placeholder={t("ecommerce.affiliateTeam.workingStylePlaceholder")}
        hint={t("ecommerce.affiliateTeam.workingStylePlaceholder")}
      />
    </TkFormStack>
  );
}

/**
 * The body and footer of the new-BD dialog (a form dialog); the dialog's header is the caller's.
 * Only the body scrolls, so Save stays reachable however tall the form grows.
 */
export function DeveloperEditor({
  form,
  setForm,
  onCancel,
  onSave,
  saving,
  myDeviceId,
  t,
}: {
  form: DeveloperForm;
  setForm: (form: DeveloperForm) => void;
  onCancel: () => void;
  onSave: () => void;
  saving: boolean;
  myDeviceId: string | null;
  t: Translate;
}) {
  return (
    <>
      <TkModalBody scroll>
        <DeveloperProfileEditor form={form} setForm={setForm} myDeviceId={myDeviceId} t={t} />
      </TkModalBody>
      <TkModalFooter
        cancel={
          <TkButton variant="secondary" onClick={onCancel}>
            {t("common.cancel")}
          </TkButton>
        }
        primary={
          <TkButton
            variant="primary"
            onClick={onSave}
            disabled={
              saving ||
              !form.displayName.trim() ||
              !validDeveloperIntake(form) ||
              !validDeveloperShopScope(form)
            }
          >
            {t("common.save")}
          </TkButton>
        }
      />
    </>
  );
}

/**
 * Outreach-device draft control for the BD editor. Reuses the shop-level
 * affiliate device-binding capability: the only bindable device is this
 * desktop (`useMyDeviceId`), in the same id space as
 * `shop.services.affiliateService.deviceId`. Writes the draft only — the save
 * boundary enforces that an active BD has a device.
 */
function DeveloperDeviceBinding({
  form,
  setForm,
  myDeviceId,
  t,
}: {
  form: DeveloperForm;
  setForm: (form: DeveloperForm) => void;
  myDeviceId: string | null;
  t: Translate;
}) {
  const serviceExecutors = useServiceExecutors();
  if (!hostSupports("csBridge")) {
    // A browser has no device: show where the outreach runs instead of a switch.
    if (form.executor === "BACKEND") {
      return (
        <TkCluster>
          <TkText>{t("ecommerce.affiliateTeam.outreachDevice")}</TkText>
          <TkBadge tone="success">{t("ecommerce.affiliateTeam.outreachCloud")}</TkBadge>
        </TkCluster>
      );
    }
    if (serviceExecutors.affiliate) {
      return (
        <TkFormStack gap="sm">
          <TkText>{t("ecommerce.affiliateTeam.outreachDevice")}</TkText>
          <TkText tone="muted" size="supporting">
            {t("ecommerce.affiliateTeam.outreachCloudPending")}
          </TkText>
        </TkFormStack>
      );
    }
  }
  const boundDeviceId = form.deviceId.trim();
  const boundToThisDevice = Boolean(myDeviceId) && boundDeviceId === myDeviceId;
  const statusLabel = boundToThisDevice
    ? t("ecommerce.affiliateTeam.outreachDeviceThis")
    : boundDeviceId !== ""
      ? t("ecommerce.affiliateTeam.outreachDeviceOther")
      : t("ecommerce.affiliateTeam.outreachDeviceNone");
  return (
    <TkFormStack gap="sm">
      <TkSwitch
        label={t("ecommerce.affiliateTeam.outreachDevice")}
        description={t("ecommerce.affiliateTeam.outreachDeviceHint")}
        checked={boundToThisDevice}
        onChange={() => setForm({ ...form, deviceId: boundToThisDevice ? "" : (myDeviceId ?? "") })}
        disabled={!myDeviceId}
      />
      <TkCluster>
        <TkBadge tone={boundToThisDevice ? "success" : "warning"}>{statusLabel}</TkBadge>
      </TkCluster>
    </TkFormStack>
  );
}
