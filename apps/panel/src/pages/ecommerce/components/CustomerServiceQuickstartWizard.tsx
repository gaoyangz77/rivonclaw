import { useEffect, useMemo, useRef, useState } from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import { Inbox, MessageCircle, Store } from "lucide-react";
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
import { GuidedBackButton } from "../../../components/onboarding/GuidedCoach.js";
import { useEntityStore } from "../../../store/EntityStoreProvider.js";
import { useDeviceBinding } from "../../../components/affiliate-team/hooks/useDeviceBinding.js";
import { useEscalation } from "../hooks/useEscalation.js";
import { hasUpgradeRequired } from "../ecommerce-utils.js";
import { PlanRefusalAlert, isPlanRefusal } from "../../../components/billing/PlanNotices.js";
import { PlanFeatureLockLine, PlanGatedSwitch } from "../../../components/billing/PlanPausedNotices.js";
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
  TkActionCard,
  TkAlert,
  TkBadge,
  TkButton,
  TkCheckbox,
  TkChoiceSelect,
  TkCluster,
  TkDisclosure,
  TkEmptyState,
  TkFormGroup,
  TkFormRow,
  TkFormStack,
  TkGuidedFocus,
  TkItemList,
  TkItemListRow,
  TkList,
  TkLoadingState,
  TkModal,
  TkModalBody,
  TkModalFooter,
  TkModalHeader,
  TkModalPanes,
  TkRecipientPreview,
  TkSegmentedField,
  TkStepIntro,
  TkStepRail,
  TkSwitch,
  TkText,
  TkTextArea,
  type TkGuidedCoachProps,
  type TkStepRailItem,
} from "../../../components/design-system/index.js";
import "./CustomerServiceQuickstartWizard.css";

export { synthesizeBusinessPrompt, type CategoryKey, type RefundCapKey };

export type WizardStep = 1 | 2 | 3 | 4;
export type WizardApplyScope = "account" | "shop";

const BUSINESS_PROMPT_MAX_LENGTH = 10_000;
const AFTER_SALE_RULES_MAX_LENGTH = 10_000;

/** Who decides each kind of refund and return request (the three kinds of CS_AFTER_SALE). */
type AfterSaleModes = {
  cancellation: GQL.CsAfterSaleDecisionMode;
  returnOrReplacement: GQL.CsAfterSaleDecisionMode;
  refundOnly: GQL.CsAfterSaleDecisionMode;
};

const uniformAfterSaleModes = (mode: GQL.CsAfterSaleDecisionMode): AfterSaleModes => ({
  cancellation: mode,
  returnOrReplacement: mode,
  refundOnly: mode,
});

const modesOf = (modes: AfterSaleModes): AfterSaleModes => ({
  cancellation: modes.cancellation,
  returnOrReplacement: modes.returnOrReplacement,
  refundOnly: modes.refundOnly,
});

const isAiDecides = (mode: GQL.CsAfterSaleDecisionMode) => mode === GQL.CsAfterSaleDecisionMode.AiDecides;

export interface QuickstartCustomerServiceUpdateInput {
  enabled?: boolean;
  businessPrompt?: string | null;
  afterSaleRules?: string | null;
  afterSaleDecisionModes?: AfterSaleModes;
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
      afterSaleDecisionModes?: AfterSaleModes | null;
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
  setCustomerServiceEnabled: (
    enabled: boolean,
    currentDeviceId?: string | null,
  ) => Promise<unknown>;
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
    csAfterSale?: { revision?: number; value?: { rules?: string; modes?: AfterSaleModes } } | null;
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
  triggersCoach: TkGuidedCoachProps;
  channelCoach: TkGuidedCoachProps;
  onToggleTrigger: (key: keyof CsEscalationTriggers, checked: boolean) => void;
  onOpenChannels?: () => void;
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
  // A person without channels is not offered them; a stored route stays visible to be cleared.
  const offersChannels = canOpenChannels || Boolean(escalation.draftEscalationChannel);
  const refreshButton = (
    <TkButton variant="ghost" size="sm" onClick={escalation.refreshChannels}>
      {t("onboardingCs.refreshChannelsBtn")}
    </TkButton>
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

  const externalStatus = escalation.savingEscalation ? (
    <TkBadge tone="info" dot>
      {t("onboardingCs.escalationSavingBadge")}
    </TkBadge>
  ) : isConfigured ? (
    <TkBadge tone="success" dot>
      {t("onboardingCs.escalationSavedBadge")}
    </TkBadge>
  ) : undefined;

  const channelPicker = hasAvailableChannels ? (
    <>
      <TkFormRow>
        <TkChoiceSelect
          label={t("onboardingCs.escalationChannelLabel")}
          value={escalation.draftEscalationChannel}
          onChange={(value) => void escalation.handleDraftEscalationChannelChange(value)}
          options={escalation.escalationChannelSelectOptions}
          disabled={escalation.savingEscalation}
          width="md"
        />
        <TkChoiceSelect
          label={t("onboardingCs.escalationRecipientLabel")}
          value={escalation.draftEscalationRecipient}
          onChange={(value) => void escalation.handleEscalationRecipientChange(value)}
          options={escalation.escalationRecipientOptions}
          hint={escalation.noRecipients ? t("backendChannels.picker.noRecipients") : undefined}
          disabled={escalation.savingEscalation || !escalation.draftEscalationChannel}
          width="md"
        />
      </TkFormRow>
      {escalation.channelsError && (
        <TkAlert tone="warning" actions={refreshButton}>
          {escalation.channelsError}
        </TkAlert>
      )}
      <TkCluster>
        {escalation.noRecipients && refreshButton}
        <TkText tone="muted" size="supporting">
          {t("onboardingCs.escalationHint")}
        </TkText>
      </TkCluster>
    </>
  ) : escalation.loadingChannels ? (
    <TkLoadingState size="inline" label={t("common.loading")} />
  ) : escalation.channelsError ? (
    <TkAlert tone="warning" actions={refreshButton}>
      {escalation.channelsError}
    </TkAlert>
  ) : (
    <>
      <TkEmptyState
        size="compact"
        headingLevel={4}
        icon={<MessageCircle size={20} aria-hidden="true" />}
        title={t("onboardingCs.noConnectedChannels")}
        description={
          canOpenChannels && onOpenChannels
            ? t("onboardingCs.noConnectedChannelsHint")
            : `${t("onboardingCs.noConnectedChannelsHint")} ${t("onboardingCs.channelsUnavailableHint")}`
        }
      />
      <TkCluster>
        {canOpenChannels && onOpenChannels ? (
          <TkButton variant="primary" size="sm" onClick={handleConnectChannelsClick}>
            {t("onboardingCs.openChannelsBtn")}
          </TkButton>
        ) : null}
        {refreshButton}
      </TkCluster>
    </>
  );

  return (
    <TkFormStack data-testid="cs-wizard-step-2">
      <TkStepIntro title={t("onboardingCs.stepTab2")}>{t("onboardingCs.stepIntro2")}</TkStepIntro>

      <TkGuidedFocus
        active={triggersFocused}
        label={t("onboardingCs.focusEscalationTriggers")}
        placement="top"
        autoScroll
        coach={triggersFocused ? triggersCoach : undefined}
        className={triggersFocused ? "cs-nux-focus-group" : undefined}
      >
        <TkFormGroup
          title={t("onboardingCs.escalationTriggersTitle")}
          description={t("onboardingCs.escalationTriggersHint")}
          divider={false}
        >
          <TkFormStack gap="sm">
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
          </TkFormStack>
        </TkFormGroup>
      </TkGuidedFocus>

      <TkGuidedFocus
        active={channelFocused}
        label={t("onboardingCs.focusEscalationChannel")}
        placement="top"
        autoScroll
        coach={channelFocused ? channelCoach : undefined}
        className={channelFocused ? "cs-nux-focus-group" : undefined}
      >
        <TkFormGroup title={t("onboardingCs.escalationDestinationTitle")}>
          <TkActionCard
            headingLevel={4}
            state="done"
            icon={<Inbox size={18} aria-hidden="true" />}
            title={t("onboardingCs.builtinInboxTitle")}
            description={t("onboardingCs.builtinInboxDesc")}
            status={
              <TkBadge tone="success" dot>
                {t("onboardingCs.builtinInboxBadge")}
              </TkBadge>
            }
          />
          {offersChannels && (
            <TkActionCard
              headingLevel={4}
              icon={<MessageCircle size={18} aria-hidden="true" />}
              title={t("onboardingCs.externalPushTitle")}
              description={t("onboardingCs.externalPushDesc")}
              status={externalStatus}
              body={
                <>
                  <TkList ordered>
                    <li>{t("onboardingCs.escalationFlowStep1")}</li>
                    <li>{t("onboardingCs.escalationFlowStep2")}</li>
                    <li>{t("onboardingCs.escalationFlowStep3")}</li>
                  </TkList>
                  {channelPicker}
                </>
              }
            />
          )}
        </TkFormGroup>
      </TkGuidedFocus>
    </TkFormStack>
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
  // Steps saved by "Save & continue" in this session, plus the steps before the one the wizard
  // opened on (a return from the channels page). Only the step rail's "done" mark reads it.
  const [savedSteps, setSavedSteps] = useState<readonly number[]>([]);

  const [applyScope, setApplyScope] = useState<WizardApplyScope>("account");
  const [selectedShopId, setSelectedShopId] = useState<string | null>(shop?.id ?? null);
  const [platformNoteOpen, setPlatformNoteOpen] = useState(false);
  const [desktopFootnoteOpen, setDesktopFootnoteOpen] = useState(false);
  const [localBindBusy, setLocalBindBusy] = useState(false);
  const [localBindConflict, setLocalBindConflict] = useState(false);
  const [upgradePrompt, setUpgradePrompt] = useState(false);
  // The plan refusal of the step-3 save, kept as the failed request's error so the notice can name
  // the feature group; it is a plain error object, never an MST node.
  const [planRefusal, setPlanRefusal] = useState<unknown>(null);

  const [ruleMeta, setRuleMeta] = useState<CsRuleTemplateMeta>({
    category: "general",
    refundCap: "zero",
    askPhotosFirst: true,
    freezeOnThreat: true,
  });
  const [businessPrompt, setBusinessPrompt] = useState("");
  const [afterSaleRules, setAfterSaleRules] = useState("");
  // Kept whole so a mixed setting made on the rules page survives the wizard; only the switch replaces it.
  const [afterSaleModes, setAfterSaleModes] = useState<AfterSaleModes>(
    uniformAfterSaleModes(GQL.CsAfterSaleDecisionMode.HumanApproval),
  );
  // The switch reads "on" only when the AI decides every kind.
  const aiAfterSaleDecisionsEnabled = Object.values(afterSaleModes).every(isAiDecides);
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

  const [routeSnapshot, setRouteSnapshot] = useState<{ channelId: string; recipientId: string }>({
    channelId: "",
    recipientId: "",
  });

  const [activatingCs, setActivatingCs] = useState(false);
  const [activateError, setActivateError] = useState<string | null>(null);

  const wasOpenRef = useRef(false);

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

  function hydrateDraftsFromSource(
    targetShop: QuickstartShopHandle | null,
    scope: WizardApplyScope,
  ) {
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

    const savedAfterSale =
      defaults?.csAfterSale && (defaults.csAfterSale.revision ?? 0) > 0 ? defaults.csAfterSale.value : undefined;
    setAfterSaleRules((savedAfterSale?.rules?.trim() || cs?.afterSaleRules?.trim()) ?? "");
    setAfterSaleModes(
      modesOf(
        savedAfterSale?.modes ?? cs?.afterSaleDecisionModes ?? uniformAfterSaleModes(GQL.CsAfterSaleDecisionMode.HumanApproval),
      ),
    );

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
        Boolean(
          cs?.reviewOptimization?.enabled && cs.reviewOptimization.badReviewReachout?.enabled,
        ),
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
    const openingStep = normalizeWizardStep(consumedStep);
    setStep(openingStep);
    setSavedSteps(Array.from({ length: openingStep - 1 }, (_, index) => index + 1));
    setStepFocusIndex(0);
    setApplyScope("account");
    setPlatformNoteOpen(false);
    setDesktopFootnoteOpen(false);
    setSaveError(null);
    setActivateError(null);
    setUpgradePrompt(false);
    setPlanRefusal(null);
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

  function markStepSaved(savedStep: WizardStep) {
    setSavedSteps((previous) =>
      previous.includes(savedStep) ? previous : [...previous, savedStep],
    );
  }

  function makeCoach(
    total: number,
    index: number,
    titleKey: string,
    descKey: string,
  ): TkGuidedCoachProps {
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
  const activeRuleBuilderCoach: TkGuidedCoachProps | undefined =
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
    localBindConflict || (activeShop != null && deviceBinding.bindConflictShopId === activeShop.id);
  const isBindBusy =
    localBindBusy || (activeShop != null && deviceBinding.togglingBindShopId === activeShop.id);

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
    if (Object.values(afterSaleModes).some(isAiDecides) && !trimmedAfterSale) {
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
          await saveSettingGroup({
            group: GQL.ShopSettingGroup.CsAfterSale,
            defaultInput: {
              group: GQL.ShopSettingGroup.CsAfterSale,
              csAfterSale: { rules: trimmedAfterSale, modes: afterSaleModes },
            },
            shopServicesInput: { afterSaleRules: trimmedAfterSale, afterSaleDecisionModes: afterSaleModes },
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
                afterSaleDecisionModes: afterSaleModes,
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
              afterSaleDecisionModes: afterSaleModes,
            },
          },
        });
      }
      setTriggersDirty(false);
      markStepSaved(1);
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

      markStepSaved(2);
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
    setPlanRefusal(null);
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
      markStepSaved(3);
      goToStep(4);
    } catch (err) {
      if (isPlanRefusal(err)) {
        // Name the plan the booster needs instead of the generic hint.
        setPlanRefusal(err);
        setUpgradePrompt(false);
      } else if (hasUpgradeRequired(err)) {
        setUpgradePrompt(true);
      } else {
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
  const escalationChannelId =
    routeSnapshot.channelId || csConfig?.escalationChannelId?.trim() || "";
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

  const hasActiveShop = !isDemo && activeShop != null;

  const scopeLabel =
    applyScope === "account"
      ? t("onboardingCs.scopeAccountShort")
      : t("onboardingCs.scopeShopLabel");
  const onOffLabel = (on: boolean) =>
    on ? t("onboardingCs.checklistEnabled") : t("onboardingCs.checklistDisabled");
  const railSteps: TkStepRailItem[] = [
    {
      id: "1",
      title: t("onboardingCs.stepTab1"),
      summary:
        step === 4 && !savedBusinessPrompt
          ? t("onboardingCs.checklistPromptMissing")
          : t("onboardingCs.railRules", {
              scope: scopeLabel,
              afterSale: aiAfterSaleDecisionsEnabled
                ? t("onboardingCs.checklistAfterSaleSummaryAuto")
                : t("onboardingCs.checklistAfterSaleSummaryHuman"),
            }),
      state:
        step === 4 && !savedBusinessPrompt ? "attention" : savedSteps.includes(1) ? "done" : "todo",
    },
    {
      id: "2",
      title: t("onboardingCs.stepTab2"),
      summary: hasEscalationConfigured
        ? t("onboardingCs.railEscalationPush", { count: selectedTriggersCount })
        : t("onboardingCs.railEscalationInbox", { count: selectedTriggersCount }),
      state: savedSteps.includes(2) ? "done" : "todo",
    },
    {
      id: "3",
      title: t("onboardingCs.stepTab3"),
      summary: t("onboardingCs.railBoosters", {
        logistics: onOffLabel(logisticsOn),
        badReview: onOffLabel(badReviewFollowUpEnabled),
        translation: onOffLabel(
          messageAutoTranslation !== GQL.CustomerServiceMessageAutoTranslation.Off,
        ),
      }),
      state: savedSteps.includes(3) ? "done" : "todo",
    },
    {
      id: "4",
      title: t("onboardingCs.stepTab4"),
      summary: t("onboardingCs.railReview"),
      state: "todo",
    },
  ];

  const headerBadge = (
    <TkBadge tone={hasActiveShop ? "info" : "warning"} dot>
      {!hasActiveShop
        ? t("onboardingCs.demoBadge")
        : applyScope === "account"
          ? t("onboardingCs.accountScopeBadge", { count: totalShopCount })
          : t("onboardingCs.realShopBadge", { shopName: shopDisplayName })}
    </TkBadge>
  );

  const stepSaveError = saveError ? <TkAlert tone="danger">{saveError}</TkAlert> : null;

  return (
    <TkModal
      isOpen={isOpen}
      onClose={onClose}
      title={t("onboardingCs.wizardTitle")}
      size="2xl"
      padding="none"
      hideHeader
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
        meta={headerBadge}
      />

      {!hasActiveShop ? (
        <TkModalBody scroll>
          <div data-testid="cs-wizard-no-shop">
            <TkEmptyState
              icon={<Store size={20} aria-hidden="true" />}
              title={t("onboardingCs.noRealShopTitle")}
              description={t("onboardingCs.noRealShopDesc")}
              headingLevel={3}
            />
          </div>
        </TkModalBody>
      ) : (
        <TkModalPanes
          asideLabel={t("onboardingCs.railLabel")}
          asideWidth="xs"
          fillHeight
          aside={
            <TkStepRail
              label={t("onboardingCs.railLabel")}
              steps={railSteps}
              current={String(step)}
              onSelect={(id) => goToStep(Number(id) as WizardStep)}
              foot={t("onboardingCs.railFoot")}
            />
          }
        >
          <TkFormStack>
            {upgradePrompt && (
              <TkAlert tone="warning">{t("onboardingCs.upgradeRequiredHint")}</TkAlert>
            )}

            {step === 1 && (
              <TkFormStack data-testid="cs-wizard-step-1">
                <TkStepIntro title={t("onboardingCs.stepTab1")}>
                  {t("onboardingCs.stepIntro1")}
                </TkStepIntro>

                <TkAlert tone="warning" title={t("onboardingCs.reminderTitle")}>
                  <TkList ordered size="body">
                    <li>{t("onboardingCs.reminderItem1")}</li>
                    <li>{t("onboardingCs.reminderItem2")}</li>
                    <li>{t("onboardingCs.reminderItem3")}</li>
                  </TkList>
                </TkAlert>

                <TkGuidedFocus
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
                  className={stepFocusIndex === 0 ? "cs-nux-focus-group" : undefined}
                >
                  <TkFormGroup title={t("onboardingCs.scopeSectionTitle")} divider={false}>
                    <TkSegmentedField
                      label={t("onboardingCs.scopeSectionTitle")}
                      hideLabel
                      value={applyScope}
                      onChange={(value) => handleScopeChange(value as WizardApplyScope)}
                      items={[
                        { id: "account", label: t("onboardingCs.scopeAccountLabel") },
                        { id: "shop", label: t("onboardingCs.scopeShopLabel") },
                      ]}
                      hint={
                        applyScope === "account"
                          ? totalShopCount <= 1
                            ? t("onboardingCs.scopeAccountSingleHint")
                            : t("onboardingCs.scopeAccountMultiHint", { count: totalShopCount })
                          : t("onboardingCs.scopeShopHint")
                      }
                    />
                    {applyScope === "shop" && availableShops.length > 1 && (
                      <TkChoiceSelect
                        label={t("onboardingCs.selectShopLabel")}
                        value={activeShop.id}
                        onChange={handleShopSelect}
                        options={shopOptions}
                        width="md"
                      />
                    )}
                  </TkFormGroup>
                </TkGuidedFocus>

                <TkFormGroup
                  title={t("onboardingCs.ruleBuilderTitle")}
                  description={t("onboardingCs.ruleBuilderSubtitle")}
                >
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
                      setBusinessPrompt(
                        mergeEscalationTriggersIntoPrompt(prompt, escalationTriggers),
                      );
                    }}
                  />
                </TkFormGroup>

                <TkGuidedFocus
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
                  className={stepFocusIndex === 4 ? "cs-nux-focus-group" : undefined}
                >
                  <TkFormGroup title={t("onboardingCs.generatedPromptLabel")}>
                    <TkDisclosure
                      label={t("onboardingCs.platformNoteTitle")}
                      open={platformNoteOpen}
                      onOpenChange={setPlatformNoteOpen}
                    >
                      <TkList>
                        <li>{t("onboardingCs.platformNoteCovered1")}</li>
                        <li>{t("onboardingCs.platformNoteCovered2")}</li>
                        <li>{t("onboardingCs.platformNoteCovered3")}</li>
                        <li>{t("onboardingCs.platformNoteCovered4")}</li>
                        <li>{t("onboardingCs.platformNoteCovered5")}</li>
                        <li>{t("onboardingCs.platformNoteCovered6")}</li>
                      </TkList>
                    </TkDisclosure>
                    <TkTextArea
                      label={t("onboardingCs.generatedPromptLabel")}
                      hideLabel
                      rows={6}
                      maxLength={BUSINESS_PROMPT_MAX_LENGTH}
                      showCount
                      placeholder={t("onboardingCs.promptPlaceholder")}
                      value={businessPrompt}
                      onChange={(event) => setBusinessPrompt(event.target.value)}
                    />
                  </TkFormGroup>
                </TkGuidedFocus>

                <TkGuidedFocus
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
                  className={stepFocusIndex === 5 ? "cs-nux-focus-group" : undefined}
                >
                  <TkFormGroup title={t("onboardingCs.afterSaleSectionTitle")}>
                    <TkSwitch
                      label={t("onboardingCs.aiAfterSaleSwitchLabel")}
                      description={
                        aiAfterSaleDecisionsEnabled
                          ? t("onboardingCs.aiAfterSaleSwitchOnHint")
                          : t("onboardingCs.aiAfterSaleSwitchOffHint")
                      }
                      checked={aiAfterSaleDecisionsEnabled}
                      onChange={(checked) => {
                        setAfterSaleModes(
                          uniformAfterSaleModes(
                            checked ? GQL.CsAfterSaleDecisionMode.AiDecides : GQL.CsAfterSaleDecisionMode.HumanApproval,
                          ),
                        );
                        setSaveError(null);
                      }}
                    />
                    <TkFormStack gap="sm">
                      <TkText strong size="supporting">
                        {t("onboardingCs.afterSalePresetsLabel")}
                      </TkText>
                      <TkCluster>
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
                      </TkCluster>
                    </TkFormStack>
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
                  </TkFormGroup>
                </TkGuidedFocus>

                {stepSaveError}
              </TkFormStack>
            )}

            {step === 2 && (
              <>
                <WizardEscalationStep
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
                    canOpenChannels
                      ? "onboardingCs.coachEscalationChannelTitle"
                      : "onboardingCs.builtinInboxTitle",
                    canOpenChannels
                      ? "onboardingCs.coachEscalationChannelDesc"
                      : "onboardingCs.channelsUnavailableHint",
                  )}
                  onToggleTrigger={handleToggleTrigger}
                  onOpenChannels={onOpenChannels}
                  onUpgradePromptChange={setUpgradePrompt}
                  onRouteSnapshotChange={setRouteSnapshot}
                />
                {stepSaveError}
              </>
            )}

            {step === 3 && (
              <TkFormStack data-testid="cs-wizard-step-3">
                <TkStepIntro title={t("onboardingCs.stepTab3")}>
                  {t("onboardingCs.stepIntro3")}
                </TkStepIntro>

                {planRefusal !== null && <PlanRefusalAlert error={planRefusal} />}

                <TkFormRow>
                  <TkGuidedFocus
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
                    className={stepFocusIndex === 0 ? "cs-nux-focus-group" : undefined}
                  >
                    <TkFormGroup title={t("onboardingCs.logisticsCardTitle")} divider={false}>
                      <TkFormStack gap="sm">
                        {/* A booster the plan lacks cannot be turned on; one already on from the account defaults stays clickable and shows as paused. */}
                        <PlanGatedSwitch
                          feature={GQL.PlanFeature.DeliveryReminder}
                          label={t("onboardingCs.pickupReminderLabel")}
                          description={t("onboardingCs.pickupReminderDesc")}
                          checked={pickupReminderEnabled}
                          onChange={setPickupReminderEnabled}
                        />
                        <PlanGatedSwitch
                          feature={GQL.PlanFeature.DeliveryReminder}
                          label={t("onboardingCs.deliveryFailureReminderLabel")}
                          description={t("onboardingCs.deliveryFailureReminderDesc")}
                          checked={deliveryFailureReminderEnabled}
                          onChange={setDeliveryFailureReminderEnabled}
                        />
                        <PlanFeatureLockLine feature={GQL.PlanFeature.DeliveryReminder} />
                      </TkFormStack>
                    </TkFormGroup>
                  </TkGuidedFocus>

                  <TkGuidedFocus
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
                    className={stepFocusIndex === 1 ? "cs-nux-focus-group" : undefined}
                  >
                    <TkFormGroup title={t("onboardingCs.badReviewCardTitle")} divider={false}>
                      <PlanGatedSwitch
                        feature={GQL.PlanFeature.BadReviewFollowUp}
                        label={t("onboardingCs.badReviewSwitchLabel")}
                        description={t("onboardingCs.badReviewSwitchDesc")}
                        checked={badReviewFollowUpEnabled}
                        onChange={setBadReviewFollowUpEnabled}
                      />
                      <PlanFeatureLockLine feature={GQL.PlanFeature.BadReviewFollowUp} />
                    </TkFormGroup>
                  </TkGuidedFocus>
                </TkFormRow>

                <TkGuidedFocus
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
                  className={stepFocusIndex === 2 ? "cs-nux-focus-group" : undefined}
                >
                  <TkFormGroup
                    title={t("onboardingCs.translationCardTitle")}
                    description={t("onboardingCs.translationCardDesc")}
                  >
                    <TkSegmentedField
                      label={t("onboardingCs.translationCardTitle")}
                      hideLabel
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
                      hint={t("onboardingCs.unpaidReminderNote")}
                    />
                  </TkFormGroup>
                </TkGuidedFocus>

                <TkGuidedFocus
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
                  className={stepFocusIndex === 3 ? "cs-nux-focus-group" : undefined}
                >
                  <TkFormGroup
                    title={t("onboardingCs.knowledgeCardTitle")}
                    description={t("onboardingCs.knowledgeCardDesc")}
                    actions={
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
                    }
                  />
                </TkGuidedFocus>

                {stepSaveError}
              </TkFormStack>
            )}

            {step === 4 && (
              <TkFormStack data-testid="cs-wizard-step-4">
                <TkStepIntro title={t("onboardingCs.stepTab4")}>
                  {t("onboardingCs.stepIntro4")}
                </TkStepIntro>

                <TkGuidedFocus
                  active={stepFocusIndex === 0}
                  label={t("onboardingCs.focusPreview")}
                  placement="top"
                  autoScroll
                  coach={
                    stepFocusIndex === 0
                      ? makeCoach(
                          1,
                          0,
                          "onboardingCs.coachPreviewTitle",
                          "onboardingCs.coachPreviewDesc",
                        )
                      : undefined
                  }
                  className={stepFocusIndex === 0 ? "cs-nux-focus-group" : undefined}
                >
                  <TkFormGroup title={t("onboardingCs.previewCardTitle")} divider={false}>
                    <TkFormRow>
                      <TkRecipientPreview label={t("onboardingCs.previewBuyerLabel")}>
                        {t("onboardingCs.previewBuyerSample")}
                      </TkRecipientPreview>
                      <TkRecipientPreview label={t("onboardingCs.previewAiLabel")}>
                        {previewReplyText}
                      </TkRecipientPreview>
                    </TkFormRow>
                  </TkFormGroup>
                </TkGuidedFocus>

                <TkFormGroup
                  title={t("onboardingCs.checklistTitle")}
                  description={t("onboardingCs.checklistHint")}
                >
                  <TkItemList divided aria-label={t("onboardingCs.checklistTitle")}>
                    <TkItemListRow
                      title={t("onboardingCs.checklistScopeLabel")}
                      badges={
                        <TkBadge tone="success">{t("onboardingCs.checklistStatusSet")}</TkBadge>
                      }
                      description={
                        applyScope === "account"
                          ? t("onboardingCs.checklistScopeAccount", { count: totalShopCount })
                          : t("onboardingCs.checklistScopeShop", { shopName: shopDisplayName })
                      }
                    />
                    <TkItemListRow
                      title={t("onboardingCs.checklistRunnerLabel")}
                      badges={<TkBadge tone="info">24/7</TkBadge>}
                      description={t("onboardingCs.checklistRunnerCloud")}
                    />
                    <TkItemListRow
                      title={t("onboardingCs.checklistPromptLabel")}
                      badges={
                        savedBusinessPrompt ? (
                          <TkBadge tone="success">{t("onboardingCs.checklistStatusSet")}</TkBadge>
                        ) : (
                          <TkBadge tone="warning">
                            {t("onboardingCs.checklistStatusUnsaved")}
                          </TkBadge>
                        )
                      }
                      description={
                        savedBusinessPrompt
                          ? t("onboardingCs.checklistPromptDone", {
                              count: savedBusinessPrompt.length,
                              afterSaleMode: aiAfterSaleDecisionsEnabled
                                ? t("onboardingCs.checklistAfterSaleSummaryAuto")
                                : t("onboardingCs.checklistAfterSaleSummaryHuman"),
                            })
                          : t("onboardingCs.checklistPromptMissing")
                      }
                      action={
                        <TkButton variant="link" size="sm" onClick={() => goToStep(1)}>
                          {t("onboardingCs.checklistFixBtn")}
                        </TkButton>
                      }
                    />
                    <TkItemListRow
                      title={t("onboardingCs.checklistEscalationLabel")}
                      badges={
                        <TkBadge tone="success">{t("onboardingCs.checklistStatusSet")}</TkBadge>
                      }
                      description={
                        hasEscalationConfigured
                          ? t("onboardingCs.checklistEscalationWithChannel", {
                              count: selectedTriggersCount,
                              channel: escalationChannelId,
                              recipient: escalationRecipientId,
                            })
                          : t("onboardingCs.checklistEscalationInboxOnly", {
                              count: selectedTriggersCount,
                            })
                      }
                      action={
                        <TkButton variant="link" size="sm" onClick={() => goToStep(2)}>
                          {t("onboardingCs.checklistFixBtn")}
                        </TkButton>
                      }
                    />
                    <TkItemListRow
                      title={t("onboardingCs.checklistBoostersLabel")}
                      badges={
                        <TkBadge tone="neutral">{t("onboardingCs.checklistStatusSet")}</TkBadge>
                      }
                      description={t("onboardingCs.checklistBoostersSummary", {
                        logistics: logisticsOn
                          ? t("onboardingCs.checklistEnabled")
                          : t("onboardingCs.checklistDisabled"),
                        badReview: badReviewFollowUpEnabled
                          ? t("onboardingCs.checklistEnabled")
                          : t("onboardingCs.checklistDisabled"),
                        translation: translationSummaryLabel,
                      })}
                      action={
                        <TkButton variant="link" size="sm" onClick={() => goToStep(3)}>
                          {t("onboardingCs.checklistFixBtn")}
                        </TkButton>
                      }
                    />
                  </TkItemList>
                </TkFormGroup>

                {supportsDesktopBridge && (
                  <TkDisclosure
                    label={t("onboardingCs.desktopDeviceToggle")}
                    open={desktopFootnoteOpen}
                    onOpenChange={setDesktopFootnoteOpen}
                  >
                    <TkCluster>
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
                        <TkText tone="muted" size="supporting">
                          {t("onboardingCs.deviceIdLoading")}
                        </TkText>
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
                    </TkCluster>
                    {isBindConflictOpen && (
                      <TkAlert
                        tone="warning"
                        title={t("onboardingCs.deviceConflictTitle")}
                        data-testid="cs-device-conflict-box"
                        actions={
                          <>
                            <TkButton
                              variant="primary"
                              size="sm"
                              loading={isBindBusy}
                              onClick={() => void handleConfirmForceBind()}
                            >
                              {t("onboardingCs.deviceConflictConfirm")}
                            </TkButton>
                            <TkButton variant="ghost" size="sm" onClick={handleCancelForceBind}>
                              {t("onboardingCs.deviceConflictCancel")}
                            </TkButton>
                          </>
                        }
                      >
                        {t("onboardingCs.deviceConflictDesc")}
                      </TkAlert>
                    )}
                  </TkDisclosure>
                )}

                {activateError && <TkAlert tone="danger">{activateError}</TkAlert>}
              </TkFormStack>
            )}
          </TkFormStack>
        </TkModalPanes>
      )}

      <TkModalFooter
        start={
          hasActiveShop && step === 4 ? (
            isCsEnabled ? (
              <TkBadge tone="success" dot>
                {t("onboardingCs.alreadyEnabledBadge")}
              </TkBadge>
            ) : (
              <TkText tone="muted" size="supporting">
                {t("onboardingCs.previewReassurance")}
              </TkText>
            )
          ) : undefined
        }
        cancel={
          !hasActiveShop ? (
            <TkButton variant="secondary" onClick={onClose}>
              {t("onboardingCs.closeWizard")}
            </TkButton>
          ) : step > 1 ? (
            <TkButton variant="secondary" onClick={() => goToStep((step - 1) as WizardStep)}>
              {t("onboardingCs.backStep")}
            </TkButton>
          ) : undefined
        }
        actions={
          !hasActiveShop ? undefined : step === 2 ? (
            !hasEscalationConfigured ? (
              <TkGuidedFocus
                active={stepFocusIndex >= 2}
                label={t("onboardingAssistant.coachCsStep3Escalation")}
                placement="top"
                align="end"
                inline
              >
                <TkButton
                  variant="ghost"
                  loading={savingStep}
                  onClick={() => void handleSaveStep2AndNext()}
                >
                  {t("onboardingCs.skipEscalationBtn")}
                </TkButton>
              </TkGuidedFocus>
            ) : undefined
          ) : step === 4 ? (
            <>
              <TkButton
                variant="ghost"
                onClick={() => navigateAndClose("/commerce/customer-service/rules")}
              >
                {t("onboardingCs.openAdvancedSettingsBtn")}
              </TkButton>
              <TkButton variant="secondary" onClick={onClose}>
                {t("onboardingCs.viewConversationsBtn")}
              </TkButton>
            </>
          ) : undefined
        }
        primary={
          !hasActiveShop ? (
            <TkButton variant="primary" onClick={handleConnectRealShop}>
              {t("onboardingCs.connectRealShopBtn")}
            </TkButton>
          ) : step === 1 ? (
            <TkGuidedFocus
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
            </TkGuidedFocus>
          ) : step === 2 ? (
            <TkGuidedFocus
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
            </TkGuidedFocus>
          ) : step === 3 ? (
            <TkGuidedFocus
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
            </TkGuidedFocus>
          ) : isCsEnabled ? (
            <TkButton variant="primary" onClick={handleFinishAlreadyEnabled}>
              {t("onboardingCs.finishAndViewBtn")}
            </TkButton>
          ) : (
            <TkGuidedFocus
              active={stepFocusIndex >= 1 && !isCsEnabled}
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
                {activatingCs ? t("onboardingCs.activatingCs") : t("onboardingCs.activateCsBtn")}
              </TkButton>
            </TkGuidedFocus>
          )
        }
      />
    </TkModal>
  );
});
