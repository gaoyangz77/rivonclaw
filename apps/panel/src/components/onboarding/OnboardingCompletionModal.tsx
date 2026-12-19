import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import {
  TkActionCard,
  TkAlert,
  TkBadge,
  TkButton,
  TkCluster,
  TkModal,
  TkModalBody,
  TkModalFooter,
  TkModalHeader,
  TkPersonaBadge,
  TkSection,
  TkStack,
  TkStaggerGroup,
  TkStaggerItem,
} from "../design-system/index.js";
import { EXTERNAL_LINKS } from "../../lib/external-links.js";
import {
  closeOnboardingCompletionModal,
  dismissModuleGuide,
  setAssistantDismissed,
  useOnboardingAssistantUi,
} from "../../lib/onboarding-state.js";
import { onboardingGuideStepKeys } from "./OnboardingGuideEntry.js";
import { ONBOARDING_PERSONAS } from "./onboarding-catalog.js";
import "./OnboardingCompletionModal.css";

interface OnboardingCompletionModalProps {
  onNavigate: (path: string) => void;
}

export const OnboardingCompletionModal = observer(function OnboardingCompletionModal({
  onNavigate,
}: OnboardingCompletionModalProps) {
  const { t, i18n } = useTranslation();
  const assistantUi = useOnboardingAssistantUi();

  const stepKeys = onboardingGuideStepKeys();
  const manualUrl = EXTERNAL_LINKS.manual(i18n.resolvedLanguage ?? i18n.language ?? "en");

  function handleKeepGuideAndClose() {
    dismissModuleGuide("onboardingCompletionModal");
    closeOnboardingCompletionModal();
  }

  function handleStartUsing() {
    dismissModuleGuide("onboardingCompletionModal");
    setAssistantDismissed(true);
    closeOnboardingCompletionModal();
  }

  function handleExploreRoute(path: string) {
    dismissModuleGuide("onboardingCompletionModal");
    closeOnboardingCompletionModal();
    onNavigate(path);
  }

  const completedBadges: Array<{ key: string; label: string }> = [
    { key: "shop", label: t("onboardingModules.completionBadgeShop") },
    { key: "affiliate", label: t("onboardingModules.completionBadgeAffiliate") },
    { key: "cs", label: t("onboardingModules.completionBadgeCs") },
  ];
  if (stepKeys.includes("chatDiagnosisDone")) {
    completedBadges.push({ key: "chat", label: t("onboardingModules.completionBadgeChat") });
  }

  const exploreCards = [
    {
      id: "cs-rules",
      title: t("onboardingModules.completionCardCsRulesTitle"),
      desc: t("onboardingModules.completionCardCsRulesDesc"),
      cta: t("onboardingModules.completionCardCsRulesCta"),
      path: "/commerce/customer-service/rules",
    },
    {
      id: "affiliate-rules",
      title: t("onboardingModules.completionCardAffiliateRulesTitle"),
      desc: t("onboardingModules.completionCardAffiliateRulesDesc"),
      cta: t("onboardingModules.completionCardAffiliateRulesCta"),
      path: "/commerce/affiliate/rules",
    },
    {
      id: "product-knowledge",
      title: t("onboardingModules.completionCardKnowledgeTitle"),
      desc: t("onboardingModules.completionCardKnowledgeDesc"),
      cta: t("onboardingModules.completionCardKnowledgeCta"),
      path: "/commerce/product-knowledge",
    },
  ];

  return (
    <TkModal
      isOpen={assistantUi.completionModalOpen}
      onClose={handleKeepGuideAndClose}
      hideHeader
      size="lg"
      padding="none"
      title={t("onboardingModules.completionTitle")}
    >
      {/* The one onboarding finish moment: an AI Teal to success sweep across the top, once. */}
      <TkModalHeader
        className="tk-v1-graduate"
        eyebrow={t("onboardingModules.completionEyebrow")}
        title={t("onboardingModules.completionTitle")}
        description={t("onboardingModules.completionSubtitle")}
      />

      <TkModalBody scroll>
        <TkStack gap="md" data-testid="onboarding-completion-modal">
          <TkCluster gap="sm">
            {completedBadges.map((badge) => (
              <TkBadge key={badge.key} tone="success" dot>
                {badge.label}
              </TkBadge>
            ))}
          </TkCluster>

          <TkSection
            title={t("onboardingHub.completion.teamTitle")}
            headingLevel={3}
            action={
              <TkButton
                variant="secondary"
                size="sm"
                data-testid="onboarding-completion-open-atlas"
                onClick={() => handleExploreRoute("/onboarding")}
              >
                {t("onboardingHub.completion.openAtlasCta")}
              </TkButton>
            }
          >
            <div className="onboarding-completion-team" data-testid="onboarding-completion-team">
              {ONBOARDING_PERSONAS.map((persona) => (
                <TkPersonaBadge
                  key={persona.id}
                  src={persona.portrait}
                  name={t(persona.nameKey)}
                  title={t(persona.titleKey)}
                  size="sm"
                />
              ))}
            </div>
          </TkSection>

          <TkSection title={t("onboardingModules.completionExploreHeading")} headingLevel={3}>
            {/* What to explore next arrives in a short stagger after the finish sweep. */}
            <TkStaggerGroup className="onboarding-completion-grid">
              {exploreCards.map((card, index) => (
                <TkStaggerItem key={card.id} index={index} className="onboarding-completion-card-slot">
                  <TkActionCard
                    headingLevel={4}
                    title={card.title}
                    description={card.desc}
                  >
                    <TkButton
                      variant="secondary"
                      size="sm"
                      data-testid={`onboarding-completion-go-${card.id}`}
                      onClick={() => handleExploreRoute(card.path)}
                    >
                      {card.cta}
                    </TkButton>
                  </TkActionCard>
                </TkStaggerItem>
              ))}

              <TkStaggerItem index={exploreCards.length} className="onboarding-completion-card-slot">
                <TkActionCard
                  headingLevel={4}
                  title={t("onboardingModules.completionCardManualTitle")}
                  description={t("onboardingModules.completionCardManualDesc")}
                >
                  <TkButton
                    variant="secondary"
                    size="sm"
                    href={manualUrl}
                    target="_blank"
                    data-testid="onboarding-completion-manual-link"
                    onClick={() => dismissModuleGuide("onboardingCompletionModal")}
                  >
                    {t("onboardingModules.completionCardManualCta")}
                  </TkButton>
                </TkActionCard>
              </TkStaggerItem>
            </TkStaggerGroup>
          </TkSection>

          <TkAlert tone="info">{t("onboardingModules.completionChatTip")}</TkAlert>
        </TkStack>
      </TkModalBody>

      <TkModalFooter
        cancel={
          <TkButton
            variant="ghost"
            onClick={handleKeepGuideAndClose}
            data-testid="onboarding-completion-keep-guide"
          >
            {t("onboardingModules.completionKeepGuideCta")}
          </TkButton>
        }
        primary={
          <TkButton
            variant="primary"
            onClick={handleStartUsing}
            data-testid="onboarding-completion-start-using"
          >
            {t("onboardingModules.completionPrimaryCta")}
          </TkButton>
        }
      />
    </TkModal>
  );
});
