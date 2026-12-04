import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import { InfoIcon } from "../../../components/icons.js";
import { Select } from "../../../components/inputs/Select.js";
import { TkField, TkSwitch, TkSwitchControl } from "../../../components/design-system/index.js";
import { hostSupports } from "../../../host/index.js";
import { useServiceExecutors } from "../hooks/useServiceExecutors.js";
import { AffiliateBusinessDeveloperShopScopeEditor } from "./AffiliateBusinessDeveloperShopScopeEditor.js";
import {
  validDeveloperIntake,
  validDeveloperShopScope,
  validIntakeLimit,
  type DeveloperForm,
} from "../affiliate-developer-form.js";

export function DeveloperIntakeLimits({
  form,
  setForm,
}: {
  form: DeveloperForm;
  setForm: (form: DeveloperForm) => void;
}) {
  const { t } = useTranslation();
  if (!form.acceptingCreators) return null;
  // A sub-setting of intake, so it is a nested row of the same card rather than
  // a section of its own. The quota rules sit right under the switch but outside
  // its <label>: TkSwitch's description would fold the whole paragraph into the
  // switch's accessible name.
  return (
    <div className="affiliate-bd-intake-limits">
      <div className="affiliate-bd-intake-limits-head">
        <TkSwitch
          className="affiliate-bd-intake-toggle"
          label={t("ecommerce.affiliateTeam.intakeLimitsEnabled")}
          checked={form.creatorIntakeLimitsEnabled}
          onChange={(checked) => setForm({ ...form, creatorIntakeLimitsEnabled: checked })}
        />
        <p className="affiliate-bd-intake-hint">
          {t("ecommerce.affiliateTeam.creatorIntakeLimitsHint")}
        </p>
      </div>
      {form.creatorIntakeLimitsEnabled && (
        <div className="affiliate-bd-intake-fields">
          {(["weeklyCreatorLimit", "monthlyCreatorLimit"] as const).map((field) => (
            <TkField
              key={field}
              label={t(`ecommerce.affiliateTeam.${field}`)}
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
        </div>
      )}
    </div>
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
    <div className="affiliate-bd-creator-intake">
      <TkSwitch
        className="affiliate-bd-intake-toggle"
        label={t("ecommerce.affiliateTeam.acceptingCreators")}
        checked={form.acceptingCreators}
        onChange={(checked) => setForm({ ...form, acceptingCreators: checked })}
      />
      <DeveloperIntakeLimits form={form} setForm={setForm} />
    </div>
  );
}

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
  t: ReturnType<typeof useTranslation>["t"];
}) {
  return (
    <div className="affiliate-developer-editor">
      {/*
       * Only the body scrolls; the modal's title bar above and the decision row
       * below stay put, so Save is reachable however tall the form grows.
       */}
      <div className="affiliate-developer-editor-body">
        <div className="affiliate-developer-editor-column">
          <label>
            <span>{t("ecommerce.affiliateTeam.internalName")}</span>
            <input
              className="input"
              value={form.displayName}
              onChange={(event) => setForm({ ...form, displayName: event.target.value })}
            />
            <small className="form-hint">{t("ecommerce.affiliateTeam.internalNameHint")}</small>
          </label>
          <label>
            <span>{t("ecommerce.affiliateTeam.creatorDisplayName")}</span>
            <input
              className="input"
              value={form.creatorDisplayName}
              onChange={(event) => setForm({ ...form, creatorDisplayName: event.target.value })}
              placeholder={t("ecommerce.affiliateTeam.creatorDisplayNamePlaceholder")}
            />
            <small className="form-hint">
              {t("ecommerce.affiliateTeam.creatorDisplayNameHint")}
            </small>
          </label>
          <label>
            <span>{t("ecommerce.affiliateTeam.workMode")}</span>
            <Select
              value={form.agentAssistanceMode}
              onChange={(value) =>
                setForm({
                  ...form,
                  agentAssistanceMode: value as GQL.AffiliateAgentAssistanceMode,
                })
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
          </label>
          <DeveloperDeviceBinding form={form} setForm={setForm} myDeviceId={myDeviceId} t={t} />
        </div>
        <div className="affiliate-developer-editor-column">
          <AffiliateBusinessDeveloperShopScopeEditor
            value={form}
            onChange={(scope) => setForm({ ...form, ...scope })}
          />
          <DeveloperCreatorIntake form={form} setForm={setForm} />
        </div>
        <label className="affiliate-developer-editor-guidance">
          <span>{t("ecommerce.affiliateTeam.workingStyle")}</span>
          <textarea
            className="input"
            rows={4}
            value={form.businessPrompt}
            onChange={(event) => setForm({ ...form, businessPrompt: event.target.value })}
            placeholder={t("ecommerce.affiliateTeam.workingStylePlaceholder")}
          />
          <small className="affiliate-bd-prompt-hint">
            <InfoIcon />
            {t("ecommerce.affiliateTeam.workingStylePlaceholder")}
          </small>
        </label>
      </div>
      <div className="affiliate-developer-editor-actions">
        <button className="btn btn-secondary" type="button" onClick={onCancel}>
          {t("common.cancel")}
        </button>
        <button
          className="btn btn-primary"
          type="button"
          onClick={onSave}
          disabled={
            saving ||
            !form.displayName.trim() ||
            !validDeveloperIntake(form) ||
            !validDeveloperShopScope(form)
          }
        >
          {t("common.save")}
        </button>
      </div>
    </div>
  );
}

export function DeveloperProfileEditor({
  form,
  setForm,
  myDeviceId,
  t,
}: {
  form: DeveloperForm;
  setForm: (form: DeveloperForm) => void;
  myDeviceId: string | null;
  t: ReturnType<typeof useTranslation>["t"];
}) {
  return (
    <div className="affiliate-bd-inline-editor">
      <label className="affiliate-bd-inline-name">
        <span>{t("ecommerce.affiliateTeam.internalName")}</span>
        <input
          className="input"
          value={form.displayName}
          onChange={(event) => setForm({ ...form, displayName: event.target.value })}
        />
        <small className="form-hint">{t("ecommerce.affiliateTeam.internalNameHint")}</small>
      </label>
      <label>
        <span>{t("ecommerce.affiliateTeam.creatorDisplayName")}</span>
        <input
          className="input"
          value={form.creatorDisplayName}
          onChange={(event) => setForm({ ...form, creatorDisplayName: event.target.value })}
          placeholder={t("ecommerce.affiliateTeam.creatorDisplayNamePlaceholder")}
        />
        <small className="form-hint">{t("ecommerce.affiliateTeam.creatorDisplayNameHint")}</small>
      </label>
      <label>
        <span>{t("ecommerce.affiliateTeam.workMode")}</span>
        <Select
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
      </label>
      <DeveloperDeviceBinding form={form} setForm={setForm} myDeviceId={myDeviceId} t={t} />
      <DeveloperCreatorIntake form={form} setForm={setForm} />
      <AffiliateBusinessDeveloperShopScopeEditor
        value={form}
        onChange={(scope) => setForm({ ...form, ...scope })}
      />
      <label className="affiliate-bd-inline-prompt">
        <span>{t("ecommerce.affiliateTeam.workingStyle")}</span>
        <textarea
          className="input"
          rows={5}
          value={form.businessPrompt}
          onChange={(event) => setForm({ ...form, businessPrompt: event.target.value })}
          placeholder={t("ecommerce.affiliateTeam.workingStylePlaceholder")}
        />
        <small className="affiliate-bd-prompt-hint">
          <InfoIcon />
          {t("ecommerce.affiliateTeam.workingStylePlaceholder")}
        </small>
      </label>
    </div>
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
  t: ReturnType<typeof useTranslation>["t"];
}) {
  const serviceExecutors = useServiceExecutors();
  if (!hostSupports("csBridge")) {
    // A browser has no device: show where the outreach runs instead of a switch.
    if (form.executor === "BACKEND") {
      return (
        <div className="affiliate-bd-device-field">
          <span>{t("ecommerce.affiliateTeam.outreachDevice")}</span>
          <span className="badge badge-success">{t("ecommerce.affiliateTeam.outreachCloud")}</span>
        </div>
      );
    }
    if (serviceExecutors.affiliate) {
      return (
        <div className="affiliate-bd-device-field">
          <span>{t("ecommerce.affiliateTeam.outreachDevice")}</span>
          <small className="form-hint">{t("ecommerce.affiliateTeam.outreachCloudPending")}</small>
        </div>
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
    <div className="affiliate-bd-device-field">
      <span>{t("ecommerce.affiliateTeam.outreachDevice")}</span>
      <div className="affiliate-bd-device-control">
        <TkSwitchControl
          label={t("ecommerce.affiliateTeam.outreachDevice")}
          checked={boundToThisDevice}
          onChange={() =>
            setForm({ ...form, deviceId: boundToThisDevice ? "" : (myDeviceId ?? "") })
          }
          disabled={!myDeviceId}
        />
        <span className={`badge ${boundToThisDevice ? "badge-success" : "badge-warning"}`}>
          {statusLabel}
        </span>
      </div>
      <small className="form-hint">{t("ecommerce.affiliateTeam.outreachDeviceHint")}</small>
    </div>
  );
}
