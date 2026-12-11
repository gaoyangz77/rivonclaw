import { useMemo } from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import {
  TkActionCard,
  TkAlert,
  TkBadge,
  TkButton,
  TkIconButton,
  TkPanel,
  TkPanelBody,
  TkPanelHeader,
  useTkExitPresence,
  type TkBadgeTone,
} from "../design-system/index.js";
import { X } from "lucide-react";
import {
  CHAT_ONBOARDING_REQUIRED_COUNT,
  dismissModuleGuide,
  resolveEffectiveMilestones,
  shouldShowModuleNuxBanner,
  useOnboardingState,
} from "../../lib/onboarding-state.js";
import { useEntityStore } from "../../store/EntityStoreProvider.js";
import { GuidedFocus } from "./GuidedCoach.js";
import { onboardingGuideStepKeys } from "./OnboardingGuideEntry.js";
import "./ModuleNuxBanner.css";

/** A dismissed guide banner fades out over this long before it leaves the layout. */
const BANNER_EXIT_MS = 120;

interface GuideBannerProps {
  tone: "info" | "success" | "warning";
  badge?: { label: string; tone: TkBadgeTone };
  title: string;
  description: string;
  cta?: { label: string; onClick: () => void; loading: boolean; disabled: boolean };
  dismissLabel: string;
  onDismiss: () => void;
  /** The seller dismissed it: the banner fades out before its owner unmounts it. */
  closing: boolean;
  className?: string;
  "data-testid": string;
}

/**
 * The dismissible guide banner both `ModuleNuxBanner` (a module page) and `RulesGuideBanner` (a
 * rules page) render: a `TkAlert` with a badge before the title, an optional call to action and a
 * dismiss button.
 */
function GuideBanner({
  tone,
  badge,
  title,
  description,
  cta,
  dismissLabel,
  onDismiss,
  closing,
  className,
  "data-testid": testId,
}: GuideBannerProps) {
  return (
    <TkAlert
      tone={tone}
      badge={
        badge ? (
          <TkBadge tone={badge.tone} dot>
            {badge.label}
          </TkBadge>
        ) : undefined
      }
      title={title}
      className={className ? `tk-v1-reveal ${className}` : "tk-v1-reveal"}
      data-state={closing ? "closed" : "open"}
      data-testid={testId}
      actions={
        cta ? (
          <TkButton
            variant="primary"
            size="sm"
            loading={cta.loading}
            disabled={cta.disabled}
            onClick={cta.onClick}
          >
            {cta.label}
          </TkButton>
        ) : undefined
      }
      onDismiss={onDismiss}
      dismissLabel={dismissLabel}
    >
      {description}
    </TkAlert>
  );
}

export type ModuleNuxKey = "afterSale" | "badReview" | "ads";

export interface ModuleNuxBannerProps {
  moduleKey: ModuleNuxKey;
  title: string;
  description: string;
  badgeLabel?: string;
  badgeTone?: TkBadgeTone;
  tone?: "info" | "success" | "warning";
  ctaLabel?: string;
  onCtaClick?: () => void;
  ctaLoading?: boolean;
  ctaDisabled?: boolean;
  alreadyConfigured?: boolean;
  dismissLabel?: string;
  className?: string;
  "data-testid"?: string;
}

export const ModuleNuxBanner = observer(function ModuleNuxBanner({
  moduleKey,
  title,
  description,
  badgeLabel,
  badgeTone = "info",
  tone = "info",
  ctaLabel,
  onCtaClick,
  ctaLoading = false,
  ctaDisabled = false,
  alreadyConfigured = false,
  dismissLabel,
  className,
  "data-testid": testId,
}: ModuleNuxBannerProps) {
  const { t } = useTranslation();
  const onboarding = useOnboardingState();
  const entityStore = useEntityStore();

  const isOwner = entityStore.currentUser?.isOwner ?? true;
  const shops = entityStore.shops ?? [];
  const effectiveMilestones = resolveEffectiveMilestones(onboarding, {
    shopCount: shops.length,
    hasAnyCsEnabled: shops.some((shop) => Boolean(shop.services?.customerService?.enabled)),
  });
  const allCoreDone = onboardingGuideStepKeys().every((key) => effectiveMilestones[key]);
  const presence = useTkExitPresence(
    shouldShowModuleNuxBanner(onboarding, {
      moduleKey,
      isOwner,
      allCoreDone,
      alreadyConfigured,
    }),
    BANNER_EXIT_MS,
  );

  if (!presence.present) {
    return null;
  }

  return (
    <GuideBanner
      tone={tone}
      badge={badgeLabel ? { label: badgeLabel, tone: badgeTone } : undefined}
      title={title}
      description={description}
      cta={
        ctaLabel && onCtaClick
          ? { label: ctaLabel, onClick: onCtaClick, loading: ctaLoading, disabled: ctaDisabled }
          : undefined
      }
      dismissLabel={dismissLabel ?? t("onboardingModules.dismissGuide")}
      onDismiss={() => dismissModuleGuide(moduleKey)}
      closing={presence.closing}
      className={className}
      data-testid={testId ?? `module-nux-banner-${moduleKey}`}
    />
  );
});

export interface StoreDiagnosticPromptItem {
  id: "checkup" | "ads" | "csPlaybook";
  label: string;
  prompt: string;
}

export interface StoreDiagnosticContext {
  shopName: string | null;
  prompts: StoreDiagnosticPromptItem[];
}

/**
 * The diagnosis cards send the shop's name to the real assistant, so they exist only for a real
 * shop: demo mode has no shop the assistant could look up.
 */
export function useStoreDiagnosticPrompts(): StoreDiagnosticContext {
  const { t } = useTranslation();
  const entityStore = useEntityStore();

  const shops = entityStore.shops;
  const primaryShop =
    shops.find((shop) => shop.authStatus === "AUTHORIZED") ?? shops[0] ?? null;
  const shopName = primaryShop
    ? primaryShop.alias?.trim() || primaryShop.shopName || primaryShop.platformShopId
    : null;

  return useMemo(() => {
    if (!shopName) {
      return { shopName: null, prompts: [] };
    }
    return {
      shopName,
      prompts: [
        {
          id: "checkup",
          label: t("onboardingModules.chatDiagCheckupLabel"),
          prompt: t("onboardingModules.chatDiagCheckupPrompt", { shopName }),
        },
        {
          id: "ads",
          label: t("onboardingModules.chatDiagAdsLabel"),
          prompt: t("onboardingModules.chatDiagAdsPrompt", { shopName }),
        },
        {
          id: "csPlaybook",
          label: t("onboardingModules.chatDiagCsPlaybookLabel"),
          prompt: t("onboardingModules.chatDiagCsPlaybookPrompt", { shopName }),
        },
      ],
    };
  }, [shopName, t]);
}

export const StoreDiagnosticPromptStrip = observer(function StoreDiagnosticPromptStrip({
  shopName,
  prompts,
  onSelectPrompt,
  highlighted = false,
  className,
}: {
  shopName: string;
  prompts: StoreDiagnosticPromptItem[];
  onSelectPrompt: (prompt: string, topicId?: string) => void;
  highlighted?: boolean;
  className?: string;
}) {
  const { t } = useTranslation();
  const onboarding = useOnboardingState();
  const entityStore = useEntityStore();
  const isOwner = entityStore.currentUser?.isOwner ?? true;

  if (
    prompts.length === 0 ||
    !isOwner ||
    onboarding.milestones.chatDiagnosisDone ||
    onboarding.dismissedModuleGuides.chatDiagnosis ||
    onboarding.assistantDismissed
  ) {
    return null;
  }

  const dismissLabel = t("onboardingModules.dismissGuide");
  const triedTopics = onboarding.chatOnboardingTriedTopics;
  const doneCount = Math.min(CHAT_ONBOARDING_REQUIRED_COUNT, triedTopics.length);
  const remainingCount = Math.max(0, CHAT_ONBOARDING_REQUIRED_COUNT - doneCount);
  const subtitle =
    doneCount === 0
      ? t("onboardingModules.chatDiagSectionSubtitle")
      : remainingCount > 0
        ? t("onboardingModules.chatDiagSectionProgressSubtitle", {
            done: doneCount,
            total: CHAT_ONBOARDING_REQUIRED_COUNT,
            remaining: remainingCount,
          })
        : t("onboardingModules.chatDiagSectionFinishingSubtitle", {
            total: CHAT_ONBOARDING_REQUIRED_COUNT,
          });
  const focusLabel =
    doneCount > 0 && remainingCount > 0
      ? t("onboardingModules.chatDiagGuidedFocusRemaining", { remaining: remainingCount })
      : t("onboardingModules.chatDiagGuidedFocusLabel");

  return (
    <GuidedFocus
      active={highlighted && remainingCount > 0}
      label={focusLabel}
      placement="top"
      autoScroll
    >
      <TkPanel
        variant="subtle"
        padding="none"
        className={className ? `tk-v1-reveal ${className}` : "tk-v1-reveal"}
        data-testid="store-diagnostic-strip"
      >
        <TkPanelHeader
          headingLevel={3}
          title={t("onboardingModules.chatDiagnosisTitle", { shopName })}
          description={subtitle}
          actions={
            <>
              {!onboarding.milestones.chatDiagnosisDone ? (
                <span data-testid="store-diag-progress-badge">
                  <TkBadge
                    tone={doneCount >= CHAT_ONBOARDING_REQUIRED_COUNT ? "success" : "info"}
                  >
                    {t("onboardingModules.chatDiagPendingBadge", {
                      done: doneCount,
                      total: CHAT_ONBOARDING_REQUIRED_COUNT,
                    })}
                  </TkBadge>
                </span>
              ) : null}
              <TkIconButton
                label={dismissLabel}
                variant="ghost"
                size="sm"
                data-testid="store-diagnostic-strip-dismiss"
                onClick={() => dismissModuleGuide("chatDiagnosis")}
              >
                <X size={16} aria-hidden="true" />
              </TkIconButton>
            </>
          }
        />
        <TkPanelBody>
          <div className="store-diag-grid">
            {prompts.map((item) => {
              const tried = triedTopics.includes(item.id);
              return (
                <TkActionCard
                  key={item.id}
                  interactive
                  title={item.label}
                  description={item.prompt}
                  status={
                    tried ? (
                      <span data-testid={`store-diag-tried-${item.id}`}>
                        <TkBadge tone="success">
                          {t("onboardingModules.chatDiagCardTriedBadge")}
                        </TkBadge>
                      </span>
                    ) : undefined
                  }
                  data-testid={`store-diag-card-${item.id}`}
                  data-tried={tried ? "true" : "false"}
                  onClick={() => onSelectPrompt(item.prompt, item.id)}
                />
              );
            })}
          </div>
        </TkPanelBody>
      </TkPanel>
    </GuidedFocus>
  );
});

export const RulesGuideBanner = observer(function RulesGuideBanner({
  moduleKey,
  badgeLabel,
  title,
  description,
}: {
  moduleKey: "csRulesPageNux" | "affiliateRulesPageNux";
  badgeLabel: string;
  title: string;
  description: string;
}) {
  const { t } = useTranslation();
  const onboarding = useOnboardingState();
  const entityStore = useEntityStore();
  const isOwner = entityStore.currentUser?.isOwner ?? true;
  const presence = useTkExitPresence(
    isOwner && !onboarding.dismissedModuleGuides[moduleKey],
    BANNER_EXIT_MS,
  );

  if (!presence.present) {
    return null;
  }

  return (
    <GuideBanner
      tone="info"
      badge={{ label: badgeLabel, tone: "info" }}
      title={title}
      description={description}
      dismissLabel={t("onboardingModules.dismissGuide")}
      onDismiss={() => dismissModuleGuide(moduleKey)}
      closing={presence.closing}
      data-testid={`rules-guide-banner-${moduleKey}`}
    />
  );
});
