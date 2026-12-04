// @vitest-environment jsdom

import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type {
  TkHierarchicalNavAction,
  TkHierarchicalNavChoice,
  TkHierarchicalNavEntry,
} from "../components/design-system/index.js";
import { getHost, installHost } from "../host/index.js";
import type { HostAdapter, HostCapability } from "../host/index.js";
import { EXTERNAL_LINKS } from "../lib/external-links.js";
import {
  closeOnboardingAssistant,
  getOnboardingAssistantUiSnapshot,
} from "../lib/onboarding-state.js";
import { useAccountMenuEntries } from "./account-menu.js";

const changeLanguage = vi.fn();
const updateSettings = vi.fn(() => Promise.resolve());
const trackEvent = vi.fn();
const setPanelTheme = vi.fn(() => Promise.resolve());
const store: { user: { isOwner?: boolean } | null; theme: string } = { user: null, theme: "system" };

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { resolvedLanguage: "zh", language: "zh", changeLanguage },
  }),
}));
vi.mock("../api/settings.js", () => ({ updateSettings: (...args: unknown[]) => updateSettings(...(args as [])) }));
vi.mock("../api/index.js", () => ({ trackEvent: (...args: unknown[]) => trackEvent(...args) }));
vi.mock("../store/EntityStoreProvider.js", () => ({
  useEntityStore: () => ({ currentUser: store.user }),
}));
vi.mock("../store/RuntimeStatusProvider.js", () => ({
  useRuntimeStatus: () => ({
    appSettings: { panelTheme: store.theme, panelAccent: "blue", setPanelTheme },
  }),
}));

const desktop = getHost();

function useHost(kind: "desktop" | "web", capabilities?: HostCapability[]) {
  installHost(
    kind === "desktop"
      ? desktop
      : ({ ...desktop, kind: "web", capabilities: new Set(capabilities ?? []) } as HostAdapter),
  );
}

function entries(): TkHierarchicalNavEntry[] {
  return renderHook(() => useAccountMenuEntries()).result.current;
}

function entry<T extends TkHierarchicalNavEntry>(list: TkHierarchicalNavEntry[], id: string): T {
  const found = list.find((candidate) => candidate.id === `account-menu:${id}`);
  if (!found) throw new Error(`no account-menu:${id} in ${list.map((e) => e.id).join(", ")}`);
  return found as T;
}

beforeEach(() => {
  vi.stubGlobal("matchMedia", () => ({
    matches: false,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
  store.user = { isOwner: true };
  store.theme = "system";
  useHost("desktop");
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
  closeOnboardingAssistant();
  installHost(desktop);
});

describe("account flyout entries that are not pages (ADR-140)", () => {
  it("offers a separator, language, theme, help, the setup guide and open-in-browser to a signed-in owner on Desktop", () => {
    expect(entries().map((e) => [e.type, e.id.replace("account-menu:", "")])).toEqual([
      ["separator", "separator"],
      ["choice", "language"],
      ["choice", "theme"],
      ["action", "help"],
      ["action", "setup-guide"],
      ["action", "open-in-browser"],
    ]);
  });

  it("offers the browser host the same without open-in-browser, which only Desktop has", () => {
    useHost("web", ["backendChat"]);
    expect(entries().map((e) => e.id.replace("account-menu:", ""))).toEqual([
      "separator",
      "language",
      "theme",
      "help",
      "setup-guide",
    ]);
  });

  it("keeps the setup guide for a signed-in owner, as the old guide button did", () => {
    const hasGuide = () => entries().some((e) => e.id === "account-menu:setup-guide");
    expect(hasGuide()).toBe(true);
    store.user = {}; // a login that carries no owner flag counts as an owner
    expect(hasGuide()).toBe(true);
    store.user = { isOwner: false };
    expect(hasGuide()).toBe(false);
    store.user = null;
    expect(hasGuide()).toBe(false);
  });

  it("reopens the setup guide drawer", () => {
    expect(getOnboardingAssistantUiSnapshot().open).toBe(false);
    const guide = entry<TkHierarchicalNavAction>(entries(), "setup-guide");
    act(() => guide.onSelect!());
    expect(getOnboardingAssistantUiSnapshot().open).toBe(true);
  });

  it("opens help in a new tab on the browser host, and hands the visit to Desktop on Desktop", () => {
    useHost("web", []);
    expect(entry<TkHierarchicalNavAction>(entries(), "help")).toMatchObject({
      href: EXTERNAL_LINKS.homepage,
      external: true,
      onSelect: undefined,
    });
    useHost("desktop");
    const help = entry<TkHierarchicalNavAction>(entries(), "help");
    expect(help.href).toBe(EXTERNAL_LINKS.homepage);
    expect(help.external).toBe(false);
    expect(help.onSelect).toBeTypeOf("function");
  });

  it("lets the person pick any supported language, shows the current one, and remembers the choice", () => {
    const language = entry<TkHierarchicalNavChoice>(entries(), "language");
    expect(language.value).toBe("中文");
    expect(language.selectedOptionId).toBe("zh");
    expect(language.options.map((o) => o.id)).toEqual(["en", "zh", "de", "es", "fr", "id", "it", "th"]);

    language.onSelect("de");
    expect(changeLanguage).toHaveBeenCalledWith("de");
    expect(updateSettings).toHaveBeenCalledWith({ locale: "de" });
    expect(trackEvent).toHaveBeenCalledWith("ui.language_changed", { language: "de" });
  });

  it("shows the current theme, offers automatic, light and dark, and sets it through the setting", () => {
    store.theme = "dark";
    const theme = entry<TkHierarchicalNavChoice>(entries(), "theme");
    expect(theme.value).toBe("theme.dark");
    expect(theme.selectedOptionId).toBe("dark");
    expect(theme.options.map((o) => o.id)).toEqual(["system", "light", "dark"]);

    theme.onSelect("light");
    expect(setPanelTheme).toHaveBeenCalledWith("light");
    expect(trackEvent).toHaveBeenCalledWith("ui.theme_changed", { theme: "light" });
  });

  it("applies the theme to the document, so no theme control has to be on screen for it to hold", () => {
    store.theme = "dark";
    entries();
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
    store.theme = "system"; // matchMedia says light
    entries();
    expect(document.documentElement.getAttribute("data-theme")).toBe("light");
  });
});
