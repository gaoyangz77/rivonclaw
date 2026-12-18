// @vitest-environment jsdom

import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import "../../i18n/index.js";
import { ToastProvider } from "../../components/Toast.js";
import { getHost, installHost, type HostAdapter } from "../../host/index.js";
import { createWebHost } from "../../host/web/web-host.js";
import {
  ONBOARDING_STATE_STORAGE_KEY,
  getOnboardingStateSnapshot,
  resetOnboardingStateForTests,
  setAssistantDismissed,
} from "../../lib/onboarding-state.js";
import { RuntimeStatusProvider } from "../../store/RuntimeStatusProvider.js";
import { runtimeStatusStore } from "../../store/runtime-status-store.js";
import { SettingsPage } from "./SettingsPage.js";

/**
 * The Settings page on the browser host: the chat display preferences, the appearance and the
 * setup guide switch are shown (the Desktop-held sections are not), a toggle is saved in the
 * browser and reaches the runtime status store the Panel reads, and no Desktop endpoint is called.
 */

const STORAGE_KEY = "tkc.panel.settings";
let previous: HostAdapter | null = null;
let fetchMock: ReturnType<typeof vi.fn>;

async function installWebHost() {
  const host = createWebHost({
    store: {
      clearCloudEntities: vi.fn(),
      clearCloudDataExceptUser: vi.fn(),
      setAuthBootstrap: vi.fn(),
      ingestGraphQLResponse: vi.fn(),
      applyAdsEntityDelta: vi.fn(),
      removeEntity: vi.fn(),
      upsertShopsFromGraphQL: vi.fn(),
      shopIds: () => [],
    },
    applySettings: (all) => runtimeStatusStore.applyLocalSettings(all),
    onPanelRelease: () => {},
    signInTab: { open: () => {}, isHelperTab: () => false, finish: () => {}, onFinished: () => {} },
    storage: window.localStorage,
    navigate: vi.fn(),
    currentPath: () => "/account/settings",
    wsUrl: "ws://unused",
  });
  installHost(host);
  // What `host.start()` does first, without the sign-in round trip.
  const stored = await host.settings.getAll();
  act(() => runtimeStatusStore.applyLocalSettings(stored));
  return host;
}

function renderPage() {
  return render(
    <ToastProvider>
      <RuntimeStatusProvider>
        <SettingsPage />
      </RuntimeStatusProvider>
    </ToastProvider>,
  );
}

const showSwitch = () =>
  screen.getByRole("checkbox", { name: /Show AI activity status/ }) as HTMLInputElement;
const privacySwitch = () => screen.getByRole("checkbox", { name: /Privacy mode/ }) as HTMLInputElement;
const guideSwitch = () =>
  screen.getByRole("checkbox", { name: /Show setup guide/ }) as HTMLInputElement;
const preserveSwitch = () =>
  screen.getByRole("checkbox", { name: /Keep tool call history/ }) as HTMLInputElement;

beforeEach(() => {
  try {
    previous = getHost();
  } catch {
    previous = null;
  }
  window.localStorage.clear();
  resetOnboardingStateForTests();
  fetchMock = vi.fn(async () => new Response("{}", { status: 404 }));
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  window.localStorage.clear();
  runtimeStatusStore.applyLocalSettings({});
  if (previous) installHost(previous);
});

describe("SettingsPage on the browser host", () => {
  it("shows the chat display preferences, the appearance and the setup guide, and none of the Desktop sections", async () => {
    await installWebHost();
    renderPage();

    expect(showSwitch().checked).toBe(true);
    expect(preserveSwitch().checked).toBe(false);
    expect(privacySwitch().checked).toBe(false);
    expect(guideSwitch().checked).toBe(true);
    expect(screen.getAllByRole("checkbox")).toHaveLength(4);
    expect(screen.getAllByRole("radio")).toHaveLength(9);
    expect(screen.queryByText("Collapse long messages")).toBeNull();
    expect(document.querySelector('[data-tutorial-id="settings-agent"]')).toBeNull();
    expect(document.querySelector('[data-tutorial-id="settings-telemetry"]')).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("saves a toggle in the browser, applies it to the store the chat reads, and keeps it after a reload", async () => {
    await installWebHost();
    renderPage();

    fireEvent.click(preserveSwitch());
    await waitFor(() => expect(runtimeStatusStore.appSettings.chatPreserveToolEvents).toBe(true));
    fireEvent.click(showSwitch());
    await waitFor(() => expect(runtimeStatusStore.appSettings.chatShowAgentEvents).toBe(false));

    expect(JSON.parse(window.localStorage.getItem(STORAGE_KEY)!)).toEqual({
      chat_preserve_tool_events: "true",
      chat_show_agent_events: "false",
    });
    expect(preserveSwitch().checked).toBe(true);
    expect(showSwitch().checked).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();

    // A reload: a new page and a new host over the same browser storage.
    cleanup();
    act(() => runtimeStatusStore.applyLocalSettings({}));
    expect(runtimeStatusStore.appSettings.chatPreserveToolEvents).toBe(false);
    await installWebHost();
    renderPage();
    expect(preserveSwitch().checked).toBe(true);
    expect(showSwitch().checked).toBe(false);
  });

  it("saves the accent colour and privacy mode in the browser and applies them to the store", async () => {
    await installWebHost();
    renderPage();

    fireEvent.click(screen.getByRole("radio", { name: "Sunset orange" }));
    await waitFor(() => expect(runtimeStatusStore.appSettings.panelAccent).toBe("orange"));
    fireEvent.click(privacySwitch());
    await waitFor(() => expect(runtimeStatusStore.appSettings.privacyMode).toBe(true));

    expect(JSON.parse(window.localStorage.getItem(STORAGE_KEY)!)).toEqual({
      panel_accent: "orange",
      privacy_mode: "true",
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("hides and shows the setup guide through the guide's own dismissed flag", async () => {
    await installWebHost();
    renderPage();

    fireEvent.click(guideSwitch());
    await waitFor(() => expect(getOnboardingStateSnapshot().assistantDismissed).toBe(true));
    expect(guideSwitch().checked).toBe(false);
    const saved = JSON.parse(window.localStorage.getItem(STORAGE_KEY)!);
    expect(JSON.parse(saved[ONBOARDING_STATE_STORAGE_KEY]).assistantDismissed).toBe(true);

    fireEvent.click(guideSwitch());
    await waitFor(() => expect(getOnboardingStateSnapshot().assistantDismissed).toBe(false));
    expect(guideSwitch().checked).toBe(true);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("shows the switch off when the guide was hidden from its own button", async () => {
    await installWebHost();
    act(() => {
      setAssistantDismissed(true);
    });
    renderPage();

    expect(guideSwitch().checked).toBe(false);
  });
});
