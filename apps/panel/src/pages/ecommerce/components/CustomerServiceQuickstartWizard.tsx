import { useEffect, useMemo, useState } from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { hostSupports } from "../../../host/index.js";
import {
  completeOnboardingMilestone,
  openOnboardingAssistant,
  setCsConfiguredSummary,
  setDemoModeActive,
  setFirstRunModalDismissed,
} from "../../../lib/onboarding-state.js";
import { GuidedFocus } from "../../../components/onboarding/GuidedCoach.js";
import { useEntityStore } from "../../../store/EntityStoreProvider.js";
import { useDeviceBinding } from "../hooks/useDeviceBinding.js";
import { useEscalation } from "../hooks/useEscalation.js";
import { Select } from "../../../components/inputs/Select.js";
import {
  CsRuleTemplateBuilder,
  synthesizeBusinessPrompt,
  type CategoryKey,
  type CsRuleTemplateMeta,
  type RefundCapKey,
} from "../../../components/ecommerce/CsRuleTemplateBuilder.js";
import {
  TkAlert,
  TkBadge,
  TkButton,
  TkModal,
  TkModalHeader,
  TkPanel,
} from "../../../components/design-system/index.js";
import "./CustomerServiceQuickstartWizard.css";

export { synthesizeBusinessPrompt, type CategoryKey, type RefundCapKey };

export type WizardStep = 1 | 2 | 3 | 4;

const BUSINESS_PROMPT_MAX_LENGTH = 10_000;

export interface QuickstartShopHandle {
  id: string;
  shopName?: string | null;
  alias?: string | null;
  region?: string | null;
  services?: {
    customerService?: {
      enabled?: boolean | null;
      csDeviceId?: string | null;
      runProfileId?: string | null;
      businessPrompt?: string | null;
      escalationChannelId?: string | null;
      escalationRecipientId?: string | null;
    } | null;
  } | null;
  handlesCustomerServiceOnDevice?: (deviceId: string | null | undefined) => boolean;
  bindCustomerServiceToDevice?: (deviceId: string) => Promise<unknown>;
  unbindCustomerServiceFromDevice?: () => Promise<unknown>;
  setCustomerServiceEnabled: (enabled: boolean, currentDeviceId?: string | null) => Promise<unknown>;
  enableCustomerServiceOnBackend?: () => Promise<unknown>;
  update: (input: {
    services?: {
      customerService?: {
        enabled?: boolean;
        runProfileId?: string;
        businessPrompt?: string | null;
        escalationChannelId?: string;
        escalationRecipientId?: string;
      };
    };
  }) => Promise<unknown>;
}

export interface CustomerServiceQuickstartWizardProps {
  isOpen: boolean;
  onClose: () => void;
  shop: QuickstartShopHandle | null;
  isDemo: boolean;
  myDeviceId?: string | null;
  onOpenChannels?: () => void;
  onOpenSettings?: () => void;
  onCompleted?: () => void;
  onNotify?: (message: string, tone?: "success" | "error") => void;
}

function safeHostSupports(capability: "channels" | "backendChannels" | "csBridge"): boolean {
  try {
    return hostSupports(capability);
  } catch {
    return false;
  }
}

function getShopLabel(shop: QuickstartShopHandle | null): string {
  if (!shop) return "";
  return shop.alias?.trim() || shop.shopName?.trim() || shop.id;
}

function isShopBoundToDevice(
  shop: QuickstartShopHandle | null,
  deviceId: string | null | undefined,
): boolean {
  if (!shop || !deviceId) return false;
  if (typeof shop.handlesCustomerServiceOnDevice === "function") {
    return shop.handlesCustomerServiceOnDevice(deviceId);
  }
  return Boolean(
    shop.services?.customerService?.csDeviceId &&
      shop.services.customerService.csDeviceId === deviceId,
  );
}

interface WizardEscalationStepProps {
  shopId: string | null;
  canOpenChannels: boolean;
  onOpenChannels?: () => void;
  onRefresh: () => void;
  onUpgradePromptChange: (value: boolean) => void;
}

const WizardEscalationStep = observer(function WizardEscalationStep({
  shopId,
  canOpenChannels,
  onOpenChannels,
  onRefresh,
  onUpgradePromptChange,
}: WizardEscalationStepProps) {
  const { t } = useTranslation();
  const escalation = useEscalation(shopId, onUpgradePromptChange);

  const hasAvailableChannels =
    escalation.escalationChannelSelectOptions.length > 1 ||
    Boolean(escalation.draftEscalationChannel);
  const isConfigured = Boolean(
    escalation.draftEscalationChannel && escalation.draftEscalationRecipient,
  );

  return (
    <div className="cs-nux-section" data-testid="cs-wizard-step-3">
      <TkPanel variant="subtle" padding="md">
        <div className="cs-nux-section">
          <div className="cs-nux-panel-head">
            <h3 className="cs-nux-panel-title">{t("onboardingCs.escalationFlowTitle")}</h3>
            {escalation.savingEscalation ? (
              <TkBadge tone="info" dot>
                {t("onboardingCs.escalationSavingBadge")}
              </TkBadge>
            ) : isConfigured ? (
              <TkBadge tone="success" dot>
                {t("onboardingCs.escalationSavedBadge")}
              </TkBadge>
            ) : null}
          </div>

          <ul className="cs-nux-flow-list">
            <li className="cs-nux-flow-item">{t("onboardingCs.escalationFlowStep1")}</li>
            <li className="cs-nux-flow-item">{t("onboardingCs.escalationFlowStep2")}</li>
            <li className="cs-nux-flow-item">{t("onboardingCs.escalationFlowStep3")}</li>
          </ul>

          {hasAvailableChannels ? (
            <div className="cs-nux-section">
              <div className="cs-nux-escalation-grid">
                <div className="cs-nux-field">
                  <label className="cs-nux-field-label">
                    {t("onboardingCs.escalationChannelLabel")}
                  </label>
                  <Select
                    value={escalation.draftEscalationChannel}
                    onChange={(value) => void escalation.handleDraftEscalationChannelChange(value)}
                    options={escalation.escalationChannelSelectOptions}
                    disabled={escalation.savingEscalation}
                    className="input-full"
                  />
                </div>
                <div className="cs-nux-field">
                  <label className="cs-nux-field-label">
                    {t("onboardingCs.escalationRecipientLabel")}
                  </label>
                  <Select
                    value={escalation.draftEscalationRecipient}
                    onChange={(value) => void escalation.handleEscalationRecipientChange(value)}
                    options={escalation.escalationRecipientOptions}
                    disabled={
                      escalation.savingEscalation || !escalation.draftEscalationChannel
                    }
                    className="input-full"
                  />
                </div>
              </div>
              <p className="cs-nux-hint">{t("onboardingCs.escalationHint")}</p>
            </div>
          ) : (
            <div className="cs-nux-empty-channels">
              <div className="cs-nux-panel-head">
                <strong>{t("onboardingCs.noConnectedChannels")}</strong>
                <TkButton variant="ghost" size="sm" onClick={onRefresh}>
                  {t("onboardingCs.refreshChannelsBtn")}
                </TkButton>
              </div>
              <p className="cs-nux-hint">{t("onboardingCs.noConnectedChannelsHint")}</p>
              {canOpenChannels && onOpenChannels ? (
                <div className="cs-nux-inline-actions">
                  <TkButton variant="secondary" size="sm" onClick={onOpenChannels}>
                    {t("onboardingCs.openChannelsBtn")}
                  </TkButton>
                </div>
              ) : (
                <p className="cs-nux-hint">{t("onboardingCs.channelsUnavailableHint")}</p>
              )}
            </div>
          )}
        </div>
      </TkPanel>
    </div>
  );
});

export const CustomerServiceQuickstartWizard = observer(function CustomerServiceQuickstartWizard({
  isOpen,
  onClose,
  shop,
  isDemo,
  myDeviceId: propMyDeviceId = null,
  onOpenChannels,
  onOpenSettings,
  onCompleted,
  onNotify,
}: CustomerServiceQuickstartWizardProps) {
  const { t } = useTranslation();
  const entityStore = useEntityStore();
  const deviceBinding = useDeviceBinding();

  const [step, setStep] = useState<WizardStep>(1);
  const [selectedShopId, setSelectedShopId] = useState<string | null>(shop?.id ?? null);
  const [savingRunProfile, setSavingRunProfile] = useState(false);
  const [localBindBusy, setLocalBindBusy] = useState(false);
  const [localBindConflict, setLocalBindConflict] = useState(false);
  const [upgradePrompt, setUpgradePrompt] = useState(false);

  const [ruleMeta, setRuleMeta] = useState<CsRuleTemplateMeta>({
    category: "general",
    refundCap: "zero",
    askPhotosFirst: true,
    freezeOnThreat: true,
  });
  const [businessPrompt, setBusinessPrompt] = useState("");
  const [savingPrompt, setSavingPrompt] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const [escalationRefreshKey, setEscalationRefreshKey] = useState(0);
  const [escalationSkipped, setEscalationSkipped] = useState(false);

  const [activatingCs, setActivatingCs] = useState(false);
  const [activateError, setActivateError] = useState<string | null>(null);

  const storeShops = entityStore.shops as unknown as QuickstartShopHandle[];
  const availableShops = useMemo<QuickstartShopHandle[]>(() => {
    if (storeShops.length > 0) return storeShops;
    return shop ? [shop] : [];
  }, [storeShops, shop]);

  // Keep selectedShopId synced when wizard opens or shop prop changes.
  useEffect(() => {
    if (!isOpen) return;
    setStep(1);
    setSaveError(null);
    setActivateError(null);
    setUpgradePrompt(false);
    setLocalBindConflict(false);
    setEscalationSkipped(false);
    if (shop?.id) {
      setSelectedShopId(shop.id);
    } else if (availableShops[0]?.id) {
      setSelectedShopId(availableShops[0].id);
    } else {
      setSelectedShopId(null);
    }
  }, [isOpen, shop?.id, availableShops.length]);

  const activeShop = useMemo<QuickstartShopHandle | null>(() => {
    if (isDemo) return null;
    if (selectedShopId) {
      const fromStore = availableShops.find((s) => s.id === selectedShopId);
      if (fromStore) return fromStore;
    }
    return shop ?? availableShops[0] ?? null;
  }, [isDemo, selectedShopId, availableShops, shop]);

  // Sync businessPrompt when opening or switching active shop: preserve existing saved prompt.
  useEffect(() => {
    if (!isOpen) return;
    const existing = activeShop?.services?.customerService?.businessPrompt?.trim();
    if (existing) {
      setBusinessPrompt(activeShop?.services?.customerService?.businessPrompt ?? existing);
    } else {
      setBusinessPrompt(
        synthesizeBusinessPrompt({
          categoryLabel: t(`onboardingCs.categories.${ruleMeta.category}`),
          refundCap: ruleMeta.refundCap,
          askPhotosFirst: ruleMeta.askPhotosFirst,
          freezeOnThreat: ruleMeta.freezeOnThreat,
        }),
      );
    }
    setSaveError(null);
  }, [isOpen, activeShop?.id]);

  const supportsDesktopBridge = safeHostSupports("csBridge");
  const canOpenChannels = safeHostSupports("channels") || safeHostSupports("backendChannels");
  const effectiveDeviceId = deviceBinding.myDeviceId ?? propMyDeviceId ?? null;
  const shopDisplayName = getShopLabel(activeShop);

  const csConfig = activeShop?.services?.customerService;
  const csDeviceId = csConfig?.csDeviceId ?? null;
  const isBoundToThisDevice = isShopBoundToDevice(activeShop, effectiveDeviceId);
  const isBoundToOtherDevice = Boolean(csDeviceId && !isBoundToThisDevice);
  const isBindConflictOpen =
    localBindConflict ||
    (activeShop != null && deviceBinding.bindConflictShopId === activeShop.id);
  const isBindBusy =
    localBindBusy ||
    (activeShop != null && deviceBinding.togglingBindShopId === activeShop.id);

  const runProfiles = entityStore.allRunProfiles ?? [];
  const allTools = entityStore.availableTools ?? [];
  const selectedRunProfileId = csConfig?.runProfileId ?? "";
  const selectedRunProfile = runProfiles.find((p) => p.id === selectedRunProfileId) ?? null;

  useEffect(() => {
    if (!isOpen || isDemo || !activeShop || selectedRunProfileId) return;
    if (typeof activeShop.update !== "function") return;
    const defaultProfile = runProfiles.find((p) => p.id === "CUSTOMER_SERVICE_OPERATOR");
    if (!defaultProfile) return;
    void activeShop
      .update({ services: { customerService: { runProfileId: defaultProfile.id } } })
      .catch(() => {});
  }, [activeShop, isDemo, isOpen, runProfiles, selectedRunProfileId]);

  const runProfileOptions = useMemo(
    () => [
      { value: "", label: t("onboardingCs.runProfileNone") },
      ...runProfiles.map((p) => ({
        value: p.id,
        label: !p.userId
          ? (t(`surfaces.systemNames.${p.name}`, { defaultValue: p.name }) as string)
          : p.name,
      })),
    ],
    [runProfiles, t],
  );

  const shopOptions = useMemo(
    () =>
      availableShops.map((candidate) => ({
        value: candidate.id,
        label: getShopLabel(candidate),
      })),
    [availableShops],
  );

  function toolDisplayName(toolId: string): string {
    const tool = allTools.find((item) => item.id === toolId);
    const catLabel = tool?.category
      ? t(`tools.selector.category.${tool.category}`, { defaultValue: tool.category })
      : "";
    const nameLabel = t(`tools.selector.name.${toolId}`, {
      defaultValue: tool?.displayName ?? toolId,
    });
    return catLabel ? `${catLabel} — ${nameLabel}` : nameLabel;
  }

  async function handleBindThisDevice() {
    if (!activeShop || !effectiveDeviceId) return;
    if (deviceBinding.myDeviceId && storeShops.some((s) => s.id === activeShop.id)) {
      await deviceBinding.handleBindDevice(activeShop.id);
      return;
    }
    if (csDeviceId && csDeviceId !== effectiveDeviceId) {
      setLocalBindConflict(true);
      return;
    }
    if (typeof activeShop.bindCustomerServiceToDevice !== "function") return;
    setLocalBindBusy(true);
    try {
      await activeShop.bindCustomerServiceToDevice(effectiveDeviceId);
    } catch {
      onNotify?.(t("ecommerce.updateFailed"), "error");
    } finally {
      setLocalBindBusy(false);
    }
  }

  async function handleConfirmForceBind() {
    if (!activeShop || !effectiveDeviceId) return;
    if (deviceBinding.bindConflictShopId === activeShop.id && deviceBinding.myDeviceId) {
      await deviceBinding.handleForceBindConfirmed();
      return;
    }
    setLocalBindConflict(false);
    if (typeof activeShop.bindCustomerServiceToDevice !== "function") return;
    setLocalBindBusy(true);
    try {
      await activeShop.bindCustomerServiceToDevice(effectiveDeviceId);
    } catch {
      onNotify?.(t("ecommerce.updateFailed"), "error");
    } finally {
      setLocalBindBusy(false);
    }
  }

  function handleCancelForceBind() {
    setLocalBindConflict(false);
    deviceBinding.setBindConflictShopId(null);
  }

  async function handleUnbindDevice() {
    if (!activeShop) return;
    if (storeShops.some((s) => s.id === activeShop.id)) {
      await deviceBinding.handleUnbindDevice(activeShop.id);
      return;
    }
    if (typeof activeShop.unbindCustomerServiceFromDevice !== "function") return;
    setLocalBindBusy(true);
    try {
      await activeShop.unbindCustomerServiceFromDevice();
    } catch {
      onNotify?.(t("ecommerce.updateFailed"), "error");
    } finally {
      setLocalBindBusy(false);
    }
  }

  async function handleRunProfileChange(profileId: string) {
    if (!activeShop || typeof activeShop.update !== "function") return;
    setSavingRunProfile(true);
    setUpgradePrompt(false);
    try {
      await activeShop.update({
        services: { customerService: { runProfileId: profileId } },
      });
      onNotify?.(t("onboardingCs.runProfileSaved"), "success");
    } catch {
      onNotify?.(t("ecommerce.updateFailed"), "error");
    } finally {
      setSavingRunProfile(false);
    }
  }

  async function handleSavePromptAndNext() {
    setSaveError(null);
    const trimmed = businessPrompt.trim();
    if (!trimmed) {
      setSaveError(t("onboardingCs.promptEmptyWarning"));
      return;
    }
    if (!activeShop || typeof activeShop.update !== "function") {
      setStep(3);
      return;
    }
    setSavingPrompt(true);
    try {
      await activeShop.update({
        services: {
          customerService: {
            businessPrompt: trimmed,
          },
        },
      });
      setStep(3);
    } catch {
      setSaveError(t("onboardingCs.savePromptError"));
    } finally {
      setSavingPrompt(false);
    }
  }

  const savedBusinessPrompt = csConfig?.businessPrompt?.trim() ?? "";
  const escalationChannelId = csConfig?.escalationChannelId?.trim() ?? "";
  const escalationRecipientId = csConfig?.escalationRecipientId?.trim() ?? "";
  const hasEscalationConfigured = Boolean(escalationChannelId && escalationRecipientId);
  const isCsEnabled = Boolean(csConfig?.enabled);

  async function handleActivateCs() {
    if (!activeShop) return;
    setActivateError(null);
    setActivatingCs(true);
    try {
      if (!supportsDesktopBridge && typeof activeShop.enableCustomerServiceOnBackend === "function") {
        await activeShop.enableCustomerServiceOnBackend();
      } else {
        await activeShop.setCustomerServiceEnabled(true, effectiveDeviceId);
      }
      completeOnboardingMilestone("csQuickstartDone");
      setCsConfiguredSummary({
        enabled: true,
        category: ruleMeta.category,
        refundCap: ruleMeta.refundCap,
        updatedAt: Date.now(),
      });
      onCompleted?.();
      onNotify?.(t("onboardingCs.activatedSuccess"), "success");
      onClose();
      openOnboardingAssistant("cs");
    } catch {
      setActivateError(t("onboardingCs.activateError"));
    } finally {
      setActivatingCs(false);
    }
  }

  function handleFinishAlreadyEnabled() {
    completeOnboardingMilestone("csQuickstartDone");
    setCsConfiguredSummary({
      enabled: true,
      category: ruleMeta.category,
      refundCap: ruleMeta.refundCap,
      updatedAt: Date.now(),
    });
    onCompleted?.();
    onClose();
    openOnboardingAssistant("cs");
  }

  function handleConnectRealShop() {
    setDemoModeActive(false);
    setFirstRunModalDismissed(false);
    onClose();
  }

  return (
    <TkModal
      isOpen={isOpen}
      onClose={onClose}
      title={t("onboardingCs.wizardTitle")}
      maxWidth={820}
      padding="none"
      hideHeader
      className="cs-nux-modal"
      closeLabel={t("onboardingCs.closeWizard")}
    >
      <div className="cs-nux-modal-top" data-testid="cs-quickstart-wizard">
        <TkModalHeader
          className="cs-nux-modal-header"
          title={t("onboardingCs.wizardTitle")}
          description={t("onboardingCs.wizardSubtitle")}
          actions={
            <div className="cs-nux-badges">
              <TkBadge tone={isDemo || !activeShop ? "warning" : "info"} dot>
                {isDemo || !activeShop
                  ? t("onboardingCs.demoBadge")
                  : t("onboardingCs.realShopBadge", { shopName: shopDisplayName })}
              </TkBadge>
              {!isDemo && activeShop && (
                <TkBadge tone="neutral">
                  {t("onboardingCs.stepBadge", { current: step })}
                </TkBadge>
              )}
              <TkButton
                variant="ghost"
                size="sm"
                onClick={() => {
                  onClose();
                  openOnboardingAssistant(null);
                }}
              >
                {t("onboardingAssistant.backToAssistantBtn")}
              </TkButton>
              <TkButton
                variant="ghost"
                size="sm"
                aria-label={t("onboardingCs.closeWizard")}
                onClick={onClose}
              >
                ×
              </TkButton>
            </div>
          }
        />

        {!isDemo && activeShop && (
          <div className="cs-nux-stepper">
            <button
              type="button"
              className={`cs-nux-step-pill${step === 1 ? " is-active" : step > 1 ? " is-done" : ""}`}
              onClick={() => setStep(1)}
            >
              {t("onboardingCs.stepTab1")}
            </button>
            <button
              type="button"
              className={`cs-nux-step-pill${step === 2 ? " is-active" : step > 2 ? " is-done" : ""}`}
              onClick={() => setStep(2)}
            >
              {t("onboardingCs.stepTab2")}
            </button>
            <button
              type="button"
              className={`cs-nux-step-pill${step === 3 ? " is-active" : step > 3 ? " is-done" : ""}`}
              onClick={() => setStep(3)}
            >
              {t("onboardingCs.stepTab3")}
            </button>
            <button
              type="button"
              className={`cs-nux-step-pill${step === 4 ? " is-active" : ""}`}
              onClick={() => setStep(4)}
            >
              {t("onboardingCs.stepTab4")}
            </button>
          </div>
        )}
      </div>

      <div className="cs-nux-modal-body">
        {isDemo || !activeShop ? (
          <TkPanel variant="subtle" padding="md">
            <div className="cs-nux-section" data-testid="cs-wizard-no-shop">
              <h3 className="cs-nux-panel-title">{t("onboardingCs.noRealShopTitle")}</h3>
              <p className="cs-nux-hint">{t("onboardingCs.noRealShopDesc")}</p>
            </div>
          </TkPanel>
        ) : (
          <>
            {upgradePrompt && (
              <TkAlert tone="warning">{t("onboardingCs.upgradeRequiredHint")}</TkAlert>
            )}

            {step === 1 && (
              <div className="cs-nux-section" data-testid="cs-wizard-step-1">
                {availableShops.length > 1 && (
                  <TkPanel variant="subtle" padding="sm">
                    <div className="cs-nux-field">
                      <label className="cs-nux-field-label">
                        {t("onboardingCs.selectShopLabel")}
                      </label>
                      <Select
                        value={activeShop.id}
                        onChange={(value) => setSelectedShopId(value)}
                        options={shopOptions}
                        className="input-full"
                      />
                    </div>
                  </TkPanel>
                )}

                <TkPanel variant="subtle" padding="md">
                  <div className="cs-nux-section">
                    <div className="cs-nux-panel-head">
                      <h3 className="cs-nux-panel-title">
                        {t("onboardingCs.deviceSectionTitle")}
                      </h3>
                      {supportsDesktopBridge ? (
                        <TkBadge
                          tone={
                            isBoundToThisDevice
                              ? "success"
                              : isBoundToOtherDevice
                                ? "warning"
                                : "neutral"
                          }
                          dot
                        >
                          {isBoundToThisDevice
                            ? t("onboardingCs.deviceBoundThis")
                            : isBoundToOtherDevice
                              ? t("onboardingCs.deviceBoundOther")
                              : t("onboardingCs.deviceUnbound")}
                        </TkBadge>
                      ) : null}
                    </div>
                    <p className="cs-nux-hint">{t("onboardingCs.deviceSectionHint")}</p>

                    {!supportsDesktopBridge ? (
                      <TkAlert tone="info">{t("onboardingCs.deviceBridgeUnavailable")}</TkAlert>
                    ) : !effectiveDeviceId ? (
                      <p className="cs-nux-hint">{t("onboardingCs.deviceIdLoading")}</p>
                    ) : (
                      <div className="cs-nux-inline-actions">
                        {isBoundToThisDevice ? (
                          <TkButton
                            variant="secondary"
                            size="sm"
                            loading={isBindBusy}
                            onClick={() => void handleUnbindDevice()}
                          >
                            {t("onboardingCs.deviceUnbindBtn")}
                          </TkButton>
                        ) : (
                          <GuidedFocus
                            active={!selectedRunProfileId || !isBoundToThisDevice}
                            label={t("onboardingAssistant.coachCsStep1BindOrProfile")}
                            placement="bottom"
                            inline
                          >
                            <TkButton
                              variant="primary"
                              size="sm"
                              loading={isBindBusy}
                              onClick={() => void handleBindThisDevice()}
                            >
                              {isBoundToOtherDevice
                                ? t("onboardingCs.deviceSwitchBtn")
                                : t("onboardingCs.deviceBindBtn")}
                            </TkButton>
                          </GuidedFocus>
                        )}
                      </div>
                    )}

                    {isBindConflictOpen && (
                      <div className="cs-nux-conflict-box" data-testid="cs-device-conflict-box">
                        <strong>{t("onboardingCs.deviceConflictTitle")}</strong>
                        <p className="cs-nux-hint">{t("onboardingCs.deviceConflictDesc")}</p>
                        <div className="cs-nux-inline-actions">
                          <TkButton
                            variant="primary"
                            size="sm"
                            loading={isBindBusy}
                            onClick={() => void handleConfirmForceBind()}
                          >
                            {t("onboardingCs.deviceConflictConfirm")}
                          </TkButton>
                          <TkButton
                            variant="ghost"
                            size="sm"
                            onClick={handleCancelForceBind}
                          >
                            {t("onboardingCs.deviceConflictCancel")}
                          </TkButton>
                        </div>
                      </div>
                    )}
                  </div>
                </TkPanel>

                <TkPanel variant="subtle" padding="md">
                  <div className="cs-nux-section">
                    <h3 className="cs-nux-panel-title">
                      {t("onboardingCs.runProfileSectionTitle")}
                    </h3>
                    <div className="cs-nux-field">
                      <label className="cs-nux-field-label">
                        {t("onboardingCs.runProfileLabel")}
                      </label>
                      <Select
                        value={selectedRunProfileId}
                        onChange={(value) => void handleRunProfileChange(value)}
                        options={runProfileOptions}
                        placeholder={t("onboardingCs.runProfileNone")}
                        disabled={savingRunProfile}
                        className="input-full"
                      />
                    </div>
                    {selectedRunProfile ? (
                      <div className="cs-nux-tools-box">
                        <span className="cs-nux-tools-label">
                          {t("onboardingCs.runProfileToolsLabel", {
                            count: selectedRunProfile.selectedToolIds.length,
                          })}
                        </span>
                        <ul className="cs-nux-tool-list">
                          {selectedRunProfile.selectedToolIds.map((toolId) => (
                            <li key={toolId} className="cs-nux-tool-chip">
                              {toolDisplayName(toolId)}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ) : (
                      <p className="cs-nux-hint">{t("onboardingCs.runProfileHint")}</p>
                    )}
                  </div>
                </TkPanel>
              </div>
            )}

            {step === 2 && (
              <div className="cs-nux-section" data-testid="cs-wizard-step-2">
                <TkAlert tone="warning">{t("onboardingCs.officialReplyReminder")}</TkAlert>

                <GuidedFocus
                  active={!businessPrompt.trim()}
                  label={t("onboardingAssistant.coachCsStep2Rules")}
                  placement="bottom"
                >
                  <CsRuleTemplateBuilder
                    defaultCategory={ruleMeta.category}
                    defaultRefundCap={ruleMeta.refundCap}
                    defaultAskPhotosFirst={ruleMeta.askPhotosFirst}
                    defaultFreezeOnThreat={ruleMeta.freezeOnThreat}
                    applyMode="immediate"
                    onApplyPrompt={(prompt, meta) => {
                      setRuleMeta(meta);
                      setBusinessPrompt(prompt);
                    }}
                  />
                </GuidedFocus>

                <div className="cs-nux-field">
                  <div className="cs-nux-field-label">
                    <label htmlFor="cs-nux-business-prompt">
                      {t("onboardingCs.generatedPromptLabel")}
                    </label>
                    <span className="cs-nux-charcount">
                      {t("onboardingCs.promptCharCount", {
                        count: businessPrompt.length,
                        max: BUSINESS_PROMPT_MAX_LENGTH,
                      })}
                    </span>
                  </div>
                  <textarea
                    id="cs-nux-business-prompt"
                    className="cs-nux-textarea"
                    rows={7}
                    maxLength={BUSINESS_PROMPT_MAX_LENGTH}
                    placeholder={t("onboardingCs.promptPlaceholder")}
                    value={businessPrompt}
                    onChange={(event) => setBusinessPrompt(event.target.value)}
                  />
                </div>

                {saveError && <TkAlert tone="danger">{saveError}</TkAlert>}
              </div>
            )}

            {step === 3 && (
              <WizardEscalationStep
                key={escalationRefreshKey}
                shopId={activeShop.id}
                canOpenChannels={canOpenChannels}
                onOpenChannels={onOpenChannels}
                onRefresh={() => setEscalationRefreshKey((k) => k + 1)}
                onUpgradePromptChange={setUpgradePrompt}
              />
            )}

            {step === 4 && (
              <div className="cs-nux-section" data-testid="cs-wizard-step-4">
                <TkPanel variant="subtle" padding="md">
                  <div className="cs-nux-section">
                    <div className="cs-nux-panel-head">
                      <h3 className="cs-nux-panel-title">{t("onboardingCs.step4Title")}</h3>
                      {isCsEnabled && (
                        <TkBadge tone="success" dot>
                          {t("onboardingCs.alreadyEnabledBadge")}
                        </TkBadge>
                      )}
                    </div>

                    <ul className="cs-nux-checklist">
                      <li className="cs-nux-checklist-item">
                        <div className="cs-nux-checklist-copy">
                          <strong>{t("onboardingCs.checklistShopLabel")}</strong>
                          <span>
                            {t("onboardingCs.checklistShopDone", {
                              shopName: shopDisplayName,
                            })}
                          </span>
                        </div>
                        <TkBadge tone="success" dot>
                          OK
                        </TkBadge>
                      </li>

                      <li className="cs-nux-checklist-item">
                        <div className="cs-nux-checklist-copy">
                          <strong>{t("onboardingCs.checklistDeviceLabel")}</strong>
                          <span>
                            {!supportsDesktopBridge
                              ? t("onboardingCs.checklistDeviceWeb")
                              : isBoundToThisDevice
                                ? t("onboardingCs.checklistDeviceDone")
                                : isBoundToOtherDevice
                                  ? t("onboardingCs.checklistDeviceOther")
                                  : t("onboardingCs.checklistDeviceMissing")}
                          </span>
                        </div>
                        <div className="cs-nux-checklist-right">
                          <TkBadge
                            tone={
                              !supportsDesktopBridge
                                ? "info"
                                : isBoundToThisDevice
                                  ? "success"
                                  : "warning"
                            }
                            dot
                          >
                            {!supportsDesktopBridge
                              ? "Web"
                              : isBoundToThisDevice
                                ? "OK"
                                : "!"}
                          </TkBadge>
                          {supportsDesktopBridge && !isBoundToThisDevice && (
                            <TkButton variant="ghost" size="sm" onClick={() => setStep(1)}>
                              {t("onboardingCs.checklistFixBtn")}
                            </TkButton>
                          )}
                        </div>
                      </li>

                      <li className="cs-nux-checklist-item">
                        <div className="cs-nux-checklist-copy">
                          <strong>{t("onboardingCs.checklistPromptLabel")}</strong>
                          <span>
                            {savedBusinessPrompt
                              ? t("onboardingCs.checklistPromptDone", {
                                  count: savedBusinessPrompt.length,
                                })
                              : t("onboardingCs.checklistPromptMissing")}
                          </span>
                        </div>
                        <div className="cs-nux-checklist-right">
                          <TkBadge tone={savedBusinessPrompt ? "success" : "warning"} dot>
                            {savedBusinessPrompt ? "OK" : "!"}
                          </TkBadge>
                          {!savedBusinessPrompt && (
                            <TkButton variant="ghost" size="sm" onClick={() => setStep(2)}>
                              {t("onboardingCs.checklistFixBtn")}
                            </TkButton>
                          )}
                        </div>
                      </li>

                      <li className="cs-nux-checklist-item">
                        <div className="cs-nux-checklist-copy">
                          <strong>{t("onboardingCs.checklistEscalationLabel")}</strong>
                          <span>
                            {hasEscalationConfigured
                              ? t("onboardingCs.checklistEscalationDone", {
                                  channel: escalationChannelId,
                                  recipient: escalationRecipientId,
                                })
                              : escalationSkipped
                                ? t("onboardingCs.checklistEscalationSkipped")
                                : t("onboardingCs.checklistEscalationOptional")}
                          </span>
                        </div>
                        <div className="cs-nux-checklist-right">
                          <TkBadge tone={hasEscalationConfigured ? "success" : "neutral"} dot>
                            {hasEscalationConfigured ? "OK" : "—"}
                          </TkBadge>
                          {!hasEscalationConfigured && (
                            <TkButton variant="ghost" size="sm" onClick={() => setStep(3)}>
                              {t("onboardingCs.checklistFixBtn")}
                            </TkButton>
                          )}
                        </div>
                      </li>
                    </ul>
                  </div>
                </TkPanel>

                {activateError && <TkAlert tone="danger">{activateError}</TkAlert>}
              </div>
            )}
          </>
        )}
      </div>

      <div className="cs-nux-modal-footer">
        {isDemo || !activeShop ? (
          <div className="cs-nux-footer-actions">
            <div className="cs-nux-footer-end">
              <TkButton variant="ghost" onClick={onClose}>
                {t("onboardingCs.closeWizard")}
              </TkButton>
              <TkButton variant="primary" onClick={handleConnectRealShop}>
                {t("onboardingCs.connectRealShopBtn")}
              </TkButton>
            </div>
          </div>
        ) : step === 1 ? (
          <div className="cs-nux-footer-actions">
            <div className="cs-nux-footer-end">
              <GuidedFocus
                active={!supportsDesktopBridge || isBoundToThisDevice}
                label={t("onboardingAssistant.coachCsStep1Next")}
                placement="top"
                align="end"
                inline
              >
                <TkButton variant="primary" onClick={() => setStep(2)}>
                  {t("onboardingCs.step1NextBtn")}
                </TkButton>
              </GuidedFocus>
            </div>
          </div>
        ) : step === 2 ? (
          <div className="cs-nux-footer-actions">
            <TkButton variant="ghost" onClick={() => setStep(1)}>
              {t("onboardingCs.backStep")}
            </TkButton>
            <div className="cs-nux-footer-end">
              <GuidedFocus
                active={Boolean(businessPrompt.trim())}
                label={t("onboardingAssistant.coachCsStep2Next")}
                placement="top"
                align="end"
                inline
              >
                <TkButton
                  variant="primary"
                  loading={savingPrompt}
                  onClick={() => void handleSavePromptAndNext()}
                >
                  {savingPrompt ? t("onboardingCs.savingPrompt") : t("onboardingCs.saveAndNext")}
                </TkButton>
              </GuidedFocus>
            </div>
          </div>
        ) : step === 3 ? (
          <div className="cs-nux-footer-actions">
            <TkButton variant="ghost" onClick={() => setStep(2)}>
              {t("onboardingCs.backStep")}
            </TkButton>
            <div className="cs-nux-footer-end">
              {!hasEscalationConfigured && (
                <GuidedFocus
                  active={!hasEscalationConfigured}
                  label={t("onboardingAssistant.coachCsStep3Escalation")}
                  placement="top"
                  align="end"
                  inline
                >
                  <TkButton
                    variant="secondary"
                    onClick={() => {
                      setEscalationSkipped(true);
                      setStep(4);
                    }}
                  >
                    {t("onboardingCs.skipEscalationBtn")}
                  </TkButton>
                </GuidedFocus>
              )}
              <GuidedFocus
                active={hasEscalationConfigured}
                label={t("onboardingAssistant.coachCsStep3Next")}
                placement="top"
                align="end"
                inline
              >
                <TkButton variant="primary" onClick={() => setStep(4)}>
                  {t("onboardingCs.step3NextBtn")}
                </TkButton>
              </GuidedFocus>
            </div>
          </div>
        ) : (
          <div className="cs-nux-footer-actions">
            <TkButton variant="ghost" onClick={() => setStep(3)}>
              {t("onboardingCs.backStep")}
            </TkButton>
            <div className="cs-nux-footer-end">
              {onOpenSettings && (
                <TkButton
                  variant="ghost"
                  onClick={() => {
                    onOpenSettings();
                    onClose();
                  }}
                >
                  {t("onboardingCs.openAdvancedSettingsBtn")}
                </TkButton>
              )}
              <TkButton variant="secondary" onClick={onClose}>
                {t("onboardingCs.viewConversationsBtn")}
              </TkButton>
              {isCsEnabled ? (
                <TkButton variant="primary" onClick={handleFinishAlreadyEnabled}>
                  {t("onboardingCs.finishAndViewBtn")}
                </TkButton>
              ) : (
                <GuidedFocus
                  active={!isCsEnabled}
                  label={t("onboardingAssistant.coachCsStep4Activate")}
                  placement="top"
                  align="end"
                  inline
                >
                  <TkButton
                    variant="primary"
                    loading={activatingCs}
                    onClick={() => void handleActivateCs()}
                  >
                    {activatingCs
                      ? t("onboardingCs.activatingCs")
                      : t("onboardingCs.activateCsBtn")}
                  </TkButton>
                </GuidedFocus>
              )}
            </div>
          </div>
        )}
      </div>
    </TkModal>
  );
});
