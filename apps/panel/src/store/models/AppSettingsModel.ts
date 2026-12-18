import { flow } from "mobx-state-tree";
import { AppSettingsModel as AppSettingsModelBase } from "@rivonclaw/core/models";
import { fetchJson, invalidateCache } from "../../api/client.js";
import { API, clientPath } from "@rivonclaw/core/api-contract";
import { getHost } from "../../host/index.js";

/**
 * Panel-side extension of AppSettingsModel with client-side save actions.
 *
 * Each action calls the Desktop REST API to persist the setting.
 * Local MST state is NOT updated here — Desktop writes to storage,
 * updates its own MST, and the SSE patch flows back automatically.
 */
export const AppSettingsModel = AppSettingsModelBase.actions(() => ({
  setTelemetryEnabled: flow(function* (enabled: boolean) {
    yield fetchJson(clientPath(API["settings.telemetry.set"]), {
      method: "PUT",
      body: JSON.stringify({ enabled }),
    });
  }),

  setAutoLaunchEnabled: flow(function* (enabled: boolean) {
    yield fetchJson(clientPath(API["settings.autoLaunch.set"]), {
      method: "PUT",
      body: JSON.stringify({ enabled }),
    });
  }),

  setChatShowAgentEvents: flow(function* (enabled: boolean) {
    yield getHost().settings.update({ chat_show_agent_events: enabled ? "true" : "false" });
    invalidateCache("settings");
  }),

  setChatPreserveToolEvents: flow(function* (enabled: boolean) {
    yield getHost().settings.update({ chat_preserve_tool_events: enabled ? "true" : "false" });
    invalidateCache("settings");
  }),

  setChatCollapseMessages: flow(function* (enabled: boolean) {
    yield getHost().settings.update({ chat_collapse_messages: enabled ? "true" : "false" });
    invalidateCache("settings");
  }),

  setPrivacyMode: flow(function* (enabled: boolean) {
    yield getHost().settings.update({ privacy_mode: enabled ? "true" : "false" });
    invalidateCache("settings");
  }),

  setBrowserMode: flow(function* (mode: string) {
    yield getHost().settings.update({ "browser-mode": mode });
    invalidateCache("settings");
  }),

  setSttEnabled: flow(function* (enabled: boolean) {
    yield getHost().settings.update({ "stt.enabled": enabled ? "true" : "false" });
    invalidateCache("settings");
  }),

  setSttProvider: flow(function* (provider: string) {
    yield getHost().settings.update({ "stt.provider": provider });
    invalidateCache("settings");
  }),

  setWebSearchEnabled: flow(function* (enabled: boolean) {
    yield getHost().settings.update({ "webSearch.enabled": enabled ? "true" : "false" });
    invalidateCache("settings");
  }),

  setWebSearchProvider: flow(function* (provider: string) {
    yield getHost().settings.update({ "webSearch.provider": provider });
    invalidateCache("settings");
  }),

  setEmbeddingEnabled: flow(function* (enabled: boolean) {
    yield getHost().settings.update({ "embedding.enabled": enabled ? "true" : "false" });
    invalidateCache("settings");
  }),

  setEmbeddingProvider: flow(function* (provider: string) {
    yield getHost().settings.update({ "embedding.provider": provider });
    invalidateCache("settings");
  }),

  updateBulk: flow(function* (entries: Record<string, string>) {
    yield getHost().settings.update(entries);
    invalidateCache("settings");
  }),

  // ---------------------------------------------------------------------------
  // Panel UI preferences (previously localStorage-backed; migrated to MST+SSE
  // because Panel's dynamic-port origin makes localStorage non-durable).
  // ---------------------------------------------------------------------------

  setTelemetryConsentShown: flow(function* () {
    yield getHost().settings.update({ telemetry_consent_shown: "1" });
    invalidateCache("settings");
  }),

  setWhatsNewLastSeenVersion: flow(function* (version: string) {
    yield getHost().settings.update({ whats_new_last_seen_version: version });
    invalidateCache("settings");
  }),

  setPanelTheme: flow(function* (theme: "system" | "light" | "dark") {
    yield getHost().settings.update({ panel_theme: theme });
    invalidateCache("settings");
  }),

  setPanelAccent: flow(function* (accent: string) {
    yield getHost().settings.update({ panel_accent: accent });
    invalidateCache("settings");
  }),

  setShowAgentName: flow(function* (enabled: boolean) {
    yield getHost().settings.update({ show_agent_name: enabled ? "true" : "false" });
    invalidateCache("settings");
  }),

  setChatExamplesCollapsed: flow(function* (collapsed: boolean) {
    yield getHost().settings.update({ chat_examples_collapsed: collapsed ? "1" : "0" });
    invalidateCache("settings");
  }),

  /** Accepts a JSON-stringified array of session keys, or "" to clear. */
  setChatTabOrder: flow(function* (orderJson: string) {
    yield getHost().settings.update({ chat_tab_order: orderJson });
    invalidateCache("settings");
  }),

  /** The newest web changelog entry this browser has seen, by release time (ISO). */
  setChangelogLastSeenAt: flow(function* (releasedAt: string) {
    yield getHost().settings.update({ changelog_last_seen_at: releasedAt });
    invalidateCache("settings");
  }),

  setSidebarCollapsed: flow(function* (collapsed: boolean) {
    yield getHost().settings.update({ sidebar_collapsed: collapsed ? "true" : "false" });
    invalidateCache("settings");
  }),
}));
