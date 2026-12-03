import { ThemeToggle } from "./ThemeToggle.js";
import { LangToggle } from "./LangToggle.js";
import { OpenInBrowserButton } from "./OpenInBrowserButton.js";
import { HelpLink } from "./HelpLink.js";
import { OnboardingGuideButton } from "./OnboardingGuideButton.js";
import { hostSupports } from "../host/index.js";

/**
 * Unified bottom-actions bar used in both the sidebar and the onboarding page.
 * Pass `collapsed` to switch to the vertical (icon-only) layout used when the sidebar is collapsed.
 * Pass `showGuideButton` from the authenticated app shell so owners can reopen Setup Guide anytime.
 */
export function BottomActions({
  collapsed = false,
  showGuideButton = false,
}: {
  collapsed?: boolean;
  showGuideButton?: boolean;
}) {
  return (
    <div
      className={`sidebar-bottom-actions${collapsed ? " sidebar-bottom-actions-collapsed" : ""}`}
    >
      <ThemeToggle />
      <LangToggle />
      <HelpLink />
      {showGuideButton && <OnboardingGuideButton />}
      {hostSupports("desktopSettings") && <OpenInBrowserButton />}
    </div>
  );
}
