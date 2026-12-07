// @vitest-environment jsdom

import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MotionGlobalConfig } from "motion/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ROUTES } from "../../routes.js";
import { GlobalCommandPalette } from "./GlobalCommandPalette.js";

const mocks = vi.hoisted(() => ({
  changeLanguage: vi.fn(() => Promise.resolve()),
  setPanelTheme: vi.fn(() => Promise.resolve()),
  updateBulk: vi.fn(() => Promise.resolve()),
  setPrivacyMode: vi.fn(() => Promise.resolve()),
  setSidebarCollapsed: vi.fn(() => Promise.resolve()),
  showToast: vi.fn(),
  trackEvent: vi.fn(),
}));

const appSettingsState = {
  panelTheme: "light",
  privacyMode: false,
  sidebarCollapsed: false,
};

const i18nState = {
  resolvedLanguage: "zh",
  language: "zh",
};

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string, params?: Record<string, string>) => {
      if (!params) return key;
      return Object.entries(params).reduce(
        (acc, [paramKey, paramValue]) => acc.replace(`{{${paramKey}}}`, paramValue),
        key,
      );
    },
    i18n: {
      get resolvedLanguage() {
        return i18nState.resolvedLanguage;
      },
      get language() {
        return i18nState.language;
      },
      changeLanguage: mocks.changeLanguage,
    },
  }),
}));

vi.mock("../../store/RuntimeStatusProvider.js", () => ({
  useRuntimeStatus: () => ({
    appSettings: {
      get panelTheme() {
        return appSettingsState.panelTheme;
      },
      get privacyMode() {
        return appSettingsState.privacyMode;
      },
      get sidebarCollapsed() {
        return appSettingsState.sidebarCollapsed;
      },
      setPanelTheme: mocks.setPanelTheme,
      updateBulk: mocks.updateBulk,
      setPrivacyMode: mocks.setPrivacyMode,
      setSidebarCollapsed: mocks.setSidebarCollapsed,
    },
  }),
}));

vi.mock("../Toast.js", () => ({
  useOptionalToast: () => ({
    showToast: mocks.showToast,
  }),
}));

vi.mock("../../api/index.js", () => ({
  trackEvent: (...args: unknown[]) => mocks.trackEvent(...args),
}));

const sampleNavRoutes = ROUTES.filter((route) =>
  [
    "/",
    "/commerce/customer-service",
    "/commerce/customer-service/conversations",
    "/commerce/affiliate",
    "/commerce/affiliate/workbench",
    "/commerce/ads",
    "/commerce/shops",
  ].includes(route.path),
);

describe("GlobalCommandPalette", () => {
  beforeEach(() => {
    MotionGlobalConfig.skipAnimations = true;
    appSettingsState.panelTheme = "light";
    appSettingsState.privacyMode = false;
    appSettingsState.sidebarCollapsed = false;
    i18nState.resolvedLanguage = "zh";
    i18nState.language = "zh";
    vi.clearAllMocks();
  });

  afterEach(() => {
    cleanup();
    MotionGlobalConfig.skipAnimations = false;
  });

  it("toggles open and closed on Cmd+K and Ctrl+K even when focus is inside an input", () => {
    const onNavigate = vi.fn();
    render(
      <div>
        <input aria-label="page-field" />
        <GlobalCommandPalette
          navRoutes={sampleNavRoutes}
          currentPath="/"
          onNavigate={onNavigate}
        />
      </div>,
    );

    expect(screen.queryByRole("dialog")).toBeNull();

    const pageInput = screen.getByLabelText("page-field");
    pageInput.focus();

    const openEvent = new KeyboardEvent("keydown", {
      key: "k",
      metaKey: true,
      bubbles: true,
      cancelable: true,
    });
    act(() => {
      window.dispatchEvent(openEvent);
    });
    expect(openEvent.defaultPrevented).toBe(true);
    expect(screen.getByRole("dialog")).toBeTruthy();

    fireEvent.keyDown(window, { key: "k", ctrlKey: true });
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("filters bilingual navigation keywords and navigates to matched routes including /onboarding and /design-system", () => {
    const onNavigate = vi.fn();
    render(
      <GlobalCommandPalette
        navRoutes={sampleNavRoutes}
        currentPath="/"
        onNavigate={onNavigate}
      />,
    );

    fireEvent.keyDown(window, { key: "k", metaKey: true });
    const search = screen.getByRole("combobox");

    fireEvent.change(search, { target: { value: "审样" } });
    fireEvent.keyDown(search, { key: "Enter" });
    expect(onNavigate).toHaveBeenCalledWith("/commerce/affiliate/workbench");
    expect(screen.queryByRole("dialog")).toBeNull();

    fireEvent.keyDown(window, { key: "k", metaKey: true });
    const search2 = screen.getByRole("combobox");
    fireEvent.change(search2, { target: { value: "ds" } });
    fireEvent.click(
      screen.getByRole("option", { name: /commandPalette\.routes\.designSystemLabel/ }),
    );
    expect(onNavigate).toHaveBeenCalledWith("/design-system");

    fireEvent.keyDown(window, { key: "k", metaKey: true });
    const search3 = screen.getByRole("combobox");
    fireEvent.change(search3, { target: { value: "引导" } });
    fireEvent.keyDown(search3, { key: "Enter" });
    expect(onNavigate).toHaveBeenCalledWith("/onboarding");
  });

  it("executes theme, language, privacy mode, and sidebar quick actions with toast feedback", () => {
    const onNavigate = vi.fn();
    render(
      <GlobalCommandPalette
        navRoutes={sampleNavRoutes}
        currentPath="/"
        onNavigate={onNavigate}
      />,
    );

    // Switch theme to dark
    fireEvent.keyDown(window, { key: "k", metaKey: true });
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "深色主题" } });
    fireEvent.click(screen.getByRole("option", { name: /commandPalette\.actions\.themeDark/ }));
    expect(mocks.setPanelTheme).toHaveBeenCalledWith("dark");
    expect(mocks.showToast).toHaveBeenCalledWith("commandPalette.toast.themeSwitched", {
      type: "ai",
    });

    // Switch language to English
    fireEvent.keyDown(window, { key: "k", metaKey: true });
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "english" } });
    fireEvent.click(screen.getByRole("option", { name: /commandPalette\.actions\.languageEn/ }));
    expect(mocks.changeLanguage).toHaveBeenCalledWith("en");
    expect(mocks.updateBulk).toHaveBeenCalledWith({ locale: "en" });
    expect(mocks.showToast).toHaveBeenCalledWith("commandPalette.toast.languageSwitched", {
      type: "ai",
    });

    // Toggle privacy mode
    fireEvent.keyDown(window, { key: "k", metaKey: true });
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "隐私模式" } });
    fireEvent.click(screen.getByRole("option", { name: /commandPalette\.actions\.togglePrivacy/ }));
    expect(mocks.setPrivacyMode).toHaveBeenCalledWith(true);
    expect(mocks.showToast).toHaveBeenCalledWith("commandPalette.toast.privacyEnabled", {
      type: "ai",
    });

    // Toggle sidebar collapse
    fireEvent.keyDown(window, { key: "k", metaKey: true });
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "侧边栏" } });
    fireEvent.click(screen.getByRole("option", { name: /commandPalette\.actions\.toggleSidebar/ }));
    expect(mocks.setSidebarCollapsed).toHaveBeenCalledWith(true);
    expect(mocks.showToast).toHaveBeenCalledWith("commandPalette.toast.sidebarCollapsed", {
      type: "ai",
    });
  });

  it("closes on Escape without invoking navigation", () => {
    const onNavigate = vi.fn();
    render(
      <GlobalCommandPalette
        navRoutes={sampleNavRoutes}
        currentPath="/"
        onNavigate={onNavigate}
      />,
    );

    fireEvent.keyDown(window, { key: "k", metaKey: true });
    expect(screen.getByRole("dialog")).toBeTruthy();

    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(onNavigate).not.toHaveBeenCalled();
  });
});
