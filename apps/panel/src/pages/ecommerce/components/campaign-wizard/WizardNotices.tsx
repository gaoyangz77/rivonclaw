import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import {
  TkAlert,
  TkBadge,
  TkButton,
  TkGuidedFocus as GuidedFocus,
  TkIconButton,
  TkList,
} from "../../../../components/design-system/index.js";
import { CloseIcon } from "../../../../components/icons.js";
import { setDemoModeActive, setFirstRunModalDismissed } from "../../../../lib/onboarding-state.js";
import { guidedStepCopyKeys } from "../../affiliate-campaign-form.js";
import type { AffiliateCampaignWizard } from "../../hooks/useAffiliateCampaignWizard.js";

/**
 * What sits above the step in a new Campaign's dialog: the guided-tour banner, and the notices
 * about the chosen shop (none connected, AI creator handling off, the daily limit missing).
 * Renders nothing when there is nothing to say.
 */
export const WizardNotices = observer(function WizardNotices({
  wizard,
  shopCount,
}: {
  wizard: AffiliateCampaignWizard;
  shopCount: number;
}) {
  const { t } = useTranslation();
  const { step, shop, editing, guidedMode, isGuidedActive } = wizard;
  const hasShop = shop.shopFacts !== null;
  const showAiOff =
    shop.showAffiliateAiOffNotice &&
    !shop.canEnableAffiliateAi &&
    !(step === 4 && isGuidedActive);
  const showPrereq =
    hasShop && shop.prereqIssues.blocksCampaign && (!shop.canAutoFixShopPrereqs || shop.prereqAutoFixFailed);
  // Only a new Campaign gets these: an edit keeps its shop and its settings.
  if (editing) return null;
  if (!guidedMode && shopCount > 0 && !showAiOff && !showPrereq) return null;

  const stepCopy = guidedStepCopyKeys(step);
  return (
    <>
      {guidedMode && (
        <TkAlert
          tone="info"
          data-testid="affiliate-guided-banner"
          data-guided-step={step}
          badge={<TkBadge tone="accent">{t("onboardingAffiliate.guidedBadge", { step })}</TkBadge>}
          title={t(stepCopy.titleKey)}
          actions={
            <>
              {step === 2 && (
                <GuidedFocus
                  active={isGuidedActive && !wizard.step2Ready}
                  label={t("onboardingAssistant.coachStep2ApplyDefaults")}
                  placement="bottom"
                  align="end"
                  inline
                >
                  <TkButton
                    variant="secondary"
                    size="sm"
                    onClick={wizard.applyStarterDefaults}
                    data-testid="affiliate-apply-starter-defaults"
                  >
                    {t("onboardingAffiliate.applyStarterDefaults")}
                  </TkButton>
                </GuidedFocus>
              )}
              <TkIconButton
                variant="ghost"
                size="sm"
                label={t("onboardingAffiliate.guidedExit")}
                onClick={() => wizard.setGuidedMode(false)}
                data-testid="affiliate-guided-dismiss"
              >
                <CloseIcon size={14} />
              </TkIconButton>
            </>
          }
        >
          <p>{t(stepCopy.bodyKey)}</p>
          <p data-testid="affiliate-guided-split-hint">{t("onboardingAffiliate.guidedSplitHint")}</p>
        </TkAlert>
      )}
      {shopCount === 0 && (
        <TkAlert
          tone="warning"
          data-testid="affiliate-no-shop-notice"
          title={t("onboardingAffiliate.guidedNoShopTitle")}
          actions={
            <TkButton
              variant="primary"
              size="sm"
              onClick={() => {
                setDemoModeActive(false);
                setFirstRunModalDismissed(false);
                wizard.close();
                wizard.setGuidedMode(false);
              }}
            >
              {t("onboardingAffiliate.guidedNoShopCta")}
            </TkButton>
          }
        >
          {t("onboardingAffiliate.guidedNoShopBody")}
        </TkAlert>
      )}
      {showAiOff && <AiOffNotice wizard={wizard} />}
      {showPrereq && <PrereqNotice wizard={wizard} />}
    </>
  );
});

function AiOffNotice({ wizard }: { wizard: AffiliateCampaignWizard }) {
  const { t } = useTranslation();
  const { shop } = wizard;
  return (
    <TkAlert
      tone="info"
      data-testid="affiliate-ai-off-notice"
      title={t("onboardingAffiliate.aiOffNoticeTitle")}
      actions={
        shop.canEnableAffiliateAi ? (
          <TkButton
            variant="secondary"
            size="sm"
            loading={shop.enablingAffiliateAi}
            disabled={shop.enablingAffiliateAi}
            onClick={() => void shop.enableShopAffiliateAi()}
            data-testid="affiliate-ai-enable-cta"
          >
            {t("onboardingAffiliate.aiOffNoticeAction")}
          </TkButton>
        ) : undefined
      }
    >
      {t("onboardingAffiliate.aiOffNoticeBody")}
    </TkAlert>
  );
}

function PrereqNotice({ wizard }: { wizard: AffiliateCampaignWizard }) {
  const { t } = useTranslation();
  const { shop } = wizard;
  return (
    <TkAlert
      tone="warning"
      data-testid="affiliate-prereq-notice"
      title={t("onboardingAffiliate.guidedPrereqTitle")}
      actions={
        shop.canAutoFixShopPrereqs ? (
          <TkButton
            variant="secondary"
            size="sm"
            loading={shop.configuringPrereqs}
            disabled={shop.configuringPrereqs}
            onClick={() => void shop.configureShopOutreachLimit()}
            data-testid="affiliate-prereq-fix-cta"
          >
            {shop.configuringPrereqs
              ? t("onboardingAffiliate.guidedPrereqFixing")
              : t("onboardingAffiliate.guidedPrereqAction")}
          </TkButton>
        ) : undefined
      }
    >
      <TkList>
        {shop.prereqIssues.missingDailyOutreachLimit && (
          <li>{t("onboardingAffiliate.guidedPrereqOutreachLimit")}</li>
        )}
      </TkList>
    </TkAlert>
  );
}
