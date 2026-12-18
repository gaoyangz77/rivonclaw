import { types, type Instance } from "mobx-state-tree";
import { DEFAULTS } from "../defaults.js";
import { OpenClawConnectorModel } from "./OpenClawConnector.js";

export const CsBridgeStatusModel = types.model("CsBridgeStatus", {
  state: types.optional(
    types.enumeration("CsBridgeState", ["connected", "disconnected", "reconnecting"]),
    "disconnected",
  ),
  reconnectAttempt: types.optional(types.number, 0),
});

export const CloudToolsStatusModel = types.model("CloudToolsStatus", {
  state: types.optional(
    types.enumeration("CloudToolsState", ["checking", "ready", "unavailable"]),
    "checking",
  ),
  lastError: types.optional(types.string, ""),
});

/**
 * Desktop closeout (ADR-134). `enabled` is set by a Desktop build that gates
 * use on the "Migrate to the web version" step; a host that never sets it (the
 * web host) keeps the defaults and shows nothing. `submittedAt` is an ISO
 * timestamp, empty until this device has handed its data to the backend.
 */
export const CloseoutStatusModel = types
  .model("CloseoutStatus", {
    enabled: types.optional(types.boolean, false),
    submittedAt: types.optional(types.string, ""),
    lastReleasedAt: types.optional(types.string, ""),
  })
  .views((self) => ({
    /** The gate applies and the person has not migrated yet: the Panel is blocked. */
    get blocked(): boolean {
      return self.enabled && self.submittedAt === "";
    },
    /** The device has migrated: Desktop is in deprecated mode. */
    get deprecated(): boolean {
      return self.enabled && self.submittedAt !== "";
    },
  }));

/**
 * Observable app settings — Desktop loads from storage on startup,
 * updates via MST actions on writes, and patches flow to Panel via SSE.
 *
 * Panel reads these reactively via observer() — no polling or window events needed.
 * Settings not included here (dmScope, openclawStateDir, etc.) remain REST-only.
 */
/**
 * MST defaults must match the absent-value semantics of SETTING_APPLIERS in
 * runtime-status-store.ts (Desktop). This is the value Panel sees before the
 * SSE snapshot arrives — it must agree with what loadAppSettings({}) produces.
 *
 * Rule: isNotFalse settings default to true, isTrue settings default to false.
 */
export const AppSettingsModel = types.model("AppSettings", {
  /** Active Panel/Desktop UI locale. */
  locale: types.optional(types.string, ""),
  // Chat display (isNotFalse → absent = true)
  chatShowAgentEvents: types.optional(types.boolean, true),
  chatCollapseMessages: types.optional(types.boolean, true),
  // Chat display (isTrue → absent = false)
  chatPreserveToolEvents: types.optional(types.boolean, false),
  // Privacy (isTrue → absent = false)
  privacyMode: types.optional(types.boolean, false),
  // Telemetry (isNotFalse → absent = true; opt-out model)
  telemetryEnabled: types.optional(types.boolean, true),
  // Auto-launch (isTrue → absent = false)
  autoLaunchEnabled: types.optional(types.boolean, false),
  // Browser
  browserMode: types.optional(types.string, DEFAULTS.settings.browserMode),
  // STT (isTrue → absent = false)
  sttEnabled: types.optional(types.boolean, false),
  sttProvider: types.optional(types.string, ""),
  // Extras (isTrue → absent = false)
  webSearchEnabled: types.optional(types.boolean, false),
  webSearchProvider: types.optional(types.string, ""),
  embeddingEnabled: types.optional(types.boolean, false),
  embeddingProvider: types.optional(types.string, ""),
  // Panel UI preferences (previously localStorage, now MST-backed to survive
  // Panel's dynamic-port origin changes across restarts/updates)
  /** Whether the telemetry consent modal has been shown ("1" in storage). */
  telemetryConsentShown: types.optional(types.boolean, false),
  /** Last changelog version the user dismissed in "What's New". */
  whatsNewLastSeenVersion: types.optional(types.string, ""),
  /** User's panel theme preference: "system" | "light" | "dark". */
  panelTheme: types.optional(types.string, "system"),
  /** User's accent color name (e.g. "blue"). */
  panelAccent: types.optional(types.string, "blue"),
  /** Deprecated compatibility setting. The sidebar always shows the product brand. */
  showAgentName: types.optional(types.boolean, false),
  /** Tutorial bubble enabled (isNotFalse → absent = true). */
  tutorialEnabled: types.optional(types.boolean, true),
  /** Whether the chat examples panel is collapsed ("1" collapsed / "0" expanded). */
  chatExamplesCollapsed: types.optional(types.boolean, false),
  /** JSON-stringified array of session keys in user-defined order, or "" when unset. */
  chatTabOrder: types.optional(types.string, ""),
  /** Whether the sidebar is collapsed (isTrue → absent = false). */
  sidebarCollapsed: types.optional(types.boolean, false),
  /**
   * Release time (ISO) of the newest web changelog entry this browser has seen (ADR-182); "" when the
   * visitor has not been seen yet. Web host only, kept in the browser's localStorage.
   */
  changelogLastSeenAt: types.optional(types.string, ""),
});

export const RuntimeStatusStoreModel = types.model("RuntimeStatusStore", {
  csBridge: types.optional(CsBridgeStatusModel, {}),
  cloudTools: types.optional(CloudToolsStatusModel, {}),
  appSettings: types.optional(AppSettingsModel, {}),
  gatewayRpcConnected: types.optional(types.boolean, false),
  openClawConnector: types.optional(OpenClawConnectorModel, {}),
  closeout: types.optional(CloseoutStatusModel, {}),
  /** Device identity — set by Desktop at startup, flows to Panel via SSE. */
  deviceId: types.optional(types.string, ""),
});

export interface CloseoutStatus extends Instance<typeof CloseoutStatusModel> {}
export interface AppSettings extends Instance<typeof AppSettingsModel> {}
export interface CsBridgeStatus extends Instance<typeof CsBridgeStatusModel> {}
export interface CloudToolsStatus extends Instance<typeof CloudToolsStatusModel> {}
export interface RuntimeStatusStore extends Instance<typeof RuntimeStatusStoreModel> {}
