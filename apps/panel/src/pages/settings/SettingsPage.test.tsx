// @vitest-environment jsdom

import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import "../../i18n/index.js";
import { ToastProvider } from "../../components/Toast.js";
import { getHost, installHost, type HostAdapter } from "../../host/index.js";
import { createWebHost } from "../../host/web/web-host.js";
import { RuntimeStatusProvider } from "../../store/RuntimeStatusProvider.js";
import { runtimeStatusStore } from "../../store/runtime-status-store.js";
import { SettingsPage } from "./SettingsPage.js";

/**
 * The Settings page on the browser host: the chat display preferences are the only section, a
 * toggle is saved in the browser and reaches the runtime status store the chat reads, and no
 * Desktop endpoint is called.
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
      removeEntity: vi.fn(),
      upsertShopsFromGraphQL: vi.fn(),
      shopIds: () => [],
    },
    applySettings: (all) => runtimeStatusStore.applyLocalSettings(all),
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
  screen.getByRole("checkbox", { name: /Show agent processing status/ }) as HTMLInputElement;
const preserveSwitch = () =>
  screen.getByRole("checkbox", { name: /Preserve tool call records/ }) as HTMLInputElement;

beforeEach(() => {
  try {
    previous = getHost();
  } catch {
    previous = null;
  }
  window.localStorage.clear();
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
  it("shows the chat display preferences and none of the Desktop sections", async () => {
    await installWebHost();
    renderPage();

    expect(showSwitch().checked).toBe(true);
    expect(preserveSwitch().checked).toBe(false);
    expect(screen.getAllByRole("checkbox")).toHaveLength(2);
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
});
