import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import { useAffiliateAccess } from "../../../../hooks/useAffiliateAccess.js";
import {
  TkAlert,
  TkButton,
  TkCheckbox,
  TkChoiceCards,
  TkChoiceSelect,
  TkDisclosure,
  TkField,
  TkFormGroup,
  TkFormRow,
  TkFormStack,
  TkGuidedFocus as GuidedFocus,
  TkInfoTip,
  TkList,
  TkStepIntro,
  TkText,
  TkTextArea,
  type TkChoiceCardOption,
} from "../../../../components/design-system/index.js";
import { campaignStrategyOffered } from "../../affiliate-campaign-access.js";
import {
  CAMPAIGN_SEARCH_PLAN_GUIDANCE_MAX_LENGTH,
  type CampaignForm,
} from "../../affiliate-campaign-form.js";
import { campaignAiReadinessNote, marketplaceEnumLabel } from "../../affiliate-campaign-view.js";
import type { AffiliateCampaignWizard } from "../../hooks/useAffiliateCampaignWizard.js";
import { AffiliateCampaignCreatorListSection } from "../AffiliateCampaignCreatorList.js";
import {
  AffiliateCampaignGuidancePreview,
  AffiliateCampaignGuidanceUsage,
} from "../AffiliateCampaignGuidance.js";

const OUTREACH_LIMIT_KEYS = [
  "protectionLimit",
  "sameProductLimit",
  "cadenceLimit",
  "relationshipDoesNotBlock",
  "replyHandoff",
] as const;

function Preference({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return <TkCheckbox label={label} description={hint} checked={checked} onChange={onChange} />;
}

/** Step 2: where the creators come from, how fast and how long to reach them, and who they reply to. */
export const WizardTargetStep = observer(function WizardTargetStep({
  wizard,
  aiReadiness,
  aiReadinessLoading,
}: {
  wizard: AffiliateCampaignWizard;
  aiReadiness: GQL.AffiliateCampaignAiReadiness | null;
  aiReadinessLoading: boolean;
}) {
  const { t } = useTranslation();
  const access = useAffiliateAccess();
  const { form, editing, formIsCreatorList, isGuidedActive, guidance, refs } = wizard;
  const key = (suffix: string) => `ecommerce.affiliateCampaign.${suffix}`;
  const wizardUi = (suffix: string) => key(`wizardUi.${suffix}`);
  // An edit always shows the Campaign's own strategy, even one the login could no longer create
  // (a BD whose search switch was turned off after it made a search Campaign).
  const offered = (strategy: GQL.AffiliateCampaignSelectionStrategy) =>
    campaignStrategyOffered(access.campaignStrategies, strategy) ||
    (editing && form.strategy === strategy);
  const setStrategy = (strategy: GQL.AffiliateCampaignSelectionStrategy) =>
    wizard.updateForm("strategy", strategy);

  const sourceOptions: Array<TkChoiceCardOption<CampaignForm["strategy"]>> = [];
  if (offered(GQL.AffiliateCampaignSelectionStrategy.MarketplaceRules)) {
    sourceOptions.push({
      value: GQL.AffiliateCampaignSelectionStrategy.MarketplaceRules,
      title: t(key("strategyRuleTitle")),
      description: t(key("strategyRuleDescription")),
      note: t(key("strategyRuleOrder")),
      disabled: wizard.strategyLockedToCreatorList,
    });
  }
  if (offered(GQL.AffiliateCampaignSelectionStrategy.AiPreApproval)) {
    sourceOptions.push({
      value: GQL.AffiliateCampaignSelectionStrategy.AiPreApproval,
      title: t(key("strategyMlTitle")),
      description: t(key("strategyMlDescription")),
      note: campaignAiReadinessNote(aiReadiness, aiReadinessLoading, t),
      tip: <TkInfoTip placement="bottom" label={t(key("screening.aiModeTooltip"))} />,
      disabled: !aiReadiness?.ready || wizard.strategyLockedToCreatorList,
    });
  }
  if (offered(GQL.AffiliateCampaignSelectionStrategy.CreatorList)) {
    sourceOptions.push({
      value: GQL.AffiliateCampaignSelectionStrategy.CreatorList,
      title: t(key("creatorList.strategyTitle")),
      description: t(key("creatorList.strategyDescription")),
      note: t(key("creatorList.strategyOrder")),
      disabled: wizard.strategyLockedToSearch,
    });
  }

  return (
    <TkFormStack data-testid="affiliate-wizard-step-2">
      <TkStepIntro title={t(key("stepTargetTitle"))}>{t(key("stepTargetDescription"))}</TkStepIntro>

      <TkFormGroup
        title={t(wizardUi("sourceGroupTitle"))}
        description={editing ? t(wizardUi("sourceLockedHint")) : undefined}
      >
        <TkChoiceCards
          label={t(wizardUi("sourceGroupTitle"))}
          options={sourceOptions}
          value={form.strategy}
          onChange={setStrategy}
        />
        {formIsCreatorList ? (
          <AffiliateCampaignCreatorListSection
            draft={wizard.creatorListFile.draft}
            existingTotal={editing ? wizard.editingCreatorListTotal : null}
            onFile={(file) => void wizard.creatorListFile.readFile(file)}
            onDownloadTemplate={() => void wizard.downloadCreatorListTemplate()}
          />
        ) : (
          <>
            <TkText as="p" size="supporting" tone="secondary">
              <strong>
                {wizard.capabilitiesLoading
                  ? t(key("loadingCapabilities"))
                  : wizard.capabilities
                    ? t(key("providerRulesReady"), { market: wizard.capabilities.market })
                    : t(key("providerRulesUnavailable"))}
              </strong>
              {" · "}
              {t(key("providerRulesAuthority"))}
            </TkText>
            <GuidedFocus
              active={isGuidedActive && wizard.step2Ready}
              label={t("onboardingAssistant.coachStep2GuidanceOptional")}
              placement="top"
              autoScroll
            >
              <TkFormStack gap="sm">
                <TkTextArea
                  ref={(node) => {
                    refs.targetFieldRefs.current.searchPlanGuidance = node;
                  }}
                  label={t(key("searchPlanGuidance"))}
                  value={form.searchPlanGuidance}
                  maxLength={CAMPAIGN_SEARCH_PLAN_GUIDANCE_MAX_LENGTH}
                  size="sm"
                  rows={3}
                  error={wizard.targetFieldError("searchPlanGuidance")}
                  hint={t(key("guidance.hint"), { count: form.searchPlanGuidance.length })}
                  onChange={(event) => wizard.updateForm("searchPlanGuidance", event.target.value)}
                  placeholder={t(key("searchPlanGuidancePlaceholder"))}
                />
                <AffiliateCampaignGuidanceUsage
                  capabilities={wizard.capabilities}
                  marketplaceLabel={marketplaceEnumLabel}
                />
              </TkFormStack>
            </GuidedFocus>
            {guidance.currentInput && (
              <AffiliateCampaignGuidancePreview
                state={guidance.state}
                stale={guidance.state !== null && !guidance.isCurrent}
                onRequest={guidance.request}
              />
            )}
          </>
        )}
      </TkFormGroup>

      <div className="affiliate-wizard-columns">
        <TkFormGroup title={t(wizardUi("paceGroupTitle"))}>
          <TkChoiceSelect
            label={t(key("pacing.label"))}
            width="md"
            value={form.outreachPacingMode}
            hint={t(
              `ecommerce.affiliateCampaign.pacing.${form.outreachPacingMode === GQL.AffiliateCampaignOutreachPacingMode.Fast ? "fastHint" : "uniformHint"}`,
            )}
            onChange={(value) =>
              wizard.updateForm(
                "outreachPacingMode",
                value as GQL.AffiliateCampaignOutreachPacingMode,
              )
            }
            options={[
              {
                value: GQL.AffiliateCampaignOutreachPacingMode.Uniform,
                label: t(key("pacing.uniform")),
              },
              { value: GQL.AffiliateCampaignOutreachPacingMode.Fast, label: t(key("pacing.fast")) },
            ]}
          />
          <TkFormRow columns={2}>
            <TkField
              ref={(node) => {
                refs.targetFieldRefs.current.dailyTarget = node;
              }}
              label={t(key("dailyTarget"))}
              width="xs"
              type="number"
              min={1}
              value={form.dailyTarget}
              error={wizard.targetFieldError("dailyTarget")}
              onChange={(event) => wizard.updateForm("dailyTarget", event.target.value)}
            />
            <TkField
              ref={(node) => {
                refs.targetFieldRefs.current.endDays = node;
              }}
              label={t(key("endDays"))}
              suffix={t(key("endDaysUnit"))}
              width="xs"
              type="number"
              min={1}
              max={365}
              step="1"
              value={form.endDays}
              error={wizard.targetFieldError("endDays")}
              hint={t(key("endDaysHint"))}
              onChange={(event) => wizard.updateForm("endDays", event.target.value)}
            />
          </TkFormRow>
          <TkText as="p" size="supporting" tone="muted">
            {t(key("dynamicRiskControlHint"))}
          </TkText>
          <TkDisclosure
            label={t(key("automaticOutreachLimits"))}
            count={OUTREACH_LIMIT_KEYS.length}
          >
            <TkText as="p" size="supporting" tone="muted">
              {t(key("automaticOutreachLimitsDescription"))}
            </TkText>
            <TkList>
              {OUTREACH_LIMIT_KEYS.map((limit) => (
                <li key={limit}>{t(key(limit))}</li>
              ))}
            </TkList>
          </TkDisclosure>
        </TkFormGroup>

        <TkFormGroup title={t(wizardUi("contactGroupTitle"))}>
          <TkField
            ref={(node) => {
              refs.targetFieldRefs.current.sellerContactEmail = node;
            }}
            label={t(key("sellerContactEmail"))}
            width="lg"
            type="email"
            required
            aria-required="true"
            value={form.sellerContactEmail}
            error={wizard.targetFieldError("sellerContactEmail")}
            hint={
              wizard.sellerContactEmailPrefilled
                ? `${t(key("sellerContactEmailPrefilled"))} ${t(key("sellerContactEmailHint"))}`
                : t(key("sellerContactEmailHint"))
            }
            onChange={(event) => wizard.changeSellerContactEmail(event.target.value)}
          />
          <TkField
            ref={(node) => {
              refs.targetFieldRefs.current.sellerContactWhatsapp = node;
            }}
            label={t(key("sellerContactWhatsapp"))}
            width="md"
            type="tel"
            value={form.sellerContactWhatsapp}
            placeholder={t(key("sellerContactWhatsappPlaceholder"))}
            error={wizard.targetFieldError("sellerContactWhatsapp")}
            hint={t(key("sellerContactWhatsappHint"))}
            onChange={(event) => wizard.updateForm("sellerContactWhatsapp", event.target.value)}
          />
          <Preference
            label={t(key("sampleApprovalExempt"))}
            hint={t(key("sampleApprovalExemptHint"))}
            checked={form.isSampleApprovalExempt}
            onChange={(checked) => wizard.updateForm("isSampleApprovalExempt", checked)}
          />
          {formIsCreatorList && (
            <Preference
              label={t(key("reachProtectedCreators"))}
              hint={t(key("reachProtectedCreatorsHint"))}
              checked={form.reachProtectedCreators}
              onChange={(checked) => wizard.updateForm("reachProtectedCreators", checked)}
            />
          )}
          {wizard.formCampaignIsBdCreated && (
            <Preference
              label={t(key("excludeOtherBdCreators"))}
              hint={t(key("excludeOtherBdCreatorsHint"))}
              checked={form.excludeOtherBusinessDevelopersCreators}
              onChange={(checked) =>
                wizard.updateForm("excludeOtherBusinessDevelopersCreators", checked)
              }
            />
          )}
          {!formIsCreatorList && (
            <Preference
              label={t(key("verticalCreatorsOnly"))}
              hint={t(key("verticalCreatorsOnlyHint"))}
              checked={form.verticalCreatorsOnly}
              onChange={(checked) => wizard.updateForm("verticalCreatorsOnly", checked)}
            />
          )}
        </TkFormGroup>
      </div>

      {isGuidedActive && (
        <TkAlert
          tone="info"
          data-testid="affiliate-guided-step2-rules-tip"
          title={t("onboardingAffiliate.step2RulesTitle")}
          actions={
            <TkButton
              type="button"
              variant="secondary"
              size="sm"
              data-testid="affiliate-guided-open-rules"
              onClick={() => wizard.navigateFromGuide("/commerce/affiliate/rules")}
            >
              {t("onboardingAffiliate.step2RulesCta")}
            </TkButton>
          }
        >
          {t("onboardingAffiliate.step2RulesBody")}
        </TkAlert>
      )}
    </TkFormStack>
  );
});
