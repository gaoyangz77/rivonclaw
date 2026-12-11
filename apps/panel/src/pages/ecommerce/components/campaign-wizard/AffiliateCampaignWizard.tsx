import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import {
  TkBadge,
  TkButton,
  TkFormStack,
  TkGuidedFocus as GuidedFocus,
  TkModal,
  TkModalFooter,
  TkModalHeader,
  TkModalPanes,
  TkStepRail,
  TkText,
  usePrivacyMode,
  type TkStepRailItem,
} from "../../../../components/design-system/index.js";
import type { SelectOption } from "../../../../components/inputs/Select.js";
import { GuidedBackButton } from "../../../../components/onboarding/GuidedCoach.js";
import { shopSelectSearchTerms } from "../../../../lib/shop-display.js";
import { openOnboardingAssistant } from "../../../../lib/onboarding-state.js";
import { useEntityStore } from "../../../../store/EntityStoreProvider.js";
import { campaignStrategyLabel, campaignShopDisplayName, campaignStatusLabel, campaignStatusTone, maskedIfSensitive } from "../../affiliate-campaign-view.js";
import type {
  AffiliateCampaignWizard,
  WizardStep,
} from "../../hooks/useAffiliateCampaignWizard.js";
import "./CampaignWizard.css";
import { WizardMessageStep } from "./WizardMessageStep.js";
import { WizardNotices } from "./WizardNotices.js";
import { WizardReviewStep } from "./WizardReviewStep.js";
import { WizardScopeStep } from "./WizardScopeStep.js";
import { WizardTargetStep } from "./WizardTargetStep.js";

type PanelShop = ReturnType<typeof useEntityStore>["shops"][number];

/**
 * The create/edit Campaign dialog (README 6.19, wizard): a step rail on the left, the step on the
 * right. A new Campaign goes forward with "continue" and back through the rail; an edit opens
 * every step in the rail and can be saved from any of them.
 */
export const AffiliateCampaignWizardDialog = observer(function AffiliateCampaignWizardDialog({
  wizard,
  shops,
  aiReadiness,
  aiReadinessLoading,
}: {
  wizard: AffiliateCampaignWizard;
  shops: readonly PanelShop[];
  aiReadiness: GQL.AffiliateCampaignAiReadiness | null;
  aiReadinessLoading: boolean;
}) {
  const { t } = useTranslation();
  const privacyMode = usePrivacyMode();
  const { step, editing, form, isGuidedActive, saving, shop } = wizard;
  const ui = (suffix: string, options?: Record<string, unknown>) =>
    t(`ecommerce.affiliateCampaign.wizardUi.${suffix}`, options);
  const title = t(
    editing ? "ecommerce.affiliateCampaign.editWizardTitle" : "ecommerce.affiliateCampaign.wizardTitle",
  );

  const shopOptions: SelectOption[] = shops.map((model) => {
    const label = campaignShopDisplayName(model, model.id);
    return {
      value: model.id,
      label: label.text,
      sensitive: label.sensitive,
      searchTerms: shopSelectSearchTerms(model, model.id),
      description: `${model.region ?? "—"} · ${model.timezone}`,
    };
  });

  const selectedShopModel = shops.find((model) => model.id === form.shopId);
  const shopLabel = selectedShopModel
    ? campaignShopDisplayName(selectedShopModel, selectedShopModel.id)
    : null;
  const shopText = shopLabel ? maskedIfSensitive(shopLabel.text, shopLabel.sensitive, privacyMode) : "";

  // Rail summaries: what the step holds now, in the seller's words.
  const summaries: Record<WizardStep, string> = {
    1: shopText ? ui("summaryScope", { shop: shopText, count: form.products.length }) : ui("summaryScopeEmpty"),
    2: ui("summaryTarget", {
      strategy: campaignStrategyLabel(form.strategy, t),
      count: Number(form.dailyTarget) || 0,
      days: Number(form.endDays) || 0,
    }),
    3: ui(wizard.skipDirectMessage ? "summaryInvitationOnly" : "summaryInvitationAndMessage"),
    4: ui(editing ? "summaryReviewEdit" : "summaryReviewCreate"),
  };
  const railSteps: TkStepRailItem[] = ([1, 2, 3, 4] as const).map((id) => {
    const titleKey = (["wizardShop", "wizardTarget", "wizardMessage", "wizardConfirm"] as const)[
      id - 1
    ];
    const problem = id === 4 ? null : wizard.stepProblems[id];
    const base = { id: String(id), title: t(`ecommerce.affiliateCampaign.${titleKey}`) };
    if (problem) return { ...base, state: "attention", summary: problem.message };
    if (editing) return { ...base, state: "done", summary: summaries[id] };
    if (id < step) return { ...base, state: "done", summary: summaries[id] };
    if (id === step) return { ...base, state: "todo", summary: summaries[id] };
    return { ...base, state: "locked", summary: ui("railLocked") };
  });

  const problemCount = ([1, 2, 3] as const).filter((id) => wizard.stepProblems[id]).length;
  const problemNote =
    problemCount > 0 ? (
      <TkText as="span" size="supporting" tone="muted">
        {ui(editing ? "problemsBeforeSave" : "problemsBeforeContinue", { count: problemCount })}
      </TkText>
    ) : undefined;

  const saveLabel = saving
    ? t("ecommerce.affiliateCampaign.activating")
    : t(
        !editing
          ? "ecommerce.affiliateCampaign.createAndActivate"
          : wizard.editingCampaign?.status === GQL.AffiliateCampaignStatus.Active
            ? "ecommerce.affiliateCampaign.saveChanges"
            : "ecommerce.affiliateCampaign.saveAndActivate",
      );
  const saveButton = (
    <TkButton
      type="button"
      variant="primary"
      onClick={() => void wizard.save()}
      disabled={saving || shop.enablingAffiliateAi}
    >
      {saveLabel}
    </TkButton>
  );

  const continueActive =
    isGuidedActive &&
    ((step === 1 && wizard.step1ProductReady) ||
      (step === 2 && wizard.step2Ready) ||
      (step === 3 && wizard.step3Ready));
  const continueLabel =
    step === 1
      ? t("onboardingAssistant.coachStep1Continue")
      : step === 2
        ? t("onboardingAssistant.coachStep2Continue")
        : t("onboardingAssistant.coachStep3Continue");

  const footer = editing ? (
    <TkModalFooter
      start={problemNote}
      cancel={
        <TkButton
          type="button"
          variant="secondary"
          data-tutorial-id="affiliate-campaign-wizard-cancel"
          onClick={wizard.close}
          disabled={saving}
        >
          {t("common.cancel")}
        </TkButton>
      }
      primary={saveButton}
    />
  ) : (
    <TkModalFooter
      start={problemNote}
      cancel={
        <TkButton
          type="button"
          variant="secondary"
          data-tutorial-id="affiliate-campaign-wizard-cancel"
          onClick={wizard.previousStep}
          disabled={saving}
        >
          {step === 1 ? t("common.cancel") : t("ecommerce.affiliateCampaign.back")}
        </TkButton>
      }
      primary={
        step < 4 ? (
          <GuidedFocus active={continueActive} label={continueLabel} placement="top" align="end" inline>
            <TkButton type="button" variant="primary" onClick={wizard.nextStep}>
              {t("ecommerce.affiliateCampaign.continue")}
            </TkButton>
          </GuidedFocus>
        ) : (
          <GuidedFocus
            active={isGuidedActive}
            label={t("onboardingAssistant.coachStep4Publish")}
            placement="top"
            align="end"
            inline
          >
            {saveButton}
          </GuidedFocus>
        )
      }
    />
  );

  return (
    <TkModal
      isOpen={wizard.open}
      onClose={wizard.close}
      title={title}
      size="2xl"
      portal
      preventBackdropClose={saving}
      hideHeader
      padding="none"
    >
      <TkModalHeader
        eyebrow={
          isGuidedActive ? (
            <GuidedBackButton
              label={t("onboardingAssistant.backToAssistantBtn")}
              data-testid="affiliate-guided-back-to-assistant"
              onClick={() => {
                wizard.close();
                wizard.setGuidedMode(false);
                openOnboardingAssistant(null);
              }}
            />
          ) : undefined
        }
        title={title}
        meta={
          editing && wizard.editingCampaign ? (
            <>
              <TkBadge tone={campaignStatusTone(wizard.editingCampaign.status)} dot>
                {campaignStatusLabel(wizard.editingCampaign.status, t)}
              </TkBadge>
              {shopText && <span>{shopText}</span>}
            </>
          ) : undefined
        }
      />
      <TkModalPanes
        asideLabel={ui("railLabel")}
        asideWidth="xs"
        fillHeight
        scrollRef={wizard.refs.workScrollRef}
        aside={
          <TkStepRail
            label={ui("railLabel")}
            steps={railSteps}
            current={String(step)}
            onSelect={(id) => wizard.goToStep(Number(id) as WizardStep)}
            foot={editing ? ui("railFootEdit") : undefined}
          />
        }
      >
        <TkFormStack data-tutorial-id="affiliate-campaign-wizard">
          <WizardNotices wizard={wizard} shopCount={shops.length} />
          {step === 1 && <WizardScopeStep wizard={wizard} shopOptions={shopOptions} />}
          {step === 2 && (
            <WizardTargetStep
              wizard={wizard}
              aiReadiness={aiReadiness}
              aiReadinessLoading={aiReadinessLoading}
            />
          )}
          {step === 3 && <WizardMessageStep wizard={wizard} />}
          {step === 4 && <WizardReviewStep wizard={wizard} />}
        </TkFormStack>
      </TkModalPanes>
      {footer}
    </TkModal>
  );
});
