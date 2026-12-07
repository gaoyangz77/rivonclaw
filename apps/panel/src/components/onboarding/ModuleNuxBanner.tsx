import { useMemo } from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import {
  TkAlert,
  TkBadge,
  TkButton,
  TkPanel,
  useTkExitPresence,
  type TkBadgeTone,
} from "../design-system/index.js";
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

  const resolvedDismissLabel = dismissLabel ?? t("onboardingModules.dismissGuide");

  return (
    <TkPanel
      variant="subtle"
      padding="none"
      className={
        className ? `module-nux-banner tk-v1-reveal ${className}` : "module-nux-banner tk-v1-reveal"
      }
      data-state={presence.closing ? "closed" : "open"}
      data-testid={testId ?? `module-nux-banner-${moduleKey}`}
    >
      <TkAlert
        tone={tone}
        className="module-nux-banner-alert"
        actions={
          <div className="module-nux-banner-actions">
            {ctaLabel && onCtaClick ? (
              <TkButton
                variant="primary"
                size="sm"
                loading={ctaLoading}
                disabled={ctaDisabled}
                onClick={onCtaClick}
              >
                {ctaLabel}
              </TkButton>
            ) : null}
            <TkButton
              variant="ghost"
              size="sm"
              className="module-nux-banner-dismiss"
              aria-label={resolvedDismissLabel}
              title={resolvedDismissLabel}
              onClick={() => dismissModuleGuide(moduleKey)}
            >
              ×
            </TkButton>
          </div>
        }
      >
        <div className="module-nux-banner-row" title={description}>
          {badgeLabel ? (
            <TkBadge tone={badgeTone} dot>
              {badgeLabel}
            </TkBadge>
          ) : null}
          <strong className="module-nux-banner-title">{title}</strong>
          <span className="module-nux-banner-desc">{description}</span>
        </div>
      </TkAlert>
    </TkPanel>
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
        padding="sm"
        className={className ? `store-diag-panel tk-v1-reveal ${className}` : "store-diag-panel tk-v1-reveal"}
        data-testid="store-diagnostic-strip"
      >
        <div className="store-diag-top">
          <span className="store-diag-title-group">
            <span>{t("onboardingModules.chatDiagnosisTitle", { shopName })}</span>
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
          </span>
          <div className="module-nux-banner-actions">
            <span className="store-diag-subtitle">{subtitle}</span>
            <TkButton
              variant="ghost"
              size="sm"
              className="module-nux-banner-dismiss"
              data-testid="store-diagnostic-strip-dismiss"
              aria-label={dismissLabel}
              title={dismissLabel}
              onClick={() => dismissModuleGuide("chatDiagnosis")}
            >
              ×
            </TkButton>
          </div>
        </div>
        <div className="store-diag-grid">
          {prompts.map((item) => {
            const tried = triedTopics.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                className="store-diag-card"
                data-testid={`store-diag-card-${item.id}`}
                data-tried={tried ? "true" : "false"}
                onClick={() => onSelectPrompt(item.prompt, item.id)}
              >
                <span className="store-diag-card-head">
                  <span className="store-diag-card-label">{item.label}</span>
                  {tried ? (
                    <span data-testid={`store-diag-tried-${item.id}`}>
                      <TkBadge tone="success">
                        {t("onboardingModules.chatDiagCardTriedBadge")}
                      </TkBadge>
                    </span>
                  ) : null}
                </span>
                <span className="store-diag-card-prompt">{item.prompt}</span>
              </button>
            );
          })}
        </div>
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

  const dismissLabel = t("onboardingModules.dismissGuide");

  return (
    <TkPanel
      variant="subtle"
      padding="none"
      className="module-nux-banner tk-v1-reveal"
      data-state={presence.closing ? "closed" : "open"}
      data-testid={`rules-guide-banner-${moduleKey}`}
    >
      <TkAlert
        tone="info"
        className="module-nux-banner-alert"
        actions={
          <div className="module-nux-banner-actions">
            <TkButton
              variant="ghost"
              size="sm"
              className="module-nux-banner-dismiss"
              aria-label={dismissLabel}
              title={dismissLabel}
              onClick={() => dismissModuleGuide(moduleKey)}
              data-testid={`rules-guide-dismiss-${moduleKey}`}
            >
              ×
            </TkButton>
          </div>
        }
      >
        <div className="module-nux-banner-row" title={description}>
          <TkBadge tone="info" dot>
            {badgeLabel}
          </TkBadge>
          <strong className="module-nux-banner-title">{title}</strong>
          <span className="module-nux-banner-desc">{description}</span>
        </div>
      </TkAlert>
    </TkPanel>
  );
});
