import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import {
  TkAlert,
  TkBadge,
  TkButton,
  TkPanel,
  type TkBadgeTone,
} from "../design-system/index.js";
import {
  DEMO_STORE_FIXTURE,
  dismissModuleGuide,
  useOnboardingState,
} from "../../lib/onboarding-state.js";
import { useEntityStore } from "../../store/EntityStoreProvider.js";
import "./ModuleNuxBanner.css";

export type ModuleNuxKey = "afterSale" | "badReview" | "ads" | "productKnowledge";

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
  dismissLabel?: string;
  className?: string;
  "data-testid"?: string;
}

export function ModuleNuxBanner({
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
  dismissLabel,
  className,
  "data-testid": testId,
}: ModuleNuxBannerProps) {
  const { t } = useTranslation();
  const onboarding = useOnboardingState();

  if (onboarding.dismissedModuleGuides[moduleKey]) {
    return null;
  }

  const resolvedDismissLabel = dismissLabel ?? t("onboardingModules.dismissGuide");

  return (
    <TkPanel
      variant="subtle"
      padding="none"
      className={className ? `module-nux-banner ${className}` : "module-nux-banner"}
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
}

export interface StoreDiagnosticPromptItem {
  id: "checkup" | "affiliate" | "csPlaybook";
  label: string;
  prompt: string;
}

export interface StoreDiagnosticContext {
  shopName: string | null;
  isDemo: boolean;
  prompts: StoreDiagnosticPromptItem[];
}

export function useStoreDiagnosticPrompts(): StoreDiagnosticContext {
  const { t } = useTranslation();
  const entityStore = useEntityStore();
  const onboarding = useOnboardingState();

  const shops = entityStore.shops;
  const primaryShop =
    shops.find((shop) => shop.authStatus === "AUTHORIZED") ?? shops[0] ?? null;
  const isDemo = !primaryShop && onboarding.demoModeActive;
  const shopName = primaryShop
    ? primaryShop.alias?.trim() || primaryShop.shopName || primaryShop.platformShopId
    : isDemo
      ? DEMO_STORE_FIXTURE.shopName
      : null;

  return useMemo(() => {
    if (!shopName) {
      return { shopName: null, isDemo: false, prompts: [] };
    }
    return {
      shopName,
      isDemo,
      prompts: [
        {
          id: "checkup",
          label: t("onboardingModules.chatDiagCheckupLabel"),
          prompt: t("onboardingModules.chatDiagCheckupPrompt", { shopName }),
        },
        {
          id: "affiliate",
          label: t("onboardingModules.chatDiagAffiliateLabel"),
          prompt: t("onboardingModules.chatDiagAffiliatePrompt", { shopName }),
        },
        {
          id: "csPlaybook",
          label: t("onboardingModules.chatDiagCsPlaybookLabel"),
          prompt: t("onboardingModules.chatDiagCsPlaybookPrompt", { shopName }),
        },
      ],
    };
  }, [isDemo, shopName, t]);
}

export function StoreDiagnosticPromptStrip({
  shopName,
  isDemo,
  prompts,
  onSelectPrompt,
  className,
}: {
  shopName: string;
  isDemo: boolean;
  prompts: StoreDiagnosticPromptItem[];
  onSelectPrompt: (prompt: string) => void;
  className?: string;
}) {
  const { t } = useTranslation();

  if (prompts.length === 0) return null;

  return (
    <TkPanel
      variant="subtle"
      padding="sm"
      className={className ? `store-diag-panel ${className}` : "store-diag-panel"}
      data-testid="store-diagnostic-strip"
    >
      <div className="store-diag-top">
        <span className="store-diag-title-group">
          <span>{t("onboardingModules.chatDiagnosisTitle", { shopName })}</span>
          <TkBadge tone="info">{t("onboardingModules.chatDiagPendingBadge")}</TkBadge>
          {isDemo ? (
            <TkBadge tone="accent" dot>
              {t("onboardingModules.demoBadge")}
            </TkBadge>
          ) : null}
        </span>
        <span className="store-diag-subtitle">
          {t("onboardingModules.chatDiagSectionSubtitle")}
        </span>
      </div>
      <div className="store-diag-grid">
        {prompts.map((item) => (
          <button
            key={item.id}
            type="button"
            className="store-diag-card"
            data-testid={`store-diag-card-${item.id}`}
            onClick={() => onSelectPrompt(item.prompt)}
          >
            <span className="store-diag-card-label">{item.label}</span>
            <span className="store-diag-card-prompt">{item.prompt}</span>
          </button>
        ))}
      </div>
    </TkPanel>
  );
}
