import { ThemeToggle } from "./ThemeToggle.js";
import { LangToggle } from "./LangToggle.js";
import { OpenInBrowserButton } from "./OpenInBrowserButton.js";
import { HelpLink } from "./HelpLink.js";
import { hostSupports } from "../host/index.js";

/**
 * The row of small controls on the welcome page. The signed-in shell has none: its sidebar offers
 * the same four (language, theme, help, setup guide) inside the account flyout (ADR-140).
 */
export function BottomActions() {
  return (
    <div className="sidebar-bottom-actions">
      <ThemeToggle />
      <LangToggle />
      <HelpLink />
      {hostSupports("desktopSettings") && <OpenInBrowserButton />}
    </div>
  );
}
