import { useEffect, useId, useMemo, useRef, useState } from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import { ChevronDown, ChevronRight } from "lucide-react";
import { hostSupports } from "../../../host/index.js";
import {
  completeOnboardingMilestone,
  consumeOnboardingWizardStep,
  openOnboardingAssistant,
  setDemoModeActive,
  setFirstRunModalDismissed,
  setPendingReturnWizard,
} from "../../../lib/onboarding-state.js";
import { openPanelRoute } from "../../../lib/open-route.js";
import {
  GuidedBackButton,
  GuidedFocus,
  type GuidedCoachCardProps,
} from "../../../components/onboarding/GuidedCoach.js";
import { useEntityStore } from "../../../store/EntityStoreProvider.js";
import { useDeviceBinding } from "../hooks/useDeviceBinding.js";
import { useEscalation } from "../hooks/useEscalation.js";
import { hasUpgradeRequired } from "../ecommerce-utils.js";
import {
  CsRuleTemplateBuilder,
  DEFAULT_CS_ESCALATION_TRIGGERS,
  mergeEscalationTriggersIntoPrompt,
  parseEscalationTriggersFromPrompt,
  synthesizeBusinessPrompt,
  type CategoryKey,
  type CsEscalationTriggers,
  type CsRuleTemplateGuidedField,
  type CsRuleTemplateMeta,
  type RefundCapKey,
} from "../../../components/ecommerce/CsRuleTemplateBuilder.js";
import {
  TkAlert,
  TkBadge,
  TkButton,
  TkCheckbox,
  TkChoiceSelect,
  TkCollapsible,
  TkModal,
  TkModalBody,
  TkModalFooter,
  TkModalHeader,
  TkModalSteps,
  TkPanel,
  TkSegmented,
  TkSwitch,
  TkText,
  TkTextArea,
} from "../../../components/design-system/index.js";
import "./CustomerServiceQuickstartWizard.css";

export { synthesizeBusinessPrompt, type CategoryKey, type RefundCapKey };

export type WizardStep = 1 | 2 | 3 | 4;
export type WizardApplyScope = "account" | "shop";

const BUSINESS_PROMPT_MAX_LENGTH = 10_000;
const AFTER_SALE_RULES_MAX_LENGTH = 10_000;

export interface QuickstartCustomerServiceUpdateInput {
  enabled?: boolean;
  businessPrompt?: string | null;
  afterSaleRules?: string | null;
  aiAfterSaleDecisionsEnabled?: boolean;
  pickupReminderEnabled?: boolean;
  deliveryFailureReminderEnabled?: boolean;
  messageAutoTranslation?: GQL.CustomerServiceMessageAutoTranslation;
  escalationChannelId?: string;
  escalationRecipientId?: string;
  reviewOptimization?: {
    enabled?: boolean;
    badReviewReachout?: {
      enabled?: boolean;
      mode?: GQL.BadReviewFollowUpMode;
      stars?: number;
      recentDays?: number;
      maxAttempts?: number;
    };
  } | null;
}

export interface QuickstartShopHandle {
  id: string;
  shopName?: string | null;
  alias?: string | null;
  region?: string | null;
  settingSource?: (group: GQL.ShopSettingGroup) => { mode: GQL.ShopSettingSourceMode } | undefined;
  services?: {
    customerService?: {
      enabled?: boolean | null;
      csDeviceId?: string | null;
      executor?: string | null;
      businessPrompt?: string | null;
      afterSaleRules?: string | null;
      aiAfterSaleDecisionsEnabled?: boolean | null;
      pickupReminderEnabled?: boolean | null;
      deliveryFailureReminderEnabled?: boolean | null;
      messageAutoTranslation?: GQL.CustomerServiceMessageAutoTranslation | null;
      escalationChannelId?: string | null;
      escalationRecipientId?: string | null;
      reviewOptimization?: {
        enabled?: boolean | null;
        badReviewReachout?: {
          enabled?: boolean | null;
          mode?: GQL.BadReviewFollowUpMode | null;
          stars?: number | null;
          recentDays?: number | null;
          maxAttempts?: number | null;
        } | null;
      } | null;
    } | null;
  } | null;
  handlesCustomerServiceOnDevice?: (deviceId: string | null | undefined) => boolean;
  bindCustomerServiceToDevice?: (deviceId: string) => Promise<unknown>;
  unbindCustomerServiceFromDevice?: () => Promise<unknown>;
  setCustomerServiceEnabled: (enabled: boolean, currentDeviceId?: string | null) => Promise<unknown>;
  enableCustomerServiceOnBackend?: () => Promise<unknown>;
  update: (input: {
    services?: {
      customerService?: QuickstartCustomerServiceUpdateInput;
    };
  }) => Promise<unknown>;
}

export interface CustomerServiceQuickstartWizardProps {
  isOpen: boolean;
  onClose: () => void;
  shop: QuickstartShopHandle | null;
  isDemo: boolean;
  initialStep?: WizardStep | null;
  myDeviceId?: string | null;
  onOpenChannels?: () => void;
  onOpenSettings?: () => void;
  onCompleted?: () => void;
  onNotify?: (message: string, tone?: "success" | "error") => void;
}

interface StoreAccountSettingAdapter {
  shopSettingDefaults?: {
    csAiEnabled?: { revision?: number; value?: { enabled?: boolean } } | null;
    csBusinessPrompt?: { revision?: number; value?: string } | null;
    csAfterSaleRules?: { revision?: number; value?: string } | null;
    csAiAfterSaleDecisions?: { revision?: number; value?: boolean } | null;
    csLogisticsReminders?: {
      revision?: number;
      value?: { pickupReminderEnabled?: boolean; deliveryFailureReminderEnabled?: boolean };
    } | null;
    csMessageAutoTranslation?: {
      revision?: number;
      value?: GQL.CustomerServiceMessageAutoTranslation;
    } | null;
    csEscalationRoute?: {
      revision?: number;
      value?: { escalationChannelId?: string; escalationRecipientId?: string };
    } | null;
    csBadReviewFollowUp?: {
      revision?: number;
      value?: {
        enabled?: boolean;
        badReviewReachout?: {
          enabled?: boolean;
          mode?: GQL.BadReviewFollowUpMode;
          stars?: number;
          recentDays?: number;
          maxAttempts?: number;
        };
      };
    } | null;
  } | null;
  fetchShopSettingDefaults?: () => Promise<void>;
  setShopSettingDefault?: (input: GQL.SetShopSettingDefaultInput) => Promise<void>;
  followShopSettingDefault?: (
    group: GQL.ShopSettingGroup,
    shopIds: readonly string[],
  ) => Promise<void>;
  ensureShopAiRunner?: (shopId: string, service: "CUSTOMER_SERVICE") => Promise<unknown>;
  fetchChannelAccounts?: () => Promise<unknown>;
  fetchShops?: () => Promise<unknown>;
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

function normalizeWizardStep(step: number | null | undefined): WizardStep {
  if (step === 1 || step === 2 || step === 3 || step === 4) return step;
  return 1;
}

function countSelectedTriggers(triggers: CsEscalationTriggers): number {
  return [
    triggers.overCapOrAfterSale,
    triggers.damagedNeedsPhoto,
    triggers.angryOrThreat,
    triggers.missingProductOrLogistics,
  ].filter(Boolean).length;
}

interface WizardEscalationStepProps {
  shopId: string | null;
  canOpenChannels: boolean;
  triggers: CsEscalationTriggers;
  activeFocusIndex: number;
  triggersCoach: GuidedCoachCardProps;
  channelCoach: GuidedCoachCardProps;
  onToggleTrigger: (key: keyof CsEscalationTriggers, checked: boolean) => void;
  onOpenChannels?: () => void;
  onRefresh: () => void;
  onUpgradePromptChange: (value: boolean) => void;
  onRouteSnapshotChange: (route: { channelId: string; recipientId: string }) => void;
}

const WizardEscalationStep = observer(function WizardEscalationStep({
  shopId,
  canOpenChannels,
  triggers,
  activeFocusIndex,
  triggersCoach,
  channelCoach,
  onToggleTrigger,
  onOpenChannels,
  onRefresh,
  onUpgradePromptChange,
  onRouteSnapshotChange,
}: WizardEscalationStepProps) {
  const { t } = useTranslation();
  const escalation = useEscalation(shopId, onUpgradePromptChange);

  useEffect(() => {
    onRouteSnapshotChange({
      channelId: escalation.draftEscalationChannel,
      recipientId: escalation.draftEscalationRecipient,
    });
  }, [
    escalation.draftEscalationChannel,
    escalation.draftEscalationRecipient,
    onRouteSnapshotChange,
  ]);

  const hasAvailableChannels =
    escalation.escalationChannelSelectOptions.length > 1 ||
    Boolean(escalation.draftEscalationChannel);
  const isConfigured = Boolean(
    escalation.draftEscalationChannel && escalation.draftEscalationRecipient,
  );

  function handleConnectChannelsClick() {
    if (!onOpenChannels) return;
    setPendingReturnWizard({
      target: "cs",
      step: 2,
      returnPath: "/commerce/customer-service/conversations",
    });
    onOpenChannels();
  }

  const triggersFocused = activeFocusIndex === 0;
  const channelFocused = activeFocusIndex === 1;

  return (
    <div className="cs-nux-section" data-testid="cs-wizard-step-2">
      <GuidedFocus
        active={triggersFocused}
        label={t("onboardingCs.focusEscalationTriggers")}
        placement="top"
        autoScroll
        coach={triggersFocused ? triggersCoach : undefined}
        className={triggersFocused ? "cs-nux-focus-slot" : undefined}
      >
        <TkPanel variant="subtle" padding="md">
          <div className="cs-nux-section">
            <div className="cs-nux-panel-head">
              <h3 className="cs-nux-panel-title">{t("onboardingCs.escalationTriggersTitle")}</h3>
            </div>
            <p className="cs-nux-hint">{t("onboardingCs.escalationTriggersHint")}</p>
            <div className="cs-nux-switches-stack">
              <TkCheckbox
                label={t("onboardingCs.triggerOverCapLabel")}
                checked={triggers.overCapOrAfterSale}
                onChange={(checked) => onToggleTrigger("overCapOrAfterSale", checked)}
              />
              <TkCheckbox
                label={t("onboardingCs.triggerDamagedLabel")}
                checked={triggers.damagedNeedsPhoto}
                onChange={(checked) => onToggleTrigger("damagedNeedsPhoto", checked)}
              />
              <TkCheckbox
                label={t("onboardingCs.triggerAngryLabel")}
                checked={triggers.angryOrThreat}
                onChange={(checked) => onToggleTrigger("angryOrThreat", checked)}
              />
              <TkCheckbox
                label={t("onboardingCs.triggerMissingInfoLabel")}
                checked={triggers.missingProductOrLogistics}
                onChange={(checked) => onToggleTrigger("missingProductOrLogistics", checked)}
              />
            </div>
          </div>
        </TkPanel>
      </GuidedFocus>

      <GuidedFocus
        active={channelFocused}
        label={t("onboardingCs.focusEscalationChannel")}
        placement="top"
        autoScroll
        coach={channelFocused ? channelCoach : undefined}
        className={channelFocused ? "cs-nux-focus-slot" : undefined}
      >
        <TkPanel variant="subtle" padding="md">
          <div className="cs-nux-section">
            <div className="cs-nux-panel-head">
              <h3 className="cs-nux-panel-title">{t("onboardingCs.escalationDestinationTitle")}</h3>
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

            <TkPanel variant="subtle" padding="sm">
              <div className="cs-nux-section">
                <div className="cs-nux-panel-head">
                  <strong>{t("onboardingCs.builtinInboxTitle")}</strong>
                  <TkBadge tone="success" dot>
                    {t("onboardingCs.builtinInboxBadge")}
                  </TkBadge>
                </div>
                <p className="cs-nux-hint">{t("onboardingCs.builtinInboxDesc")}</p>
              </div>
            </TkPanel>

            <div className="cs-nux-panel-head">
              <strong>{t("onboardingCs.externalPushTitle")}</strong>
            </div>
            <p className="cs-nux-hint">{t("onboardingCs.externalPushDesc")}</p>

            <ul className="cs-nux-flow-list">
              <li className="cs-nux-flow-item">{t("onboardingCs.escalationFlowStep1")}</li>
              <li className="cs-nux-flow-item">{t("onboardingCs.escalationFlowStep2")}</li>
              <li className="cs-nux-flow-item">{t("onboardingCs.escalationFlowStep3")}</li>
            </ul>

            {hasAvailableChannels ? (
              <div className="cs-nux-section">
                <div className="cs-nux-escalation-grid">
                  <TkChoiceSelect
                    label={t("onboardingCs.escalationChannelLabel")}
                    value={escalation.draftEscalationChannel}
                    onChange={(value) => void escalation.handleDraftEscalationChannelChange(value)}
                    options={escalation.escalationChannelSelectOptions}
                    disabled={escalation.savingEscalation}
                  />
                  <TkChoiceSelect
                    label={t("onboardingCs.escalationRecipientLabel")}
                    value={escalation.draftEscalationRecipient}
                    onChange={(value) => void escalation.handleEscalationRecipientChange(value)}
                    options={escalation.escalationRecipientOptions}
                    disabled={
                      escalation.savingEscalation || !escalation.draftEscalationChannel
                    }
                  />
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
                    <TkButton variant="primary" size="sm" onClick={handleConnectChannelsClick}>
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
      </GuidedFocus>
    </div>
  );
});

export const CustomerServiceQuickstartWizard = observer(function CustomerServiceQuickstartWizard({
  isOpen,
  onClose,
  shop,
  isDemo,
  initialStep = null,
  myDeviceId: propMyDeviceId = null,
  onOpenChannels,
  onOpenSettings,
  onCompleted,
  onNotify,
}: CustomerServiceQuickstartWizardProps) {
  const { t } = useTranslation();
  const entityStore = useEntityStore();
  const storeAdapter = entityStore as unknown as StoreAccountSettingAdapter;
  const deviceBinding = useDeviceBinding();

  const [step, setStep] = useState<WizardStep>(1);
  const [stepFocusIndex, setStepFocusIndex] = useState(0);
  const wizardSteps = (["1", "2", "3", "4"] as const).map((id) => ({
    id,
    label: t(`onboardingCs.stepTab${id}`),
  }));

  const [applyScope, setApplyScope] = useState<WizardApplyScope>("account");
  const [selectedShopId, setSelectedShopId] = useState<string | null>(shop?.id ?? null);
  const [platformNoteOpen, setPlatformNoteOpen] = useState(false);
  const [desktopFootnoteOpen, setDesktopFootnoteOpen] = useState(false);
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
  const [afterSaleRules, setAfterSaleRules] = useState("");
  const [aiAfterSaleDecisionsEnabled, setAiAfterSaleDecisionsEnabled] = useState(false);
  const [escalationTriggers, setEscalationTriggers] = useState<CsEscalationTriggers>({
    ...DEFAULT_CS_ESCALATION_TRIGGERS,
  });
  const [triggersDirty, setTriggersDirty] = useState(false);

  const [pickupReminderEnabled, setPickupReminderEnabled] = useState(false);
  const [deliveryFailureReminderEnabled, setDeliveryFailureReminderEnabled] = useState(false);
  const [badReviewFollowUpEnabled, setBadReviewFollowUpEnabled] = useState(false);
  const [messageAutoTranslation, setMessageAutoTranslation] =
    useState<GQL.CustomerServiceMessageAutoTranslation>(
      GQL.CustomerServiceMessageAutoTranslation.Escalated,
    );

  const [savingStep, setSavingStep] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const [escalationRefreshKey, setEscalationRefreshKey] = useState(0);
  const [routeSnapshot, setRouteSnapshot] = useState<{ channelId: string; recipientId: string }>({
    channelId: "",
    recipientId: "",
  });

  const [activatingCs, setActivatingCs] = useState(false);
  const [activateError, setActivateError] = useState<string | null>(null);

  const wasOpenRef = useRef(false);
  const platformNoteId = useId();
  const desktopFootnoteId = useId();

  const storeShops = entityStore.shops as unknown as QuickstartShopHandle[];
  const availableShops = useMemo<QuickstartShopHandle[]>(() => {
    if (storeShops.length > 0) return storeShops;
    return shop ? [shop] : [];
  }, [storeShops, shop]);

  const activeShop = useMemo<QuickstartShopHandle | null>(() => {
    if (isDemo) return null;
    if (selectedShopId) {
      const fromStore = availableShops.find((s) => s.id === selectedShopId);
      if (fromStore) return fromStore;
    }
    return shop ?? availableShops[0] ?? null;
  }, [isDemo, selectedShopId, availableShops, shop]);

  function hydrateDraftsFromSource(targetShop: QuickstartShopHandle | null, scope: WizardApplyScope) {
    const defaults = scope === "account" ? storeAdapter.shopSettingDefaults : null;
    const cs = targetShop?.services?.customerService;

    const existingPrompt =
      (defaults?.csBusinessPrompt?.value?.trim() || cs?.businessPrompt?.trim()) ?? "";
    const initialPrompt = existingPrompt
      ? defaults?.csBusinessPrompt?.value?.trim()
        ? defaults.csBusinessPrompt.value
        : (cs?.businessPrompt ?? existingPrompt)
      : synthesizeBusinessPrompt({
          categoryLabel: t(`onboardingCs.categories.${ruleMeta.category}`),
          refundCap: ruleMeta.refundCap,
          askPhotosFirst: ruleMeta.askPhotosFirst,
          freezeOnThreat: ruleMeta.freezeOnThreat,
        });

    setBusinessPrompt(initialPrompt);
    setEscalationTriggers(parseEscalationTriggersFromPrompt(initialPrompt));
    setTriggersDirty(false);

    const existingAfterSale =
      (defaults?.csAfterSaleRules?.value?.trim() || cs?.afterSaleRules?.trim()) ?? "";
    setAfterSaleRules(existingAfterSale);

    if (defaults?.csAiAfterSaleDecisions && (defaults.csAiAfterSaleDecisions.revision ?? 0) > 0) {
      setAiAfterSaleDecisionsEnabled(Boolean(defaults.csAiAfterSaleDecisions.value));
    } else if (typeof cs?.aiAfterSaleDecisionsEnabled === "boolean") {
      setAiAfterSaleDecisionsEnabled(cs.aiAfterSaleDecisionsEnabled);
    } else {
      setAiAfterSaleDecisionsEnabled(false);
    }

    if (defaults?.csLogisticsReminders && (defaults.csLogisticsReminders.revision ?? 0) > 0) {
      setPickupReminderEnabled(Boolean(defaults.csLogisticsReminders.value?.pickupReminderEnabled));
      setDeliveryFailureReminderEnabled(
        Boolean(defaults.csLogisticsReminders.value?.deliveryFailureReminderEnabled),
      );
    } else {
      setPickupReminderEnabled(Boolean(cs?.pickupReminderEnabled));
      setDeliveryFailureReminderEnabled(Boolean(cs?.deliveryFailureReminderEnabled));
    }

    if (defaults?.csBadReviewFollowUp && (defaults.csBadReviewFollowUp.revision ?? 0) > 0) {
      setBadReviewFollowUpEnabled(
        Boolean(
          defaults.csBadReviewFollowUp.value?.enabled &&
            defaults.csBadReviewFollowUp.value?.badReviewReachout?.enabled,
        ),
      );
    } else {
      setBadReviewFollowUpEnabled(
        Boolean(cs?.reviewOptimization?.enabled && cs.reviewOptimization.badReviewReachout?.enabled),
      );
    }

    if (
      defaults?.csMessageAutoTranslation &&
      (defaults.csMessageAutoTranslation.revision ?? 0) > 0 &&
      defaults.csMessageAutoTranslation.value
    ) {
      setMessageAutoTranslation(defaults.csMessageAutoTranslation.value);
    } else if (cs?.messageAutoTranslation) {
      setMessageAutoTranslation(cs.messageAutoTranslation);
    } else {
      setMessageAutoTranslation(GQL.CustomerServiceMessageAutoTranslation.Escalated);
    }
  }

  // Initialize wizard state when opening (including restoring pending step from channel flow).
  useEffect(() => {
    if (!isOpen) {
      wasOpenRef.current = false;
      return;
    }
    const openingNow = !wasOpenRef.current;
    wasOpenRef.current = true;
    if (!openingNow) return;

    const consumedStep = initialStep ?? consumeOnboardingWizardStep();
    setStep(normalizeWizardStep(consumedStep));
    setStepFocusIndex(0);
    setApplyScope("account");
    setPlatformNoteOpen(false);
    setDesktopFootnoteOpen(false);
    setSaveError(null);
    setActivateError(null);
    setUpgradePrompt(false);
    setLocalBindConflict(false);

    const nextShop = shop ?? availableShops[0] ?? null;
    setSelectedShopId(nextShop?.id ?? null);
    hydrateDraftsFromSource(nextShop, "account");

    if (typeof storeAdapter.fetchShopSettingDefaults === "function") {
      void storeAdapter.fetchShopSettingDefaults().catch(() => {});
    }
  }, [isOpen, initialStep, shop?.id, availableShops.length]);

  function goToStep(nextStep: WizardStep) {
    setStep(nextStep);
    setStepFocusIndex(0);
  }

  function makeCoach(
    total: number,
    index: number,
    titleKey: string,
    descKey: string,
  ): GuidedCoachCardProps {
    const isLast = index >= total - 1;
    return {
      progress: `${index + 1} / ${total}`,
      title: t(titleKey),
      description: t(descKey),
      prevLabel: index > 0 ? t("onboardingCs.coachPrevBtn") : undefined,
      onPrev: index > 0 ? () => setStepFocusIndex(index - 1) : undefined,
      nextLabel: isLast ? t("onboardingCs.coachDoneStepBtn") : t("onboardingCs.coachNextBtn"),
      onNext: () => setStepFocusIndex(index + 1),
      skipLabel: t("onboardingCs.coachSkipBtn"),
      onSkip: () => setStepFocusIndex(total),
    };
  }

  const activeRuleBuilderField: CsRuleTemplateGuidedField | null =
    step !== 1
      ? null
      : stepFocusIndex === 1
        ? "category"
        : stepFocusIndex === 2
          ? "refundCap"
          : stepFocusIndex === 3
            ? "redlines"
            : null;
  const activeRuleBuilderCoach: GuidedCoachCardProps | undefined =
    step !== 1
      ? undefined
      : stepFocusIndex === 1
        ? makeCoach(6, 1, "onboardingCs.coachCategoryTitle", "onboardingCs.coachCategoryDesc")
        : stepFocusIndex === 2
          ? makeCoach(6, 2, "onboardingCs.coachRefundCapTitle", "onboardingCs.coachRefundCapDesc")
          : stepFocusIndex === 3
            ? makeCoach(
                6,
                3,
                "onboardingCs.coachRedlineSwitchesTitle",
                "onboardingCs.coachRedlineSwitchesDesc",
              )
            : undefined;

  const supportsDesktopBridge = safeHostSupports("csBridge");
  const canOpenChannels = safeHostSupports("channels") || safeHostSupports("backendChannels");
  const effectiveDeviceId = deviceBinding.myDeviceId ?? propMyDeviceId ?? null;
  const shopDisplayName = getShopLabel(activeShop);
  const totalShopCount = Math.max(1, availableShops.length);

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

  const shopOptions = useMemo(
    () =>
      availableShops.map((candidate) => ({
        value: candidate.id,
        label: getShopLabel(candidate),
      })),
    [availableShops],
  );

  function handleScopeChange(nextScope: WizardApplyScope) {
    setApplyScope(nextScope);
    hydrateDraftsFromSource(activeShop, nextScope);
    setSaveError(null);
  }

  function handleShopSelect(nextId: string) {
    setSelectedShopId(nextId);
    const chosen = availableShops.find((s) => s.id === nextId) ?? activeShop;
    if (applyScope === "shop") {
      hydrateDraftsFromSource(chosen, "shop");
    }
    setSaveError(null);
  }

  /**
   * Saves one setting group either to the account defaults (with automatic inheritance for all
   * non-inheriting shops) or to the single selected shop, falling back cleanly to `activeShop.update`
   * if the account-setting GraphQL endpoint is unavailable or mocked out.
   */
  async function saveSettingGroup(params: {
    group: GQL.ShopSettingGroup;
    defaultInput: GQL.SetShopSettingDefaultInput;
    shopServicesInput: QuickstartCustomerServiceUpdateInput;
  }): Promise<"account" | "shop"> {
    if (applyScope === "account" && typeof storeAdapter.setShopSettingDefault === "function") {
      try {
        await storeAdapter.setShopSettingDefault(params.defaultInput);
        if (typeof storeAdapter.followShopSettingDefault === "function") {
          const nonFollowingIds = availableShops
            .filter((candidate) => {
              const source = candidate.settingSource?.(params.group);
              return !source || source.mode !== GQL.ShopSettingSourceMode.Inherit;
            })
            .map((candidate) => candidate.id);
          if (nonFollowingIds.length > 0) {
            await storeAdapter
              .followShopSettingDefault(params.group, nonFollowingIds)
              .catch(() => {});
          }
        }
        return "account";
      } catch (err) {
        if (hasUpgradeRequired(err)) {
          setUpgradePrompt(true);
          throw err;
        }
        // Safe fallback to activeShop.update if account-setting GraphQL fails or in minimal mocks.
      }
    }

    if (activeShop && typeof activeShop.update === "function") {
      try {
        await activeShop.update({
          services: {
            customerService: params.shopServicesInput,
          },
        });
      } catch (err) {
        if (hasUpgradeRequired(err)) {
          setUpgradePrompt(true);
        }
        throw err;
      }
    }
    return "shop";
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

  async function handleSaveStep1AndNext() {
    setSaveError(null);
    const trimmedPrompt = businessPrompt.trim();
    if (!trimmedPrompt) {
      setSaveError(t("onboardingCs.promptEmptyWarning"));
      return;
    }
    const trimmedAfterSale = afterSaleRules.trim();
    if (aiAfterSaleDecisionsEnabled && !trimmedAfterSale) {
      setSaveError(t("onboardingCs.afterSaleRulesRequiredWhenAuto"));
      return;
    }

    setSavingStep(true);
    try {
      if (applyScope === "account" && typeof storeAdapter.setShopSettingDefault === "function") {
        let fellBack = false;
        try {
          await saveSettingGroup({
            group: GQL.ShopSettingGroup.CsBusinessPrompt,
            defaultInput: {
              group: GQL.ShopSettingGroup.CsBusinessPrompt,
              csBusinessPrompt: trimmedPrompt,
            },
            shopServicesInput: { businessPrompt: trimmedPrompt },
          });
          if (trimmedAfterSale) {
            await saveSettingGroup({
              group: GQL.ShopSettingGroup.CsAfterSaleRules,
              defaultInput: {
                group: GQL.ShopSettingGroup.CsAfterSaleRules,
                csAfterSaleRules: trimmedAfterSale,
              },
              shopServicesInput: { afterSaleRules: trimmedAfterSale },
            });
          }
          await saveSettingGroup({
            group: GQL.ShopSettingGroup.CsAiAfterSaleDecisions,
            defaultInput: {
              group: GQL.ShopSettingGroup.CsAiAfterSaleDecisions,
              aiAfterSaleDecisionsEnabled,
            },
            shopServicesInput: { aiAfterSaleDecisionsEnabled },
          });
        } catch (err) {
          if (hasUpgradeRequired(err)) throw err;
          fellBack = true;
        }
        if (fellBack && activeShop && typeof activeShop.update === "function") {
          await activeShop.update({
            services: {
              customerService: {
                businessPrompt: trimmedPrompt,
                ...(trimmedAfterSale ? { afterSaleRules: trimmedAfterSale } : {}),
                aiAfterSaleDecisionsEnabled,
              },
            },
          });
        }
      } else if (activeShop && typeof activeShop.update === "function") {
        await activeShop.update({
          services: {
            customerService: {
              businessPrompt: trimmedPrompt,
              ...(trimmedAfterSale ? { afterSaleRules: trimmedAfterSale } : {}),
              aiAfterSaleDecisionsEnabled,
            },
          },
        });
      }
      setTriggersDirty(false);
      goToStep(2);
    } catch {
      setSaveError(t("onboardingCs.savePromptError"));
    } finally {
      setSavingStep(false);
    }
  }

  function handleToggleTrigger(key: keyof CsEscalationTriggers, checked: boolean) {
    const next: CsEscalationTriggers = { ...escalationTriggers, [key]: checked };
    setEscalationTriggers(next);
    setBusinessPrompt((prev) => mergeEscalationTriggersIntoPrompt(prev, next));
    setTriggersDirty(true);
  }

  async function handleSaveStep2AndNext() {
    setSaveError(null);
    setSavingStep(true);
    try {
      const trimmedPrompt = businessPrompt.trim();
      if (triggersDirty && trimmedPrompt) {
        await saveSettingGroup({
          group: GQL.ShopSettingGroup.CsBusinessPrompt,
          defaultInput: {
            group: GQL.ShopSettingGroup.CsBusinessPrompt,
            csBusinessPrompt: trimmedPrompt,
          },
          shopServicesInput: { businessPrompt: trimmedPrompt },
        });
        setTriggersDirty(false);
      }

      if (
        applyScope === "account" &&
        routeSnapshot.channelId &&
        routeSnapshot.recipientId &&
        typeof storeAdapter.setShopSettingDefault === "function"
      ) {
        await saveSettingGroup({
          group: GQL.ShopSettingGroup.CsEscalationRoute,
          defaultInput: {
            group: GQL.ShopSettingGroup.CsEscalationRoute,
            escalationRoute: {
              escalationChannelId: routeSnapshot.channelId,
              escalationRecipientId: routeSnapshot.recipientId,
            },
          },
          shopServicesInput: {
            escalationChannelId: routeSnapshot.channelId,
            escalationRecipientId: routeSnapshot.recipientId,
          },
        }).catch(() => {});
      }

      goToStep(3);
    } catch {
      setSaveError(t("onboardingCs.savePromptError"));
    } finally {
      setSavingStep(false);
    }
  }

  async function handleSaveStep3AndNext() {
    setSaveError(null);
    setUpgradePrompt(false);
    setSavingStep(true);

    const reviewPayload = {
      enabled: badReviewFollowUpEnabled,
      badReviewReachout: {
        enabled: badReviewFollowUpEnabled,
        mode: GQL.BadReviewFollowUpMode.Ai,
        stars: 3,
        recentDays: 14,
        maxAttempts: 3,
      },
    };

    try {
      if (applyScope === "account" && typeof storeAdapter.setShopSettingDefault === "function") {
        await saveSettingGroup({
          group: GQL.ShopSettingGroup.CsLogisticsReminders,
          defaultInput: {
            group: GQL.ShopSettingGroup.CsLogisticsReminders,
            logisticsReminders: {
              pickupReminderEnabled,
              deliveryFailureReminderEnabled,
            },
          },
          shopServicesInput: {
            pickupReminderEnabled,
            deliveryFailureReminderEnabled,
          },
        });

        await saveSettingGroup({
          group: GQL.ShopSettingGroup.CsBadReviewFollowUp,
          defaultInput: {
            group: GQL.ShopSettingGroup.CsBadReviewFollowUp,
            badReviewFollowUp: reviewPayload,
          },
          shopServicesInput: {
            reviewOptimization: reviewPayload,
          },
        });

        await saveSettingGroup({
          group: GQL.ShopSettingGroup.CsMessageAutoTranslation,
          defaultInput: {
            group: GQL.ShopSettingGroup.CsMessageAutoTranslation,
            messageAutoTranslation,
          },
          shopServicesInput: {
            messageAutoTranslation,
          },
        });
      } else if (activeShop && typeof activeShop.update === "function") {
        await activeShop.update({
          services: {
            customerService: {
              pickupReminderEnabled,
              deliveryFailureReminderEnabled,
              messageAutoTranslation,
              reviewOptimization: reviewPayload,
            },
          },
        });
      }
      goToStep(4);
    } catch (err) {
      if (!hasUpgradeRequired(err)) {
        setSaveError(t("onboardingCs.savePromptError"));
      }
    } finally {
      setSavingStep(false);
    }
  }

  async function enableSingleShopFallback(target: QuickstartShopHandle) {
    if (!supportsDesktopBridge && typeof target.enableCustomerServiceOnBackend === "function") {
      await target.enableCustomerServiceOnBackend();
    } else if (typeof target.enableCustomerServiceOnBackend === "function" && !effectiveDeviceId) {
      await target.enableCustomerServiceOnBackend();
    } else {
      await target.setCustomerServiceEnabled(true, effectiveDeviceId);
    }
  }

  async function handleActivateCs() {
    if (!activeShop) return;
    setActivateError(null);
    setActivatingCs(true);
    try {
      if (applyScope === "account" && typeof storeAdapter.setShopSettingDefault === "function") {
        try {
          await saveSettingGroup({
            group: GQL.ShopSettingGroup.CsAiEnabled,
            defaultInput: {
              group: GQL.ShopSettingGroup.CsAiEnabled,
              csAiEnabled: { enabled: true, releaseChatAssignment: false },
            },
            shopServicesInput: { enabled: true },
          });
          if (typeof storeAdapter.ensureShopAiRunner === "function") {
            for (const target of availableShops) {
              try {
                await storeAdapter.ensureShopAiRunner(target.id, "CUSTOMER_SERVICE");
              } catch {
                if (typeof target.enableCustomerServiceOnBackend === "function") {
                  await target.enableCustomerServiceOnBackend().catch(() => {});
                }
              }
            }
          } else {
            await enableSingleShopFallback(activeShop);
          }
        } catch (err) {
          if (hasUpgradeRequired(err)) {
            setUpgradePrompt(true);
            throw err;
          }
          await enableSingleShopFallback(activeShop);
        }
      } else {
        await enableSingleShopFallback(activeShop);
      }

      completeOnboardingMilestone("csQuickstartDone");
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
    onCompleted?.();
    onClose();
    openOnboardingAssistant("cs");
  }

  function handleConnectRealShop() {
    setDemoModeActive(false);
    setFirstRunModalDismissed(false);
    onClose();
  }

  function navigateAndClose(path: string) {
    if (path === "/commerce/customer-service/rules" && onOpenSettings) {
      onOpenSettings();
    } else {
      openPanelRoute(path);
    }
    onClose();
  }

  const savedBusinessPrompt = businessPrompt.trim() || csConfig?.businessPrompt?.trim() || "";
  const escalationChannelId = routeSnapshot.channelId || csConfig?.escalationChannelId?.trim() || "";
  const escalationRecipientId =
    routeSnapshot.recipientId || csConfig?.escalationRecipientId?.trim() || "";
  const hasEscalationConfigured = Boolean(escalationChannelId && escalationRecipientId);
  const isCsEnabled = Boolean(csConfig?.enabled);
  const selectedTriggersCount = countSelectedTriggers(escalationTriggers);

  const translationSummaryLabel =
    messageAutoTranslation === GQL.CustomerServiceMessageAutoTranslation.All
      ? t("onboardingCs.translationAll")
      : messageAutoTranslation === GQL.CustomerServiceMessageAutoTranslation.Escalated
        ? t("onboardingCs.translationEscalated")
        : t("onboardingCs.translationOff");

  const logisticsOn = pickupReminderEnabled || deliveryFailureReminderEnabled;
  const previewReplyText = aiAfterSaleDecisionsEnabled
    ? t("onboardingCs.previewReplyAutoWithPhoto")
    : escalationTriggers.damagedNeedsPhoto || ruleMeta.askPhotosFirst
      ? t("onboardingCs.previewReplyHumanWithPhoto")
      : t("onboardingCs.previewReplyHumanDirect");

  return (
    <TkModal
      isOpen={isOpen}
      onClose={onClose}
      title={t("onboardingCs.wizardTitle")}
      size="xl"
      padding="none"
      hideHeader
      className="cs-nux-modal"
      closeLabel={t("onboardingCs.closeWizard")}
    >
      <TkModalHeader
        data-testid="cs-quickstart-wizard"
        eyebrow={
          <GuidedBackButton
            label={t("onboardingAssistant.backToAssistantBtn")}
            data-testid="cs-guided-back-to-assistant"
            onClick={() => {
              onClose();
              openOnboardingAssistant(null);
            }}
          />
        }
        title={t("onboardingCs.wizardTitle")}
        description={t("onboardingCs.wizardSubtitle")}
        actions={
          <div className="cs-nux-badges">
            <TkBadge tone={isDemo || !activeShop ? "warning" : "info"} dot>
              {isDemo || !activeShop
                ? t("onboardingCs.demoBadge")
                : applyScope === "account"
                  ? t("onboardingCs.accountScopeBadge", { count: totalShopCount })
                  : t("onboardingCs.realShopBadge", { shopName: shopDisplayName })}
            </TkBadge>
            {!isDemo && activeShop && (
              <TkBadge tone="neutral">
                {t("onboardingCs.stepBadge", { current: step })}
              </TkBadge>
            )}
          </div>
        }
      />

      {!isDemo && activeShop && (
        <TkModalSteps
          label={t("onboardingCs.wizardTitle")}
          steps={wizardSteps}
          current={String(step)}
          onSelect={(id) => goToStep(Number(id) as WizardStep)}
        />
      )}

      <TkModalBody scroll>
        {isDemo || !activeShop ? (
          <TkPanel variant="subtle" padding="md">
            <div className="cs-nux-section" data-testid="cs-wizard-no-shop">
              <h3 className="cs-nux-panel-title">{t("onboardingCs.noRealShopTitle")}</h3>
              <p className="cs-nux-hint">{t("onboardingCs.noRealShopDesc")}</p>
            </div>
          </TkPanel>
        ) : (
          <div className="cs-nux-section">
            {upgradePrompt && (
              <TkAlert tone="warning">{t("onboardingCs.upgradeRequiredHint")}</TkAlert>
            )}

            {step === 1 && (
              <div className="cs-nux-section" data-testid="cs-wizard-step-1">
                <GuidedFocus
                  active={stepFocusIndex === 0}
                  label={t("onboardingCs.focusScope")}
                  placement="top"
                  autoScroll
                  coach={
                    stepFocusIndex === 0
                      ? makeCoach(
                          6,
                          0,
                          "onboardingCs.coachScopeTitle",
                          "onboardingCs.coachScopeDesc",
                        )
                      : undefined
                  }
                  className={stepFocusIndex === 0 ? "cs-nux-focus-slot" : undefined}
                >
                  <TkPanel variant="subtle" padding="sm">
                    <div className="cs-nux-section">
                      <div className="cs-nux-field">
                        <label className="cs-nux-field-label">
                          <strong>{t("onboardingCs.scopeSectionTitle")}</strong>
                        </label>
                        <TkSegmented
                          label={t("onboardingCs.scopeSectionTitle")}
                          value={applyScope}
                          onChange={(value) => handleScopeChange(value as WizardApplyScope)}
                          items={[
                            { id: "account", label: t("onboardingCs.scopeAccountLabel") },
                            { id: "shop", label: t("onboardingCs.scopeShopLabel") },
                          ]}
                        />
                        <p className="cs-nux-hint">
                          {applyScope === "account"
                            ? totalShopCount <= 1
                              ? t("onboardingCs.scopeAccountSingleHint")
                              : t("onboardingCs.scopeAccountMultiHint", { count: totalShopCount })
                            : t("onboardingCs.scopeShopHint")}
                        </p>
                      </div>

                      {applyScope === "shop" && availableShops.length > 1 && (
                        <TkChoiceSelect
                          label={t("onboardingCs.selectShopLabel")}
                          value={activeShop.id}
                          onChange={handleShopSelect}
                          options={shopOptions}
                        />
                      )}
                    </div>
                  </TkPanel>
                </GuidedFocus>

                <TkAlert tone="warning">{t("onboardingCs.officialReplyReminder")}</TkAlert>

                <div>
                  <TkButton
                    variant="ghost"
                    size="sm"
                    aria-expanded={platformNoteOpen}
                    aria-controls={platformNoteId}
                    leadingIcon={
                      platformNoteOpen ? (
                        <ChevronDown size={14} aria-hidden="true" />
                      ) : (
                        <ChevronRight size={14} aria-hidden="true" />
                      )
                    }
                    onClick={() => setPlatformNoteOpen((prev) => !prev)}
                  >
                    {t("onboardingCs.platformNoteTitle")}
                  </TkButton>
                  <TkCollapsible id={platformNoteId} open={platformNoteOpen}>
                    <TkAlert tone="info">
                      <ul className="cs-nux-note-list">
                        <li>{t("onboardingCs.platformNoteCovered1")}</li>
                        <li>{t("onboardingCs.platformNoteCovered2")}</li>
                        <li>{t("onboardingCs.platformNoteCovered3")}</li>
                        <li>{t("onboardingCs.platformNoteCovered4")}</li>
                        <li>{t("onboardingCs.platformNoteCovered5")}</li>
                        <li>{t("onboardingCs.platformNoteCovered6")}</li>
                      </ul>
                    </TkAlert>
                  </TkCollapsible>
                </div>

                <CsRuleTemplateBuilder
                  defaultCategory={ruleMeta.category}
                  defaultRefundCap={ruleMeta.refundCap}
                  defaultAskPhotosFirst={ruleMeta.askPhotosFirst}
                  defaultFreezeOnThreat={ruleMeta.freezeOnThreat}
                  applyMode="immediate"
                  activeGuidedField={activeRuleBuilderField}
                  guidedCoach={activeRuleBuilderCoach}
                  onApplyPrompt={(prompt, meta) => {
                    setRuleMeta(meta);
                    setBusinessPrompt(mergeEscalationTriggersIntoPrompt(prompt, escalationTriggers));
                  }}
                />

                <GuidedFocus
                  active={stepFocusIndex === 4}
                  label={t("onboardingCs.focusBusinessPrompt")}
                  placement="top"
                  autoScroll
                  coach={
                    stepFocusIndex === 4
                      ? makeCoach(
                          6,
                          4,
                          "onboardingCs.coachBusinessPromptTitle",
                          "onboardingCs.coachBusinessPromptDesc",
                        )
                      : undefined
                  }
                  className={stepFocusIndex === 4 ? "cs-nux-focus-slot" : undefined}
                >
                  <TkTextArea
                    label={t("onboardingCs.generatedPromptLabel")}
                    rows={6}
                    maxLength={BUSINESS_PROMPT_MAX_LENGTH}
                    showCount
                    placeholder={t("onboardingCs.promptPlaceholder")}
                    value={businessPrompt}
                    onChange={(event) => setBusinessPrompt(event.target.value)}
                  />
                </GuidedFocus>

                <GuidedFocus
                  active={stepFocusIndex === 5}
                  label={t("onboardingCs.focusAfterSale")}
                  placement="top"
                  autoScroll
                  coach={
                    stepFocusIndex === 5
                      ? makeCoach(
                          6,
                          5,
                          "onboardingCs.coachAfterSaleTitle",
                          "onboardingCs.coachAfterSaleDesc",
                        )
                      : undefined
                  }
                  className={stepFocusIndex === 5 ? "cs-nux-focus-slot" : undefined}
                >
                  <TkPanel variant="subtle" padding="md">
                    <div className="cs-nux-section">
                      <h3 className="cs-nux-panel-title">
                        {t("onboardingCs.afterSaleSectionTitle")}
                      </h3>
                      <TkSwitch
                        label={t("onboardingCs.aiAfterSaleSwitchLabel")}
                        description={
                          aiAfterSaleDecisionsEnabled
                            ? t("onboardingCs.aiAfterSaleSwitchOnHint")
                            : t("onboardingCs.aiAfterSaleSwitchOffHint")
                        }
                        checked={aiAfterSaleDecisionsEnabled}
                        onChange={(checked) => {
                          setAiAfterSaleDecisionsEnabled(checked);
                          setSaveError(null);
                        }}
                      />

                      <div className="cs-nux-field">
                        <span className="cs-nux-field-label">
                          <strong>{t("onboardingCs.afterSalePresetsLabel")}</strong>
                        </span>
                        <div className="cs-nux-preset-row">
                          <TkButton
                            variant="secondary"
                            size="sm"
                            onClick={() => {
                              setAfterSaleRules(t("onboardingCs.afterSalePresetConservativeText"));
                              setSaveError(null);
                            }}
                          >
                            {t("onboardingCs.afterSalePresetConservativeLabel")}
                          </TkButton>
                          <TkButton
                            variant="secondary"
                            size="sm"
                            onClick={() => {
                              setAfterSaleRules(t("onboardingCs.afterSalePresetStandard7dText"));
                              setSaveError(null);
                            }}
                          >
                            {t("onboardingCs.afterSalePresetStandard7dLabel")}
                          </TkButton>
                          <TkButton
                            variant="secondary"
                            size="sm"
                            onClick={() => {
                              setAfterSaleRules(t("onboardingCs.afterSalePresetDamagedText"));
                              setSaveError(null);
                            }}
                          >
                            {t("onboardingCs.afterSalePresetDamagedLabel")}
                          </TkButton>
                        </div>
                      </div>

                      <TkTextArea
                        label={t("onboardingCs.afterSaleRulesLabel")}
                        rows={4}
                        maxLength={AFTER_SALE_RULES_MAX_LENGTH}
                        showCount
                        placeholder={t("onboardingCs.afterSaleRulesPlaceholder")}
                        value={afterSaleRules}
                        onChange={(event) => {
                          setAfterSaleRules(event.target.value);
                          setSaveError(null);
                        }}
                      />
                    </div>
                  </TkPanel>
                </GuidedFocus>

                {saveError && <TkAlert tone="danger">{saveError}</TkAlert>}
              </div>
            )}

            {step === 2 && (
              <>
                <WizardEscalationStep
                  key={escalationRefreshKey}
                  shopId={activeShop.id}
                  canOpenChannels={canOpenChannels}
                  triggers={escalationTriggers}
                  activeFocusIndex={stepFocusIndex}
                  triggersCoach={makeCoach(
                    2,
                    0,
                    "onboardingCs.coachEscalationTriggersTitle",
                    "onboardingCs.coachEscalationTriggersDesc",
                  )}
                  channelCoach={makeCoach(
                    2,
                    1,
                    "onboardingCs.coachEscalationChannelTitle",
                    "onboardingCs.coachEscalationChannelDesc",
                  )}
                  onToggleTrigger={handleToggleTrigger}
                  onOpenChannels={onOpenChannels}
                  onRefresh={() => {
                    if (typeof storeAdapter.fetchChannelAccounts === "function") {
                      void storeAdapter.fetchChannelAccounts().catch(() => {});
                    }
                    setEscalationRefreshKey((k) => k + 1);
                  }}
                  onUpgradePromptChange={setUpgradePrompt}
                  onRouteSnapshotChange={setRouteSnapshot}
                />
                {saveError && <TkAlert tone="danger">{saveError}</TkAlert>}
              </>
            )}

            {step === 3 && (
              <div className="cs-nux-section" data-testid="cs-wizard-step-3">
                <TkPanel variant="subtle" padding="md">
                  <div className="cs-nux-section">
                    <h3 className="cs-nux-panel-title">{t("onboardingCs.boostersSectionTitle")}</h3>

                    <div className="cs-nux-switches-stack">
                      <GuidedFocus
                        active={stepFocusIndex === 0}
                        label={t("onboardingCs.focusLogistics")}
                        placement="top"
                        autoScroll
                        coach={
                          stepFocusIndex === 0
                            ? makeCoach(
                                4,
                                0,
                                "onboardingCs.coachLogisticsTitle",
                                "onboardingCs.coachLogisticsDesc",
                              )
                            : undefined
                        }
                        className={stepFocusIndex === 0 ? "cs-nux-focus-slot" : undefined}
                      >
                        <TkPanel variant="subtle" padding="sm">
                          <div className="cs-nux-section">
                            <strong>{t("onboardingCs.logisticsCardTitle")}</strong>
                            <TkSwitch
                              label={t("onboardingCs.pickupReminderLabel")}
                              description={t("onboardingCs.pickupReminderDesc")}
                              checked={pickupReminderEnabled}
                              onChange={setPickupReminderEnabled}
                            />
                            <TkSwitch
                              label={t("onboardingCs.deliveryFailureReminderLabel")}
                              description={t("onboardingCs.deliveryFailureReminderDesc")}
                              checked={deliveryFailureReminderEnabled}
                              onChange={setDeliveryFailureReminderEnabled}
                            />
                          </div>
                        </TkPanel>
                      </GuidedFocus>

                      <GuidedFocus
                        active={stepFocusIndex === 1}
                        label={t("onboardingCs.focusBadReview")}
                        placement="top"
                        autoScroll
                        coach={
                          stepFocusIndex === 1
                            ? makeCoach(
                                4,
                                1,
                                "onboardingCs.coachBadReviewTitle",
                                "onboardingCs.coachBadReviewDesc",
                              )
                            : undefined
                        }
                        className={stepFocusIndex === 1 ? "cs-nux-focus-slot" : undefined}
                      >
                        <TkPanel variant="subtle" padding="sm">
                          <div className="cs-nux-section">
                            <strong>{t("onboardingCs.badReviewCardTitle")}</strong>
                            <TkSwitch
                              label={t("onboardingCs.badReviewSwitchLabel")}
                              description={t("onboardingCs.badReviewSwitchDesc")}
                              checked={badReviewFollowUpEnabled}
                              onChange={setBadReviewFollowUpEnabled}
                            />
                          </div>
                        </TkPanel>
                      </GuidedFocus>

                      <GuidedFocus
                        active={stepFocusIndex === 2}
                        label={t("onboardingCs.focusTranslation")}
                        placement="top"
                        autoScroll
                        coach={
                          stepFocusIndex === 2
                            ? makeCoach(
                                4,
                                2,
                                "onboardingCs.coachTranslationTitle",
                                "onboardingCs.coachTranslationDesc",
                              )
                            : undefined
                        }
                        className={stepFocusIndex === 2 ? "cs-nux-focus-slot" : undefined}
                      >
                        <TkPanel variant="subtle" padding="sm">
                          <div className="cs-nux-section">
                            <strong>{t("onboardingCs.translationCardTitle")}</strong>
                            <p className="cs-nux-hint">{t("onboardingCs.translationCardDesc")}</p>
                            <TkSegmented
                              label={t("onboardingCs.translationCardTitle")}
                              value={messageAutoTranslation}
                              onChange={(value) =>
                                setMessageAutoTranslation(
                                  value as GQL.CustomerServiceMessageAutoTranslation,
                                )
                              }
                              items={[
                                {
                                  id: GQL.CustomerServiceMessageAutoTranslation.Off,
                                  label: t("onboardingCs.translationOff"),
                                },
                                {
                                  id: GQL.CustomerServiceMessageAutoTranslation.Escalated,
                                  label: t("onboardingCs.translationEscalated"),
                                },
                                {
                                  id: GQL.CustomerServiceMessageAutoTranslation.All,
                                  label: t("onboardingCs.translationAll"),
                                },
                              ]}
                            />
                          </div>
                        </TkPanel>
                      </GuidedFocus>
                    </div>

                    <TkText as="p" tone="muted" size="supporting">
                      {t("onboardingCs.unpaidReminderNote")}
                    </TkText>
                  </div>
                </TkPanel>

                <GuidedFocus
                  active={stepFocusIndex === 3}
                  label={t("onboardingCs.focusKnowledge")}
                  placement="top"
                  autoScroll
                  coach={
                    stepFocusIndex === 3
                      ? makeCoach(
                          4,
                          3,
                          "onboardingCs.coachKnowledgeTitle",
                          "onboardingCs.coachKnowledgeDesc",
                        )
                      : undefined
                  }
                  className={stepFocusIndex === 3 ? "cs-nux-focus-slot" : undefined}
                >
                  <TkPanel variant="subtle" padding="md">
                    <div className="cs-nux-section">
                      <div className="cs-nux-panel-head">
                        <h3 className="cs-nux-panel-title">
                          {t("onboardingCs.knowledgeCardTitle")}
                        </h3>
                        <TkButton
                          variant="secondary"
                          size="sm"
                          onClick={() => {
                            setPendingReturnWizard({
                              target: "cs",
                              step: 3,
                              returnPath: "/commerce/customer-service/conversations",
                            });
                            navigateAndClose("/commerce/product-knowledge");
                          }}
                        >
                          {t("onboardingCs.openKnowledgeBtn")}
                        </TkButton>
                      </div>
                      <p className="cs-nux-hint">{t("onboardingCs.knowledgeCardDesc")}</p>
                    </div>
                  </TkPanel>
                </GuidedFocus>

                {saveError && <TkAlert tone="danger">{saveError}</TkAlert>}
              </div>
            )}

            {step === 4 && (
              <div className="cs-nux-section" data-testid="cs-wizard-step-4">
                <GuidedFocus
                  active={stepFocusIndex === 0}
                  label={t("onboardingCs.focusPreview")}
                  placement="top"
                  autoScroll
                  coach={
                    stepFocusIndex === 0
                      ? makeCoach(
                          2,
                          0,
                          "onboardingCs.coachPreviewTitle",
                          "onboardingCs.coachPreviewDesc",
                        )
                      : undefined
                  }
                  className={stepFocusIndex === 0 ? "cs-nux-focus-slot" : undefined}
                >
                  <TkPanel variant="subtle" padding="md">
                    <div className="cs-nux-section">
                      <h3 className="cs-nux-panel-title">{t("onboardingCs.previewCardTitle")}</h3>
                      <div className="cs-nux-flow-list">
                        <div className="cs-nux-flow-item">
                          <strong>{t("onboardingCs.previewBuyerLabel")}：</strong>
                          <span>{t("onboardingCs.previewBuyerSample")}</span>
                        </div>
                        <div className="cs-nux-flow-item">
                          <strong>{t("onboardingCs.previewAiLabel")}：</strong>
                          <span>{previewReplyText}</span>
                        </div>
                      </div>
                      <TkAlert tone="info">{t("onboardingCs.previewReassurance")}</TkAlert>
                    </div>
                  </TkPanel>
                </GuidedFocus>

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
                          <strong>{t("onboardingCs.checklistScopeLabel")}</strong>
                          <span>
                            {applyScope === "account"
                              ? t("onboardingCs.checklistScopeAccount", { count: totalShopCount })
                              : t("onboardingCs.checklistScopeShop", { shopName: shopDisplayName })}
                          </span>
                        </div>
                        <TkBadge tone="success" dot>
                          OK
                        </TkBadge>
                      </li>

                      <li className="cs-nux-checklist-item">
                        <div className="cs-nux-checklist-copy">
                          <strong>{t("onboardingCs.checklistRunnerLabel")}</strong>
                          <span>{t("onboardingCs.checklistRunnerCloud")}</span>
                        </div>
                        <TkBadge tone="info" dot>
                          24/7
                        </TkBadge>
                      </li>

                      <li className="cs-nux-checklist-item">
                        <div className="cs-nux-checklist-copy">
                          <strong>{t("onboardingCs.checklistPromptLabel")}</strong>
                          <span>
                            {savedBusinessPrompt
                              ? t("onboardingCs.checklistPromptDone", {
                                  count: savedBusinessPrompt.length,
                                  afterSaleMode: aiAfterSaleDecisionsEnabled
                                    ? t("onboardingCs.checklistAfterSaleSummaryAuto")
                                    : t("onboardingCs.checklistAfterSaleSummaryHuman"),
                                })
                              : t("onboardingCs.checklistPromptMissing")}
                          </span>
                        </div>
                        <div className="cs-nux-checklist-right">
                          <TkBadge tone={savedBusinessPrompt ? "success" : "warning"} dot>
                            {savedBusinessPrompt ? "OK" : "!"}
                          </TkBadge>
                          <TkButton variant="ghost" size="sm" onClick={() => goToStep(1)}>
                            {t("onboardingCs.checklistFixBtn")}
                          </TkButton>
                        </div>
                      </li>

                      <li className="cs-nux-checklist-item">
                        <div className="cs-nux-checklist-copy">
                          <strong>{t("onboardingCs.checklistEscalationLabel")}</strong>
                          <span>
                            {hasEscalationConfigured
                              ? t("onboardingCs.checklistEscalationWithChannel", {
                                  count: selectedTriggersCount,
                                  channel: escalationChannelId,
                                  recipient: escalationRecipientId,
                                })
                              : t("onboardingCs.checklistEscalationInboxOnly", {
                                  count: selectedTriggersCount,
                                })}
                          </span>
                        </div>
                        <div className="cs-nux-checklist-right">
                          <TkBadge tone="success" dot>
                            OK
                          </TkBadge>
                          <TkButton variant="ghost" size="sm" onClick={() => goToStep(2)}>
                            {t("onboardingCs.checklistFixBtn")}
                          </TkButton>
                        </div>
                      </li>

                      <li className="cs-nux-checklist-item">
                        <div className="cs-nux-checklist-copy">
                          <strong>{t("onboardingCs.checklistBoostersLabel")}</strong>
                          <span>
                            {t("onboardingCs.checklistBoostersSummary", {
                              logistics: logisticsOn
                                ? t("onboardingCs.checklistEnabled")
                                : t("onboardingCs.checklistDisabled"),
                              badReview: badReviewFollowUpEnabled
                                ? t("onboardingCs.checklistEnabled")
                                : t("onboardingCs.checklistDisabled"),
                              translation: translationSummaryLabel,
                            })}
                          </span>
                        </div>
                        <div className="cs-nux-checklist-right">
                          <TkBadge tone="neutral" dot>
                            OK
                          </TkBadge>
                          <TkButton variant="ghost" size="sm" onClick={() => goToStep(3)}>
                            {t("onboardingCs.checklistFixBtn")}
                          </TkButton>
                        </div>
                      </li>
                    </ul>

                    {supportsDesktopBridge && (
                      <div className="cs-nux-footnote">
                        <div>
                          <TkButton
                            variant="ghost"
                            size="sm"
                            aria-expanded={desktopFootnoteOpen}
                            aria-controls={desktopFootnoteId}
                            leadingIcon={
                              desktopFootnoteOpen ? (
                                <ChevronDown size={14} aria-hidden="true" />
                              ) : (
                                <ChevronRight size={14} aria-hidden="true" />
                              )
                            }
                            onClick={() => setDesktopFootnoteOpen((prev) => !prev)}
                          >
                            {t("onboardingCs.desktopDeviceToggle")}
                          </TkButton>
                        </div>
                        <TkCollapsible id={desktopFootnoteId} open={desktopFootnoteOpen}>
                          <TkPanel variant="subtle" padding="sm">
                            <div className="cs-nux-section">
                              <div className="cs-nux-panel-head">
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
                                {!effectiveDeviceId ? (
                                  <span className="cs-nux-hint">
                                    {t("onboardingCs.deviceIdLoading")}
                                  </span>
                                ) : isBoundToThisDevice ? (
                                  <TkButton
                                    variant="secondary"
                                    size="sm"
                                    loading={isBindBusy}
                                    onClick={() => void handleUnbindDevice()}
                                  >
                                    {t("onboardingCs.deviceUnbindBtn")}
                                  </TkButton>
                                ) : (
                                  <TkButton
                                    variant="secondary"
                                    size="sm"
                                    loading={isBindBusy}
                                    onClick={() => void handleBindThisDevice()}
                                  >
                                    {isBoundToOtherDevice
                                      ? t("onboardingCs.deviceSwitchBtn")
                                      : t("onboardingCs.deviceBindBtn")}
                                  </TkButton>
                                )}
                              </div>

                              {isBindConflictOpen && (
                                <div
                                  className="cs-nux-conflict-box"
                                  data-testid="cs-device-conflict-box"
                                >
                                  <strong>{t("onboardingCs.deviceConflictTitle")}</strong>
                                  <p className="cs-nux-hint">
                                    {t("onboardingCs.deviceConflictDesc")}
                                  </p>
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
                        </TkCollapsible>
                      </div>
                    )}
                  </div>
                </TkPanel>

                <GuidedFocus
                  active={stepFocusIndex === 1}
                  label={t("onboardingCs.focusPostSetupGuide")}
                  placement="top"
                  autoScroll
                  coach={
                    stepFocusIndex === 1
                      ? makeCoach(
                          2,
                          1,
                          "onboardingCs.coachPostSetupGuideTitle",
                          "onboardingCs.coachPostSetupGuideDesc",
                        )
                      : undefined
                  }
                  className={stepFocusIndex === 1 ? "cs-nux-focus-slot" : undefined}
                >
                  <TkPanel variant="subtle" padding="md" data-testid="cs-wizard-post-setup-guide">
                    <div className="cs-nux-section">
                      <div className="cs-nux-panel-head">
                        <h3 className="cs-nux-panel-title">{t("onboardingCs.postSetupTitle")}</h3>
                        <TkBadge tone="accent">{t("onboardingCs.postSetupAllSettingsBadge")}</TkBadge>
                      </div>
                      <p className="cs-nux-hint">{t("onboardingCs.postSetupIntro")}</p>

                      <ul className="cs-nux-checklist">
                        <li className="cs-nux-checklist-item" data-testid="cs-post-setup-rules">
                          <div className="cs-nux-checklist-copy">
                            <strong>{t("onboardingCs.postSetupRulesTitle")}</strong>
                            <span>{t("onboardingCs.postSetupRulesDesc")}</span>
                          </div>
                          <div className="cs-nux-checklist-right">
                            <TkButton
                              variant="secondary"
                              size="sm"
                              onClick={() => navigateAndClose("/commerce/customer-service/rules")}
                            >
                              {t("onboardingCs.linkRulesBtn")}
                            </TkButton>
                          </div>
                        </li>

                        <li className="cs-nux-checklist-item" data-testid="cs-post-setup-knowledge">
                          <div className="cs-nux-checklist-copy">
                            <strong>{t("onboardingCs.postSetupKnowledgeTitle")}</strong>
                            <span>{t("onboardingCs.postSetupKnowledgeDesc")}</span>
                          </div>
                          <div className="cs-nux-checklist-right">
                            <TkButton
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setPendingReturnWizard({
                                  target: "cs",
                                  step: 4,
                                  returnPath: "/commerce/customer-service/conversations",
                                });
                                navigateAndClose("/commerce/product-knowledge");
                              }}
                            >
                              {t("onboardingCs.linkKnowledgeBtn")}
                            </TkButton>
                          </div>
                        </li>

                        <li className="cs-nux-checklist-item" data-testid="cs-post-setup-workspace">
                          <div className="cs-nux-checklist-copy">
                            <strong>{t("onboardingCs.postSetupWorkspaceTitle")}</strong>
                            <span>{t("onboardingCs.postSetupWorkspaceDesc")}</span>
                          </div>
                          <div className="cs-nux-links-row">
                            <TkButton
                              variant="ghost"
                              size="sm"
                              onClick={() =>
                                navigateAndClose("/commerce/customer-service/conversations")
                              }
                            >
                              {t("onboardingCs.linkConversationsBtn")}
                            </TkButton>
                            <TkButton
                              variant="ghost"
                              size="sm"
                              onClick={() =>
                                navigateAndClose("/commerce/customer-service/after-sales")
                              }
                            >
                              {t("onboardingCs.linkAfterSalesBtn")}
                            </TkButton>
                            <TkButton
                              variant="ghost"
                              size="sm"
                              onClick={() =>
                                navigateAndClose("/commerce/customer-service/bad-reviews")
                              }
                            >
                              {t("onboardingCs.linkBadReviewsBtn")}
                            </TkButton>
                          </div>
                        </li>
                      </ul>
                    </div>
                  </TkPanel>
                </GuidedFocus>

                {activateError && <TkAlert tone="danger">{activateError}</TkAlert>}
              </div>
            )}
          </div>
        )}
      </TkModalBody>

      <TkModalFooter
        actions={
          isDemo || !activeShop ? undefined : step === 2 ? (
            <TkButton variant="ghost" onClick={() => goToStep(1)}>
              {t("onboardingCs.backStep")}
            </TkButton>
          ) : step === 3 ? (
            <TkButton variant="ghost" onClick={() => goToStep(2)}>
              {t("onboardingCs.backStep")}
            </TkButton>
          ) : step === 4 ? (
            <TkButton variant="ghost" onClick={() => goToStep(3)}>
              {t("onboardingCs.backStep")}
            </TkButton>
          ) : undefined
        }
        primary={
          isDemo || !activeShop ? (
            <div className="cs-nux-footer-end">
              <TkButton variant="ghost" onClick={onClose}>
                {t("onboardingCs.closeWizard")}
              </TkButton>
              <TkButton variant="primary" onClick={handleConnectRealShop}>
                {t("onboardingCs.connectRealShopBtn")}
              </TkButton>
            </div>
          ) : step === 1 ? (
            <GuidedFocus
              active={stepFocusIndex >= 6 && Boolean(businessPrompt.trim())}
              label={t("onboardingAssistant.coachCsStep2Next")}
              placement="top"
              align="end"
              inline
            >
              <TkButton
                variant="primary"
                loading={savingStep}
                onClick={() => void handleSaveStep1AndNext()}
              >
                {savingStep ? t("onboardingCs.savingPrompt") : t("onboardingCs.saveAndNext")}
              </TkButton>
            </GuidedFocus>
          ) : step === 2 ? (
            <div className="cs-nux-footer-end">
              {!hasEscalationConfigured && (
                <GuidedFocus
                  active={stepFocusIndex >= 2 && !hasEscalationConfigured}
                  label={t("onboardingAssistant.coachCsStep3Escalation")}
                  placement="top"
                  align="end"
                  inline
                >
                  <TkButton
                    variant="secondary"
                    loading={savingStep}
                    onClick={() => void handleSaveStep2AndNext()}
                  >
                    {t("onboardingCs.skipEscalationBtn")}
                  </TkButton>
                </GuidedFocus>
              )}
              <GuidedFocus
                active={stepFocusIndex >= 2 && hasEscalationConfigured}
                label={t("onboardingAssistant.coachCsStep3Next")}
                placement="top"
                align="end"
                inline
              >
                <TkButton
                  variant="primary"
                  loading={savingStep}
                  onClick={() => void handleSaveStep2AndNext()}
                >
                  {t("onboardingCs.step2NextBtn")}
                </TkButton>
              </GuidedFocus>
            </div>
          ) : step === 3 ? (
            <GuidedFocus
              active={stepFocusIndex >= 4}
              label={t("onboardingCs.focusStep3Next")}
              placement="top"
              align="end"
              inline
            >
              <TkButton
                variant="primary"
                loading={savingStep}
                onClick={() => void handleSaveStep3AndNext()}
              >
                {t("onboardingCs.step3NextBtn")}
              </TkButton>
            </GuidedFocus>
          ) : (
            <div className="cs-nux-footer-end">
              <TkButton
                variant="ghost"
                onClick={() => navigateAndClose("/commerce/customer-service/rules")}
              >
                {t("onboardingCs.openAdvancedSettingsBtn")}
              </TkButton>
              <TkButton variant="secondary" onClick={onClose}>
                {t("onboardingCs.viewConversationsBtn")}
              </TkButton>
              {isCsEnabled ? (
                <TkButton variant="primary" onClick={handleFinishAlreadyEnabled}>
                  {t("onboardingCs.finishAndViewBtn")}
                </TkButton>
              ) : (
                <GuidedFocus
                  active={stepFocusIndex >= 2 && !isCsEnabled}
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
          )
        }
      />
    </TkModal>
  );
});
