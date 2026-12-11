import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import {
  TkAlert,
  TkBadge,
  TkButton,
  TkCheckbox,
  TkFormStack,
  TkKeyValueList,
  TkPanel,
  TkPanelBody,
  TkPanelHeader,
  TkStepIntro,
  TkText,
  usePrivacyMode,
  type TkKeyValueItem,
} from "../../../../components/design-system/index.js";
import { creatorListConfirmedCount } from "../../affiliate-campaign-creator-list.js";
import {
  affiliateCampaignCommissionRange,
  estimateCampaignCadence,
} from "../../affiliate-campaign-form.js";
import { campaignStrategyLabel, maskedIfSensitive } from "../../affiliate-campaign-view.js";
import type {
  AffiliateCampaignWizard,
  WizardStep,
} from "../../hooks/useAffiliateCampaignWizard.js";
import { AffiliateCampaignDraftCheck } from "../AffiliateCampaignDraftCheck.js";

const FIRST_LINE_LENGTH = 60;

function ReviewGroup({
  title,
  editStep,
  items,
  onEdit,
}: {
  title: string;
  editStep: WizardStep;
  items: readonly TkKeyValueItem[];
  onEdit: (step: WizardStep) => void;
}) {
  const { t } = useTranslation();
  return (
    <TkPanel as="section" variant="framed" padding="none">
      <TkPanelHeader
        density="compact"
        headingLevel={4}
        title={title}
        actions={
          <TkButton
            variant="link"
            aria-label={t("ecommerce.affiliateCampaign.wizardUi.reviewEditGroup", { group: title })}
            onClick={() => onEdit(editStep)}
          >
            {t("ecommerce.affiliateCampaign.wizardUi.reviewEdit")}
          </TkButton>
        }
      />
      <TkPanelBody padding="sm">
        <TkKeyValueList
          columns="single"
          labelWidth="sm"
          density="compact"
          overflow="truncate"
          items={items}
        />
      </TkPanelBody>
    </TkPanel>
  );
}

function firstLine(text: string) {
  const line = text.trim().split("\n")[0] ?? "";
  return line.length > FIRST_LINE_LENGTH ? `${line.slice(0, FIRST_LINE_LENGTH)}…` : line || "—";
}

/** Step 4: the AI check, the exact settings about to be published in four groups, the authorization. */
export const WizardReviewStep = observer(function WizardReviewStep({
  wizard,
}: {
  wizard: AffiliateCampaignWizard;
}) {
  const { t } = useTranslation();
  const privacyMode = usePrivacyMode();
  const { form, editing, formIsCreatorList, isGuidedActive, shop, products, draftCheck } = wizard;
  const key = (suffix: string) => `ecommerce.affiliateCampaign.${suffix}`;
  const wizardKey = (suffix: string) => `ecommerce.affiliateCampaign.wizardUi.${suffix}`;
  const facts = shop.shopFacts;
  const fast = form.outreachPacingMode === GQL.AffiliateCampaignOutreachPacingMode.Fast;
  const productPreview = products.productPreview;

  const scopeItems: TkKeyValueItem[] = [
    { id: "name", label: t(key("campaignName")), value: form.name.trim() || "—" },
    {
      id: "shopAndProduct",
      label: t(key("shopAndProduct")),
      value: `${maskedIfSensitive(facts?.shopName ?? "—", Boolean(facts?.shopName), privacyMode)} · ${maskedIfSensitive(
        productPreview?.title ?? products.leadProductId,
        productPreview?.title != null,
        privacyMode,
      )}`,
    },
    {
      id: "commission",
      label: t(wizardKey("reviewCommission")),
      value: t(wizardKey("reviewCommissionValue"), {
        ordinary: affiliateCampaignCommissionRange(form.products.map((p) => p.commissionRate)),
        ads: affiliateCampaignCommissionRange(
          form.products.map((p) => p.shopAdsCommissionRate || p.commissionRate),
        ),
      }),
    },
  ];

  const targetItems: TkKeyValueItem[] = [
    {
      id: "strategy",
      label: t(key("selectionStrategy")),
      value: formIsCreatorList
        ? `${campaignStrategyLabel(form.strategy, t)} · ${t(key("creatorList.confirmValue"), {
            count: creatorListConfirmedCount(
              wizard.creatorListFile.draft,
              wizard.editingCreatorListTotal,
            ),
          })}`
        : campaignStrategyLabel(form.strategy, t),
    },
    {
      id: "daily",
      label: t(key("dailyTarget")),
      value: t(wizardKey("reviewDailyAndTerm"), {
        daily: t(key("messagesPerDay"), { count: Number(form.dailyTarget) }),
        term: t(key("endDaysValue"), { count: Number(form.endDays) }),
      }),
    },
    {
      id: "window",
      label: t(key("sendingWindow")),
      value: `${fast ? t(key("pacing.allDay")) : "08:00–22:00"} · ${facts?.timezone ?? "—"} · ${
        fast
          ? t(key("pacing.apiPaced"))
          : t(key("hourlyRate"), { rate: estimateCampaignCadence(Number(form.dailyTarget), 0) })
      }`,
    },
  ];
  if (formIsCreatorList && form.reachProtectedCreators) {
    targetItems.push({
      id: "protected",
      label: t(key("reachProtectedCreators")),
      value: t(key("reachProtectedCreatorsOn")),
    });
  }
  if (wizard.formExcludesOtherBdCreators) {
    targetItems.push({
      id: "excludeBd",
      label: t(key("excludeOtherBdCreators")),
      value: t(key("excludeOtherBdCreatorsOn")),
    });
  }
  if (!formIsCreatorList) {
    targetItems.push({
      id: "vertical",
      label: t(key("verticalCreatorsOnly")),
      value: t(
        key(form.verticalCreatorsOnly ? "verticalCreatorsOnlyYes" : "verticalCreatorsOnlyNo"),
      ),
    });
  }

  const contactItems: TkKeyValueItem[] = [
    { id: "email", label: t(key("sellerContactEmail")), value: form.sellerContactEmail || "—" },
    {
      id: "whatsapp",
      label: t(key("sellerContactWhatsapp")),
      value: form.sellerContactWhatsapp.trim() || "—",
    },
    {
      id: "sample",
      label: t(key("sampleApprovalExempt")),
      value: t(
        key(form.isSampleApprovalExempt ? "sampleApprovalExemptOn" : "sampleApprovalExemptOff"),
      ),
    },
  ];

  const touchItems: TkKeyValueItem[] = [
    {
      id: "firstTouch",
      label: t(key("firstTouch")),
      value: t(
        key(wizard.skipDirectMessage ? "firstTouchCollaborationOnly" : "firstTouchDirectMessage"),
      ),
    },
    {
      id: "invitation",
      label: t(key("collaborationInvitationText")),
      value: firstLine(form.collaborationInvitationText),
      title: form.collaborationInvitationText.trim() || undefined,
    },
  ];
  if (!wizard.skipDirectMessage) {
    touchItems.push({
      id: "message",
      label: t(key("dmBlockTitle")),
      value: firstLine(form.templateText),
      title: form.templateText.trim() || undefined,
    });
  }

  const showEnableAi = shop.showAffiliateAiOffNotice && shop.canEnableAffiliateAi;
  const aiEnablingOnLaunch = showEnableAi && shop.enableAffiliateAiOnCreate;

  return (
    <TkFormStack data-testid="affiliate-wizard-step-4">
      <TkStepIntro title={t(key("stepConfirmTitle"))}>
        {t(key("stepConfirmDescription"))}
      </TkStepIntro>
      <AffiliateCampaignDraftCheck
        editing={editing}
        phase={draftCheck.phase}
        analysis={draftCheck.analysis}
        adoptions={draftCheck.adoptions}
        fields={{
          dailyTarget: form.dailyTarget,
          endDays: form.endDays,
          strategy: form.strategy,
          verticalCreatorsOnly: form.verticalCreatorsOnly,
          outreachPacingMode: form.outreachPacingMode,
        }}
        creatorList={formIsCreatorList}
        timeZone={facts?.timezone ?? null}
        canAdoptStrategy={wizard.canAdoptDraftStrategy}
        onAdopt={draftCheck.adopt}
        onUndo={draftCheck.undo}
        onRetry={draftCheck.retry}
        onEditRequirements={wizard.editRequirements}
        onEditStrategy={() => wizard.goToStep(2)}
      />
      <div className="affiliate-wizard-review-grid">
        <ReviewGroup
          title={t("ecommerce.affiliateCampaign.wizardUi.reviewScope")}
          editStep={1}
          items={scopeItems}
          onEdit={wizard.goToStep}
        />
        <ReviewGroup
          title={t(key("wizardTarget"))}
          editStep={2}
          items={targetItems}
          onEdit={wizard.goToStep}
        />
        <ReviewGroup
          title={t("ecommerce.affiliateCampaign.wizardUi.contactGroupTitle")}
          editStep={2}
          items={contactItems}
          onEdit={wizard.goToStep}
        />
        <ReviewGroup
          title={t("ecommerce.affiliateCampaign.wizardUi.tabsLabel")}
          editStep={3}
          items={touchItems}
          onEdit={wizard.goToStep}
        />
      </div>
      <TkAlert tone="info" title={t(key("authorizationTitle"))}>
        {t(key("authorizationBody"))}
      </TkAlert>
      {isGuidedActive && (
        <TkPanel
          as="section"
          variant="subtle"
          padding="none"
          data-testid="affiliate-guided-step4-two-halves"
        >
          <TkPanelHeader
            headingLevel={4}
            title={t("onboardingAffiliate.step4TwoHalvesTitle")}
            actions={
              facts ? (
                <TkBadge
                  tone={
                    !shop.showAffiliateAiOffNotice
                      ? "success"
                      : aiEnablingOnLaunch
                        ? "info"
                        : "neutral"
                  }
                >
                  {!shop.showAffiliateAiOffNotice
                    ? t("shopSettings.values.on")
                    : aiEnablingOnLaunch
                      ? t("onboardingAffiliate.step4AiEnablingOnLaunchBadge")
                      : t("shopSettings.values.off")}
                </TkBadge>
              ) : undefined
            }
          />
          <TkPanelBody>
            <TkFormStack gap="sm">
              <div>
                <strong>{t("onboardingAffiliate.step4OutreachHalfLabel")}</strong>
                <TkText as="p" tone="muted" size="supporting">
                  {t("onboardingAffiliate.step4OutreachHalfBody")}
                </TkText>
              </div>
              <div>
                <strong>{t("onboardingAffiliate.step4AiHalfLabel")}</strong>
                <TkText as="p" tone="muted" size="supporting">
                  {!shop.showAffiliateAiOffNotice
                    ? t("onboardingAffiliate.step4AiOnBody")
                    : aiEnablingOnLaunch
                      ? t("onboardingAffiliate.step4AiWillEnableBody")
                      : t("onboardingAffiliate.step4AiOffBody")}
                </TkText>
              </div>
              {showEnableAi && (
                <TkCheckbox
                  data-testid="affiliate-step4-enable-ai-checkbox"
                  checked={shop.enableAffiliateAiOnCreate}
                  onChange={shop.setEnableAffiliateAiOnCreate}
                  label={t("onboardingAffiliate.step4EnableAiOnLaunchLabel")}
                />
              )}
            </TkFormStack>
          </TkPanelBody>
        </TkPanel>
      )}
      {!isGuidedActive && !editing && showEnableAi && (
        <TkPanel as="section" variant="subtle" padding="sm">
          <TkCheckbox
            data-testid="affiliate-step4-enable-ai-checkbox"
            checked={shop.enableAffiliateAiOnCreate}
            onChange={shop.setEnableAffiliateAiOnCreate}
            label={t("onboardingAffiliate.step4EnableAiOnLaunchLabel")}
          />
        </TkPanel>
      )}
    </TkFormStack>
  );
});
