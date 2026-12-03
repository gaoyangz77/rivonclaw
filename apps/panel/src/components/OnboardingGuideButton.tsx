import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { openOnboardingAssistant } from "../lib/onboarding-state.js";
import { useEntityStore } from "../store/EntityStoreProvider.js";
import { GuideIcon } from "./icons.js";

/**
 * Quiet sidebar utility icon allowing signed-in owners to reopen the onboarding
 * guide drawer at any time, even after graduation or early dismissal.
 */
export const OnboardingGuideButton = observer(function OnboardingGuideButton() {
  const { t } = useTranslation();
  const entityStore = useEntityStore();
  const user = entityStore.currentUser;
  const isOwner = user?.isOwner ?? true;
  if (!user || !isOwner) return null;

  const label = t("onboardingAssistant.sidebarEntryTooltip");

  return (
    <button
      type="button"
      className="sidebar-action-trigger sidebar-action-tooltip onboarding-guide-trigger"
      data-testid="sidebar-onboarding-guide-btn"
      data-tooltip={label}
      aria-label={label}
      onClick={() => openOnboardingAssistant(null)}
    >
      <GuideIcon size={18} />
    </button>
  );
});
