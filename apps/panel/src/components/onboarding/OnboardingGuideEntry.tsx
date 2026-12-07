import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { TkHierarchicalNav } from "../design-system/index.js";
import { GuideIcon } from "../icons.js";
import { hostSupports } from "../../host/index.js";
import {
  closeOnboardingAssistant,
  openOnboardingAssistant,
  resolveEffectiveMilestones,
  useOnboardingAssistantUi,
  useOnboardingState,
  type OnboardingMilestoneKey,
} from "../../lib/onboarding-state.js";
import { useEntityStore } from "../../store/EntityStoreProvider.js";

const ENTRY_ID = "onboarding-guide";

function safeChatSupported(): boolean {
  try {
    return hostSupports("localGateway") || hostSupports("backendChat");
  } catch {
    return false;
  }
}

/**
 * The milestones the first-run guide counts, in the drawer's order. The chat step only exists
 * where this host can chat. The drawer and the sidebar entry read the same list, so they always
 * show the same progress.
 */
export function onboardingGuideStepKeys(): OnboardingMilestoneKey[] {
  const keys: OnboardingMilestoneKey[] = [
    "shopConnectedAndDiagnosed",
    "affiliateQuickstartDone",
    "csQuickstartDone",
  ];
  if (safeChatSupported()) keys.push("chatDiagnosisDone");
  return keys;
}

/**
 * The first-run guide's entry in the sidebar's bottom area, above the credits card: "Setup Guide"
 * with its progress; it opens and closes the guide drawer. Collapsed, it is the rail's icon with
 * the same text as its tooltip. Shown to the owner only, never on the onboarding page, not while
 * the first-run dialog is up, and no more once the owner dismissed the guide.
 */
export const OnboardingGuideEntry = observer(function OnboardingGuideEntry({
  currentPath,
  collapsed,
}: {
  currentPath: string;
  collapsed: boolean;
}) {
  const { t } = useTranslation();
  const entityStore = useEntityStore();
  const onboarding = useOnboardingState();
  const assistantUi = useOnboardingAssistantUi();

  const user = entityStore.currentUser;
  if (!user || !user.isOwner) return null;

  // The first-run dialog (App.tsx) is open exactly when the owner has no shop, is not in the demo
  // and has not dismissed it; the entry stays out of its way as the floating pill did.
  const shops = entityStore.shops ?? [];
  const shopsCount = shops.length;
  const firstRunModalOpen =
    shopsCount === 0 && !onboarding.demoModeActive && !onboarding.firstRunModalDismissed;
  if (currentPath === "/onboarding" || onboarding.assistantDismissed || firstRunModalOpen)
    return null;

  const effectiveMilestones = resolveEffectiveMilestones(onboarding, {
    shopCount: shopsCount,
    hasAnyCsEnabled: shops.some((shop) => Boolean(shop.services?.customerService?.enabled)),
  });

  const keys = onboardingGuideStepKeys();
  const total = keys.length;
  const completed = keys.filter((key) => effectiveMilestones[key]).length;
  if (completed === total) return null;

  const label = t("onboardingAssistant.floatingPillLabel", { completed, total });

  return (
    <TkHierarchicalNav
      items={[{ id: ENTRY_ID, label, icon: <GuideIcon /> }]}
      value=""
      onChange={() =>
        assistantUi.open ? closeOnboardingAssistant() : openOnboardingAssistant(null)
      }
      label={t("onboardingAssistant.drawerTitle")}
      collapsed={collapsed}
      className="sidebar-onboarding-guide"
    />
  );
});
