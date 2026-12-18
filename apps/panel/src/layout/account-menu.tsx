import { useTranslation } from "react-i18next";
import type { TkHierarchicalNavEntry } from "../components/design-system/index.js";
import { getHelpLink } from "../components/HelpLink.js";
import {
  ChangelogIcon,
  ExternalLinkIcon,
  GlobeIcon,
  GuideIcon,
  HelpCircleIcon,
} from "../components/icons.js";
import { openAppInBrowser } from "../components/OpenInBrowserButton.js";
import { THEME_ICON } from "../components/ThemeToggle.js";
import { hostSupports } from "../host/index.js";
import { THEME_PREFERENCES, usePanelTheme } from "../hooks/usePanelTheme.js";
import { useLanguageChoice } from "../hooks/useLanguageChoice.js";
import { LANGUAGE_META, type SupportedLanguageCode } from "../i18n/meta.js";
import { openOnboardingAssistant } from "../lib/onboarding-state.js";
import { useEntityStore } from "../store/EntityStoreProvider.js";

/** The web changelog's place in the account menu (ADR-182): where it opens and how many updates are unread. */
export interface AccountMenuChangelog {
  unseenCount: number;
  open: () => void;
}

/** The icon size every account-menu entry uses; the flyout gives it a 24px cell. */
const ENTRY_ICON_SIZE = 16;

/** The changelog page (`routes.tsx`). */
export const CHANGELOG_PATH = "/account/changelog";

/**
 * What the account flyout offers besides its pages (ADR-140): a separator, then language, theme,
 * help, the setup guide and, on Desktop, "open in browser". They replace the row of small controls
 * the sidebar used to end with, and behave as those controls did:
 *
 * - language and theme are choices that show their current value and set it through the same
 *   hooks the old controls used;
 * - help is a link, opened through Desktop when there is one;
 * - the changelog, right under help, on the web host only (`changelog`), carries the unread count;
 * - the setup guide is for a signed-in owner (the condition the old guide button used);
 * - "open in browser" exists only where Desktop does.
 *
 * Call it from an `observer` component: it reads the theme and the signed-in user from MobX stores. It also
 * mounts `usePanelTheme`, which applies the theme to the document, so the shell needs no theme
 * control to be visible for the theme to hold.
 */
export function useAccountMenuEntries(changelog?: AccountMenuChangelog): TkHierarchicalNavEntry[] {
  const { t } = useTranslation();
  const user = useEntityStore().currentUser;
  const { activeLanguage, choose: chooseLanguage } = useLanguageChoice();
  const { preference: themePreference, choose: chooseTheme } = usePanelTheme();
  const ThemeIcon = THEME_ICON[themePreference];
  const help = getHelpLink();

  const entries: TkHierarchicalNavEntry[] = [
    { type: "separator", id: "account-menu:separator" },
    {
      type: "choice",
      id: "account-menu:language",
      label: t("nav.accountMenu.language"),
      icon: <GlobeIcon size={ENTRY_ICON_SIZE} />,
      value: LANGUAGE_META.find((language) => language.code === activeLanguage)?.label,
      options: LANGUAGE_META.map((language) => ({ id: language.code, label: language.label })),
      selectedOptionId: activeLanguage,
      onSelect: (code) => chooseLanguage(code as SupportedLanguageCode),
    },
    {
      type: "choice",
      id: "account-menu:theme",
      label: t("common.themeControl"),
      icon: <ThemeIcon size={ENTRY_ICON_SIZE} />,
      value: t(`theme.${themePreference}`),
      options: THEME_PREFERENCES.map((mode) => ({ id: mode, label: t(`theme.${mode}`) })),
      selectedOptionId: themePreference,
      onSelect: (mode) => chooseTheme(mode as (typeof THEME_PREFERENCES)[number]),
    },
    {
      type: "action",
      id: "account-menu:help",
      label: t("nav.accountMenu.help"),
      icon: <HelpCircleIcon size={ENTRY_ICON_SIZE} />,
      href: help.href,
      external: help.external,
      onSelect: help.onSelect,
    },
  ];

  if (changelog) {
    entries.push({
      type: "action",
      id: "account-menu:changelog",
      label: t("nav.accountMenu.changelog"),
      icon: <ChangelogIcon size={ENTRY_ICON_SIZE} />,
      href: CHANGELOG_PATH,
      onSelect: changelog.open,
      badge:
        changelog.unseenCount > 0
          ? {
              count: changelog.unseenCount,
              tone: "accent",
              label: t("changelog.unreadLabel", { number: changelog.unseenCount }),
            }
          : undefined,
    });
  }

  // A signed-in owner (a login that carries no owner flag counts as one) may reopen the guide anytime.
  if (user && (user.isOwner ?? true)) {
    entries.push({
      type: "action",
      id: "account-menu:setup-guide",
      label: t("onboardingAssistant.sidebarEntryTooltip"),
      icon: <GuideIcon size={ENTRY_ICON_SIZE} />,
      onSelect: () => openOnboardingAssistant(null),
    });
  }
  if (hostSupports("desktopSettings")) {
    entries.push({
      type: "action",
      id: "account-menu:open-in-browser",
      label: t("common.openInBrowser"),
      icon: <ExternalLinkIcon size={ENTRY_ICON_SIZE} />,
      onSelect: openAppInBrowser,
    });
  }
  return entries;
}
