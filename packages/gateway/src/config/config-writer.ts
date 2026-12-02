import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, resolve } from "node:path";
import { randomBytes } from "node:crypto";
import { createLogger } from "@rivonclaw/logger";
import {
  ALL_CHANNELS,
  ALL_PROVIDERS,
  getProviderMeta,
  resolveGatewayProvider,
  DEFAULT_GATEWAY_PORT,
  CDP_PORT_OFFSET,
  DEFAULTS,
  type LLMProvider,
} from "@rivonclaw/core";
import {
  resolveOpenClawStateDir as _resolveOpenClawStateDir,
  resolveOpenClawConfigPath as _resolveOpenClawConfigPath,
} from "@rivonclaw/core/node";
import { generateAudioConfig, mergeAudioConfig } from "./audio-config-writer.js";
import { migrateSingleAccountChannels } from "./channel-config-writer.js";
import { sanitizeWindowsBinds } from "./windows-bind-sanitizer.js";
import { OpenClawSchema } from "../generated/openclaw-schema.js";

const log = createLogger("gateway:config");
const LAST_KNOWN_GOOD_SUFFIX = ".last-known-good";

const FIXED_DM_SCOPE = "per-account-channel-peer";
const REMOVED_GEMINI_RUNTIME_PROVIDER = "google-gemini-cli";

const WEB_SEARCH_PROVIDER_PLUGIN_IDS = {
  brave: "brave",
  perplexity: "perplexity",
  grok: "xai",
  gemini: "google",
  kimi: "moonshot",
} as const;

const EMBEDDING_PROVIDER_PLUGIN_IDS = {
  openai: "openai",
  gemini: "google",
  voyage: "voyage",
  mistral: "mistral",
  ollama: "ollama",
} as const;

function ensureRecord(parent: Record<string, unknown>, key: string): Record<string, unknown> {
  const existing = parent[key];
  if (existing && typeof existing === "object" && !Array.isArray(existing)) {
    return existing as Record<string, unknown>;
  }
  const next: Record<string, unknown> = {};
  parent[key] = next;
  return next;
}

/**
 * Every plugin id that provides a channel: the built-in channel types, the WeChat plugin and
 * the official Feishu plugin package (a Feishu account may run on either).
 */
const CHANNEL_PLUGIN_IDS: readonly string[] = [...ALL_CHANNELS, "openclaw-weixin", "openclaw-lark"];

/**
 * The channel plugin shipped with this app: discovered from the extensions directory, so
 * it is on unless an entry says otherwise. Vendor-bundled channel plugins are off until a
 * channel is configured, which is why only existing entries need disabling for them.
 */
const OWN_CHANNEL_PLUGIN_ID = "openclaw-weixin";

/** Remove every channel from the config: the section itself and the plugin entries that load them. */
function removeAllChannels(config: Record<string, unknown>): void {
  delete config.channels;
  const entries = ensureRecord(ensureRecord(config, "plugins"), "entries");
  for (const pluginId of CHANNEL_PLUGIN_IDS) {
    const entry = entries[pluginId];
    if (entry === undefined && pluginId !== OWN_CHANNEL_PLUGIN_ID) continue;
    entries[pluginId] = {
      ...(entry && typeof entry === "object" && !Array.isArray(entry) ? entry : {}),
      enabled: false,
    };
  }
}

function applyCronEnabled(config: Record<string, unknown>, enabled: boolean): void {
  if (!enabled) {
    ensureRecord(config, "cron").enabled = false;
    return;
  }
  const cron = config.cron;
  if (cron && typeof cron === "object" && !Array.isArray(cron)) {
    delete (cron as Record<string, unknown>).enabled;
  }
}

function applyBackgroundAgentDefaults(config: Record<string, unknown>): void {
  const agents = ensureRecord(config, "agents");
  const defaults = ensureRecord(agents, "defaults");
  const heartbeat = ensureRecord(defaults, "heartbeat");
  if (typeof heartbeat.every !== "string") {
    heartbeat.every = "0m";
  }

  const plugins = ensureRecord(config, "plugins");
  const entries = ensureRecord(plugins, "entries");
  const memoryCore = ensureRecord(entries, "memory-core");
  const memoryCoreConfig = ensureRecord(memoryCore, "config");
  const dreaming = ensureRecord(memoryCoreConfig, "dreaming");
  if (typeof dreaming.enabled !== "boolean") {
    dreaming.enabled = false;
  }

  const skills = ensureRecord(config, "skills");
  const workshop = ensureRecord(skills, "workshop");
  const autonomous = ensureRecord(workshop, "autonomous");
  if (typeof autonomous.mode !== "string") {
    autonomous.mode = "off";
  }
}

function applyCodexDynamicToolDefaults(config: Record<string, unknown>): void {
  const plugins = ensureRecord(config, "plugins");
  const entries = ensureRecord(plugins, "entries");
  const codex = ensureRecord(entries, "codex");
  const codexConfig = ensureRecord(codex, "config");

  // RivonClaw's Codex model surface does not always expose tool_search. Keep
  // authorized OpenClaw tools directly callable so deferred tools such as
  // automations cannot silently disappear from a turn.
  codexConfig.codexDynamicToolsLoading = "direct";
}

function applySessionAccessDefaults(config: Record<string, unknown>): void {
  const tools = ensureRecord(config, "tools");
  const sessions = ensureRecord(tools, "sessions");
  sessions.visibility ??= DEFAULTS.gatewayConfig.sessionToolsVisibility;
  const agentToAgent = ensureRecord(tools, "agentToAgent");
  agentToAgent.enabled ??= DEFAULTS.gatewayConfig.agentToAgentEnabled;

  if (tools.swarm == null) {
    tools.swarm = DEFAULTS.gatewayConfig.swarmEnabled;
  } else if (typeof tools.swarm === "object" && !Array.isArray(tools.swarm)) {
    (tools.swarm as Record<string, unknown>).enabled ??= DEFAULTS.gatewayConfig.swarmEnabled;
  }

  const defaults = ensureRecord(ensureRecord(config, "agents"), "defaults");
  const subagents = ensureRecord(defaults, "subagents");
  subagents.maxSpawnDepth ??= DEFAULTS.gatewayConfig.subagentMaxSpawnDepth;
}

function collectAgentEntries(
  agents: Record<string, unknown>,
): Map<string, Record<string, unknown>> {
  const byId = new Map<string, Record<string, unknown>>();
  const legacyList = Array.isArray(agents.list) ? agents.list : [];
  for (const value of legacyList) {
    if (!value || typeof value !== "object" || Array.isArray(value)) continue;
    const entry = value as Record<string, unknown>;
    const id = typeof entry.id === "string" ? entry.id.trim() : "";
    if (!id) continue;
    const { id: _id, ...config } = entry;
    byId.set(id, config);
  }

  const currentEntries = agents.entries;
  if (currentEntries && typeof currentEntries === "object" && !Array.isArray(currentEntries)) {
    for (const [id, value] of Object.entries(currentEntries as Record<string, unknown>)) {
      if (!value || typeof value !== "object" || Array.isArray(value)) continue;
      byId.set(id, { ...(value as Record<string, unknown>) });
    }
  }
  return byId;
}

function canonicalizeAgentRoster(config: Record<string, unknown>): void {
  const agents =
    config.agents && typeof config.agents === "object" && !Array.isArray(config.agents)
      ? (config.agents as Record<string, unknown>)
      : {};
  const byId = collectAgentEntries(agents);
  if (byId.size === 0) {
    byId.set("main", {});
  }

  for (const entry of byId.values()) {
    delete entry.default;
  }

  const { list: _list, ...rest } = agents;
  const nextAgents: Record<string, unknown> = {
    ...rest,
    entries: Object.fromEntries(byId),
  };
  if (byId.size > 1) {
    nextAgents.ownership = "explicit";

    const defaults = ensureRecord(nextAgents, "defaults");
    const systemAgent = ensureRecord(defaults, "systemAgent");
    if (typeof systemAgent.agentId !== "string" && byId.has("main")) {
      systemAgent.agentId = "main";
    }
  }
  config.agents = nextAgents;
}

/**
 * Resolve the agent that owns ambient channel traffic for this roster.
 *
 * Single source of truth for the question "when no caller-supplied agent is in
 * play, which agent should a channel message belong to?". Two places need the
 * same answer and must not drift: the inbound wildcard bindings written by
 * `ensureChannelOwnerBindings`, and outbound sends Desktop initiates without a
 * session key (CS escalation notifications).
 *
 * Returns undefined for a sole-agent roster: `canonicalizeAgentRoster` only
 * sets `agents.ownership = "explicit"` for >1 agent, so OpenClaw's legacy
 * default-agent fallback still resolves those and pinning an owner would be
 * noise.
 */
export function resolveChannelOwnerAgentId(config: Record<string, unknown>): string | undefined {
  const agents =
    config.agents && typeof config.agents === "object" && !Array.isArray(config.agents)
      ? (config.agents as Record<string, unknown>)
      : {};
  const entries =
    agents.entries && typeof agents.entries === "object" && !Array.isArray(agents.entries)
      ? (agents.entries as Record<string, unknown>)
      : {};
  const agentIds = Object.keys(entries);
  if (agentIds.length <= 1) return undefined;

  // The owner must resolve to a configured agent — OpenClaw throws at dispatch
  // when a binding names an unknown agentId, and rejects an unknown agentId on
  // send with INVALID_REQUEST.
  const defaults =
    agents.defaults && typeof agents.defaults === "object" && !Array.isArray(agents.defaults)
      ? (agents.defaults as Record<string, unknown>)
      : {};
  const systemAgent =
    defaults.systemAgent &&
    typeof defaults.systemAgent === "object" &&
    !Array.isArray(defaults.systemAgent)
      ? (defaults.systemAgent as Record<string, unknown>)
      : {};
  const systemAgentId = typeof systemAgent.agentId === "string" ? systemAgent.agentId : undefined;
  if ("main" in entries) return "main";
  if (systemAgentId !== undefined && systemAgentId in entries) return systemAgentId;
  return agentIds[0];
}

/**
 * Read the on-disk config and resolve its ambient channel owner.
 *
 * Runtime callers outside config writing (Desktop's outbound sends) use this so
 * the owner is read from the same config the gateway is running on rather than
 * re-derived from a local guess.
 */
export function readChannelOwnerAgentId(configPath?: string): string | undefined {
  return resolveChannelOwnerAgentId(readExistingConfig(configPath ?? resolveOpenClawConfigPath()));
}

/**
 * Guarantee every configured channel has a channel-wide wildcard binding.
 *
 * Runs immediately after canonicalizeAgentRoster: multi-agent rosters carry
 * `agents.ownership = "explicit"`, which removes OpenClaw's legacy
 * default-agent fallback. A channel account with no covering binding then
 * fails inbound dispatch with AgentSelectionRequiredError. Appending a
 * channel-wide wildcard (`match.accountId = "*"`) restores the pre-explicit
 * fallback semantics without ever overriding user routing — exact account
 * and peer bindings always outrank the channel wildcard in OpenClaw's
 * tiered binding resolution, and an existing wildcard is left untouched.
 *
 * Existing bindings are never modified or removed; missing wildcards are
 * only appended. Because writeGatewayConfig runs on every Desktop startup,
 * this also self-heals installs whose accounts predate binding writes.
 */
function ensureChannelOwnerBindings(config: Record<string, unknown>): void {
  // Sole-agent rosters keep OpenClaw's legacy default-agent fallback, so
  // unbound accounts still route and no binding is needed.
  const ownerAgentId = resolveChannelOwnerAgentId(config);
  if (!ownerAgentId) return;

  const channels =
    config.channels && typeof config.channels === "object" && !Array.isArray(config.channels)
      ? (config.channels as Record<string, unknown>)
      : {};

  const bindings = (Array.isArray(config.bindings) ? config.bindings : []) as Array<
    Record<string, unknown>
  >;

  for (const [channelId, channelValue] of Object.entries(channels)) {
    if (!channelValue || typeof channelValue !== "object" || Array.isArray(channelValue)) continue;
    const channelLower = channelId.trim().toLowerCase();
    const hasCovering = bindings.some((binding) => {
      if (!binding || typeof binding !== "object" || Array.isArray(binding)) return false;
      const match = binding.match;
      if (!match || typeof match !== "object" || Array.isArray(match)) return false;
      const record = match as Record<string, unknown>;
      const matchChannel =
        typeof record.channel === "string" ? record.channel.trim().toLowerCase() : "";
      if (matchChannel !== channelLower) return false;
      const matchAccountId = typeof record.accountId === "string" ? record.accountId.trim() : "";
      return matchAccountId === "*";
    });
    if (!hasCovering) {
      bindings.push({
        agentId: ownerAgentId,
        match: { channel: channelId, accountId: "*" },
      });
      config.bindings = bindings;
      log.info(`Added wildcard binding for channel "${channelId}" -> agent "${ownerAgentId}"`);
    }
  }
}

function removeGeminiOAuthRuntimeConfig(config: Record<string, unknown>, stateDir: string): void {
  rmSync(join(stateDir, "bin", "rivonclaw-gemini-cli"), { force: true });
  rmSync(join(stateDir, "bin", "rivonclaw-gemini-cli.cmd"), { force: true });
  rmSync(join(stateDir, "gemini-cli-home"), { recursive: true, force: true });

  const models = config.models;
  if (models && typeof models === "object" && !Array.isArray(models)) {
    const providers = (models as Record<string, unknown>).providers;
    if (providers && typeof providers === "object" && !Array.isArray(providers)) {
      delete (providers as Record<string, unknown>)[REMOVED_GEMINI_RUNTIME_PROVIDER];
      if (Object.keys(providers).length === 0) {
        delete (models as Record<string, unknown>).providers;
      }
    }
  }

  const agents = config.agents;
  if (!agents || typeof agents !== "object" || Array.isArray(agents)) return;
  const defaults = (agents as Record<string, unknown>).defaults;
  if (!defaults || typeof defaults !== "object" || Array.isArray(defaults)) return;
  const defaultsRecord = defaults as Record<string, unknown>;

  // cliBackends was removed from OpenClaw's canonical config surface.
  delete defaultsRecord.cliBackends;

  const configuredModels = defaultsRecord.models;
  if (
    configuredModels &&
    typeof configuredModels === "object" &&
    !Array.isArray(configuredModels)
  ) {
    for (const id of Object.keys(configuredModels)) {
      if (id.startsWith(`${REMOVED_GEMINI_RUNTIME_PROVIDER}/`)) {
        delete (configuredModels as Record<string, unknown>)[id];
      }
    }
    if (Object.keys(configuredModels).length === 0) delete defaultsRecord.models;
  }

  const selectedModel = defaultsRecord.model;
  if (typeof selectedModel === "string") {
    if (selectedModel.startsWith(`${REMOVED_GEMINI_RUNTIME_PROVIDER}/`)) {
      delete defaultsRecord.model;
    }
  } else if (selectedModel && typeof selectedModel === "object" && !Array.isArray(selectedModel)) {
    const selected = selectedModel as Record<string, unknown>;
    let removedPrimary = false;
    if (
      typeof selected.primary === "string" &&
      selected.primary.startsWith(`${REMOVED_GEMINI_RUNTIME_PROVIDER}/`)
    ) {
      delete selected.primary;
      removedPrimary = true;
    }
    if (Array.isArray(selected.fallbacks)) {
      const remainingFallbacks = selected.fallbacks.filter(
        (id) => typeof id !== "string" || !id.startsWith(`${REMOVED_GEMINI_RUNTIME_PROVIDER}/`),
      );
      if (removedPrimary && typeof remainingFallbacks[0] === "string") {
        selected.primary = remainingFallbacks.shift();
      }
      if (remainingFallbacks.length > 0) {
        selected.fallbacks = remainingFallbacks;
      } else {
        delete selected.fallbacks;
      }
    }
    if (Object.keys(selected).length === 0) delete defaultsRecord.model;
  }
}

function removeRuntimeIncompatiblePluginHookKeys(config: Record<string, unknown>): void {
  const plugins = config.plugins;
  if (!plugins || typeof plugins !== "object" || Array.isArray(plugins)) return;

  const entries = (plugins as Record<string, unknown>).entries;
  if (!entries || typeof entries !== "object" || Array.isArray(entries)) return;

  for (const entry of Object.values(entries as Record<string, unknown>)) {
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) continue;

    const hooks = (entry as Record<string, unknown>).hooks;
    if (!hooks || typeof hooks !== "object" || Array.isArray(hooks)) continue;
    if (!Object.prototype.hasOwnProperty.call(hooks, "allowConversationAccess")) continue;
    if (typeof (hooks as Record<string, unknown>).allowConversationAccess === "boolean") continue;

    delete (hooks as Record<string, unknown>).allowConversationAccess;
    if (Object.keys(hooks as Record<string, unknown>).length === 0) {
      delete (entry as Record<string, unknown>).hooks;
    }
  }
}

function mergePluginWebSearchConfig(
  config: Record<string, unknown>,
  pluginId: string,
  webSearch: Record<string, unknown>,
  overwriteExisting: boolean,
): void {
  const plugins = ensureRecord(config, "plugins");
  const entries = ensureRecord(plugins, "entries");
  const entry = ensureRecord(entries, pluginId);
  const entryConfig = ensureRecord(entry, "config");
  const existingWebSearch =
    entryConfig.webSearch &&
    typeof entryConfig.webSearch === "object" &&
    !Array.isArray(entryConfig.webSearch)
      ? (entryConfig.webSearch as Record<string, unknown>)
      : {};

  entry.enabled = true;
  entryConfig.webSearch = overwriteExisting
    ? { ...existingWebSearch, ...webSearch }
    : { ...webSearch, ...existingWebSearch };
}

function clearPluginWebSearchApiKey(config: Record<string, unknown>, pluginId: string): void {
  const plugins = config.plugins;
  if (!plugins || typeof plugins !== "object" || Array.isArray(plugins)) return;
  const entries = (plugins as Record<string, unknown>).entries;
  if (!entries || typeof entries !== "object" || Array.isArray(entries)) return;
  const entry = (entries as Record<string, unknown>)[pluginId];
  if (!entry || typeof entry !== "object" || Array.isArray(entry)) return;
  const entryConfig = (entry as Record<string, unknown>).config;
  if (!entryConfig || typeof entryConfig !== "object" || Array.isArray(entryConfig)) return;
  const webSearch = (entryConfig as Record<string, unknown>).webSearch;
  if (!webSearch || typeof webSearch !== "object" || Array.isArray(webSearch)) return;
  delete (webSearch as Record<string, unknown>).apiKey;
}

/**
 * Strip keys that the OpenClaw Zod schema does not recognise at any nesting
 * level.  Uses `OpenClawSchema.safeParse()` to detect `unrecognized_keys`
 * issues, navigates to the parent object via the issue path, and deletes the
 * offending keys.  Returns dot-joined paths of all removed keys for logging.
 */
function stripUnknownKeys(config: Record<string, unknown>): string[] {
  const allRemoved: string[] = [];

  for (let pass = 0; pass < 10; pass++) {
    const result = OpenClawSchema.safeParse(config);
    if (result.success) break;

    let found = false;
    for (const issue of result.error.issues) {
      if (issue.code !== "unrecognized_keys") continue;

      // Walk the path to reach the object containing the bad keys.
      let target: unknown = config;
      for (const segment of issue.path) {
        if (target == null || typeof target !== "object") {
          target = null;
          break;
        }
        target = (target as Record<PropertyKey, unknown>)[segment];
      }

      if (target != null && typeof target === "object" && !Array.isArray(target)) {
        for (const key of issue.keys) {
          delete (target as Record<string, unknown>)[key];
          allRemoved.push([...issue.path, key].join("."));
          found = true;
        }
      }
    }

    if (!found) break;
  }

  return allRemoved;
}

/**
 * Fix semantic validation errors by progressively deleting the offending
 * config path.  When the leaf key doesn't exist (e.g. a "required" field
 * that is missing), walks upward and deletes the nearest existing ancestor.
 *
 * RivonClaw-managed top-level keys are protected — if the schema rejects
 * something we wrote ourselves, that's a bug we should surface, not hide.
 */
function fixSemanticErrors(config: Record<string, unknown>): string[] {
  const allRemoved: string[] = [];

  for (let pass = 0; pass < 20; pass++) {
    const result = OpenClawSchema.safeParse(config);
    if (result.success) break;

    const issues = result.error.issues.filter(
      (i: { code: string }) => i.code !== "unrecognized_keys",
    );
    if (issues.length === 0) break;

    let progress = false;
    for (const issue of issues) {
      const path = [...issue.path];
      // Need at least depth 2: never delete a top-level key, only leaves.
      if (path.length <= 1) continue;

      // Only attempt to delete the exact leaf the error points to.
      // If the leaf doesn't exist in the config (e.g. a required-but-
      // missing field), give up — never escalate upward.
      const keyToDelete = String(path[path.length - 1]);
      const parentPath = path.slice(0, -1);

      let parent: unknown = config;
      for (const seg of parentPath) {
        if (parent == null || typeof parent !== "object") {
          parent = null;
          break;
        }
        parent = (parent as Record<PropertyKey, unknown>)[seg];
      }

      if (
        parent != null &&
        typeof parent === "object" &&
        !Array.isArray(parent) &&
        keyToDelete in (parent as Record<string, unknown>)
      ) {
        delete (parent as Record<string, unknown>)[keyToDelete];
        allRemoved.push(path.join("."));
        progress = true;
      }

      // Re-parse after each deletion to avoid cascading mis-deletions.
      if (progress) break;
    }

    if (!progress) break;
  }

  return allRemoved;
}

/**
 * Validate a complete OpenClaw config without repairing it.
 *
 * Targeted Desktop mutations use this strict boundary so an invalid candidate
 * never replaces the last configuration that successfully passed the pinned
 * vendor schema.
 */
export function assertValidOpenClawConfig(config: Record<string, unknown>): void {
  const result = OpenClawSchema.safeParse(config);
  if (result.success) return;

  const summary = result.error.issues
    .slice(0, 8)
    .map((issue) => `${issue.path.join(".") || "<root>"}: ${issue.message}`)
    .join("; ");
  throw new Error(`Invalid OpenClaw config: ${summary}`);
}

/**
 * Persist a validated config using same-directory atomic replacement.
 *
 * The previous valid file is retained as `.last-known-good`; agent-local
 * `models.json` remains entirely vendor-owned and is never touched here.
 */
export function writeOpenClawConfigAtomically(
  configPath: string,
  config: Record<string, unknown>,
): void {
  const directory = dirname(configPath);
  mkdirSync(directory, { recursive: true });
  const tempPath = join(
    directory,
    `.${configPath.slice(directory.length + 1)}.${process.pid}.${Date.now()}.tmp`,
  );
  const previousMode = existsSync(configPath) ? statSync(configPath).mode & 0o777 : 0o600;

  try {
    writeFileSync(tempPath, JSON.stringify(config, null, 2) + "\n", {
      encoding: "utf-8",
      mode: previousMode,
    });
    if (existsSync(configPath)) {
      try {
        const previous = JSON.parse(readFileSync(configPath, "utf-8")) as Record<string, unknown>;
        if (OpenClawSchema.safeParse(previous).success) {
          copyFileSync(configPath, `${configPath}${LAST_KNOWN_GOOD_SUFFIX}`);
        }
      } catch {
        // Preserve an older validated backup rather than replacing it with a
        // malformed or partially written current file.
      }
    }
    renameSync(tempPath, configPath);
  } finally {
    if (existsSync(tempPath)) {
      rmSync(tempPath, { force: true });
    }
  }
}

/** Plugin IDs that have been permanently removed from the project. */
const REMOVED_PLUGIN_IDS = new Set([
  "wecom",
  "dingtalk",
  // W31: tiktok-shop replaced by dynamic tool registration via @Tool decorator (ADR-035).
  // rivonclaw-ecommerce plugin was never shipped — removed during W31 refactor.
  "tiktok-shop",
  "rivonclaw-ecommerce",
  // v2026.4.1: google-gemini-cli-auth merged into the google extension plugin;
  // qwen-portal-auth removed (Qwen provider restructured).
  "google-gemini-cli-auth",
  "qwen-portal-auth",
  // v2026.4.3: channel-manager previously wrote the bare channel ID "mobile"
  // into plugins.entries instead of the full plugin ID "rivonclaw-mobile-chat-channel".
  // Clean up the stale entry so the gateway stops warning about it.
  "mobile",
  // v2026.4.11: modelstudio merged into the qwen extension plugin.
  "modelstudio",
  // v1.8.10: RivonClaw Desktop ships an OpenClaw CLI shim, so the prompt
  // override plugin that told agents not to use the CLI is removed. Vendor prompt
  // patch 0009 also replaces the upstream CLI guidance directly in OpenClaw.
  "easyclaw-tools",
  "rivonclaw-tools",
  // v1.9.0: RivonClaw's custom file-permissions plugin and UI were removed.
  // OpenClaw's native sandbox configuration is the remaining file boundary.
  "easyclaw-file-permissions",
  "rivonclaw-file-permissions",
  // v1.9.0: Browser Profiles and the CDP/session-state plugin were removed.
  "browser-profiles-tools",
  "rivonclaw-browser-profiles-tools",
  // v1.9.61: 爪聊 mobile chat retired; its channel plugin no longer ships.
  "rivonclaw-mobile-chat-channel",
  "mobile-chat-channel",
]);

/** Historical optional-provider deny entries. Remove only the stale deny
 * references; provider entries are preserved and packaged providers stay usable. */
const STALE_OPTIONAL_PLUGIN_DENY_IDS = new Set([
  "amazon-bedrock",
  "anthropic-vertex",
  "chutes",
  "cloudflare-ai-gateway",
  "byteplus",
  "deepseek",
  "github-copilot",
  "kilocode",
  "kimi",
  "mistral",
  "moonshot",
  "qianfan",
  "synthetic",
  "venice",
  "vercel-ai-gateway",
  "volcengine",
  "xiaomi",
]);

const RIVONCLAW_CLOUD_PROVIDER_ID = "rivonclaw-pro";
const RIVONCLAW_CLOUD_COMPACTION_MODEL = "rivonclaw-pro/rivonclaw-flagship";
const RIVONCLAW_COMPACTION_TIMEOUT_SECONDS = 360;
const LEGACY_RIVONCLAW_CLOUD_COMPACTION_MODELS = new Set([
  "rivonclaw-pro/gpt-5.6-luna",
  RIVONCLAW_CLOUD_COMPACTION_MODEL,
]);

// TODO(cleanup): Remove after v1.8.0 — by then all users will have upgraded past the rebrand.
/** Plugin IDs renamed during the EasyClaw → RivonClaw rebrand.
 *  Old names are replaced with new names in plugins.allow on every config write. */
const RENAMED_PLUGIN_IDS: Record<string, string> = {
  // v1.6 → v1.7: easyclaw → rivonclaw rebrand
  "easyclaw-event-bridge": "rivonclaw-event-bridge",
  // v1.7 → v1.8: unify all extensions under rivonclaw- prefix
  "search-browser-fallback": "rivonclaw-search-browser-fallback",
};

const MANAGED_MERCHANT_EXTENSION_IDS = new Set([
  "rivonclaw-cloud-tools",
  "rivonclaw-cs",
  "rivonclaw-ecom",
  "rivonclaw-local-tools",
]);

const REMOVED_PLUGIN_LOAD_PATH_HINTS = [
  "@larksuite/openclaw-lark",
  "/node_modules/@larksuite/openclaw-lark",
  "\\node_modules\\@larksuite\\openclaw-lark",
];

/**
 * Find the monorepo root by looking for pnpm-workspace.yaml
 */
function findMonorepoRoot(startDir: string = process.cwd()): string | null {
  let currentDir = resolve(startDir);
  const root = resolve("/");

  while (currentDir !== root) {
    const workspaceFile = join(currentDir, "pnpm-workspace.yaml");
    if (existsSync(workspaceFile)) {
      return currentDir;
    }
    currentDir = dirname(currentDir);
  }

  return null;
}

/**
 * Resolve the absolute path to the RivonClaw extensions/ directory.
 * Each subdirectory with openclaw.plugin.json is auto-discovered by OpenClaw.
 */
function resolveExtensionsDir(): string {
  const monorepoRoot = findMonorepoRoot();
  if (!monorepoRoot) {
    return resolve(process.cwd(), "extensions");
  }
  return resolve(monorepoRoot, "extensions");
}

function isStalePluginLoadPath(
  pathValue: string,
  extDir: string,
  merchantExtensionPaths: string[],
): boolean {
  const normalized = pathValue.replace(/\\/g, "/");
  const resolvedNormalized = resolve(pathValue).replace(/\\/g, "/");
  return (
    REMOVED_PLUGIN_LOAD_PATH_HINTS.some((hint) => normalized.includes(hint.replace(/\\/g, "/"))) ||
    REMOVED_PLUGIN_LOAD_PATH_HINTS.some((hint) =>
      resolvedNormalized.includes(hint.replace(/\\/g, "/")),
    ) ||
    merchantExtensionPaths.some((merchantPath) => {
      const normalizedMerchant = resolve(merchantPath).replace(/\\/g, "/");
      return resolvedNormalized === normalizedMerchant;
    }) ||
    normalized.endsWith("/extensions") ||
    normalized.endsWith("/extensions-merchant") ||
    pathValue === extDir
  );
}

/** Generate a random hex token for gateway auth. */
export function generateGatewayToken(): string {
  return randomBytes(32).toString("hex");
}

/**
 * Build OpenClaw-compatible provider configs from EXTRA_MODELS.
 *
 * EXTRA_MODELS contains providers not natively supported by OpenClaw
 * (e.g. zhipu, volcengine). This function generates the `models.providers`
 * config entries so OpenClaw registers them as custom providers.
 *
 * All EXTRA_MODELS providers use OpenAI-compatible APIs.
 */
export function buildExtraProviderConfigs(): Record<
  string,
  {
    baseUrl: string;
    api: string;
    models: Array<{
      id: string;
      name: string;
      reasoning: boolean;
      input: Array<"text" | "image">;
      cost: { input: number; output: number; cacheRead: number; cacheWrite: number };
      contextWindow: number;
      contextTokens?: number;
      maxTokens: number;
    }>;
  }
> {
  const result: Record<
    string,
    {
      baseUrl: string;
      api: string;
      models: Array<{
        id: string;
        name: string;
        reasoning: boolean;
        input: Array<"text" | "image">;
        cost: { input: number; output: number; cacheRead: number; cacheWrite: number };
        contextWindow: number;
        contextTokens?: number;
        maxTokens: number;
      }>;
    }
  > = {};

  for (const provider of ALL_PROVIDERS) {
    const meta = getProviderMeta(provider);
    const models = meta?.extraModels;
    if (!models || models.length === 0) continue;

    result[provider] = {
      baseUrl: meta!.baseUrl,
      api: meta!.api ?? "openai-completions",
      models: models.map((m) => ({
        id: m.modelId,
        name: m.displayName,
        reasoning: false,
        input: (m.supportsVision ? ["text", "image"] : ["text"]) as Array<"text" | "image">,
        cost: m.cost ?? { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
        contextWindow: m.contextWindow ?? 128000,
        ...(m.contextTokens === undefined ? {} : { contextTokens: m.contextTokens }),
        maxTokens: m.maxTokens ?? 8192,
      })),
    };
  }

  return result;
}

/** Minimal OpenClaw config structure that RivonClaw manages. */
export interface OpenClawGatewayConfig {
  gateway?: {
    port?: number;
    auth?: {
      mode?: "token";
      token?: string;
    };
  };
  agents?: {
    defaults?: {
      model?: {
        primary?: string;
      };
      blockStreamingDefault?: "off" | "on";
      blockStreamingBreak?: "text_end" | "message_end";
    };
  };
  tools?: {
    allow?: string[];
    exec?: {
      host?: string;
      security?: string;
      ask?: string;
    };
  };
  plugins?: {
    allow?: string[];
    load?: {
      paths?: string[];
    };
    entries?: Record<string, unknown>;
  };
  skills?: {
    load?: {
      extraDirs?: string[];
    };
  };
}

// Re-export from @rivonclaw/core for backward compatibility.
export { DEFAULT_GATEWAY_PORT } from "@rivonclaw/core";
export { resolveOpenClawStateDir, resolveOpenClawConfigPath } from "@rivonclaw/core/node";

// Use the core implementations internally.
const resolveOpenClawStateDir = _resolveOpenClawStateDir;
const resolveOpenClawConfigPath = _resolveOpenClawConfigPath;

/**
 * Read existing OpenClaw config from disk.
 * Returns an empty object if the file does not exist or cannot be parsed.
 */
export function readExistingConfig(configPath: string): Record<string, unknown> {
  try {
    if (existsSync(configPath)) {
      return JSON.parse(readFileSync(configPath, "utf-8")) as Record<string, unknown>;
    }
  } catch {
    log.warn(`Failed to read existing config at ${configPath}, starting fresh`);
  }
  return {};
}

export interface WriteGatewayConfigOptions {
  /** Absolute path where the config should be written. Defaults to resolveOpenClawConfigPath(). */
  configPath?: string;
  /** The gateway HTTP port. */
  gatewayPort?: number;
  /** Auth token for the gateway. Auto-generated if not provided in ensureGatewayConfig. */
  gatewayToken?: string;
  /** Default model configuration (provider + model ID). Use null to clear a stale default. */
  defaultModel?: { provider: string; modelId: string } | null;
  /**
   * Default model applied ONLY when no `agents.defaults.model.primary` is
   * configured yet. Targeted mutations own that field once it exists, so a full
   * config regeneration must not clobber it — but leaving it absent is unsafe:
   * OpenClaw then derives its own default, and that derivation stops at the
   * first configured provider row carrying its built-in default model. Seeding
   * from the active provider key keeps the user's selection authoritative
   * without overriding a deliberate vendor-side choice.
   */
  defaultModelSeed?: { provider: string; modelId: string } | null;
  /** Image generation model configuration. Use null to clear a stale route. */
  imageGenerationModel?: {
    primary: string;
    timeoutMs?: number;
  } | null;
  /** Plugin configuration object for OpenClaw. */
  plugins?: {
    allow?: string[];
    load?: {
      paths?: string[];
    };
    entries?: Record<string, unknown>;
  };
  /** Array of extra skill directories for OpenClaw to load. */
  extraSkillDirs?: string[];
  /** Channel accounts from SQLite — written back into config.channels so the
   *  config file can be fully reconstructed from SQLite (source of truth). */
  channelAccounts?: Array<{
    channelId: string;
    accountId: string;
    config: Record<string, unknown>;
  }>;
  /**
   * Write a gateway that serves no channel at all (ADR-134 closeout build): drops the
   * whole `channels` section, disables every channel plugin entry that exists, and
   * ignores `channelAccounts`. Without it, accounts already in the file would keep
   * their channels running, because the config merge preserves them.
   */
  omitChannels?: boolean;
  /**
   * `false` writes `cron.enabled: false`: stored jobs stay listable over RPC but the
   * scheduler never arms, so no job can fire. `true` removes an earlier explicit `false`.
   * Absent leaves the section alone.
   */
  cronEnabled?: boolean;
  /** Enable the OpenAI-compatible /v1/chat/completions endpoint (disabled by default in OpenClaw). */
  enableChatCompletions?: boolean;
  /** Enable commands.restart so SIGUSR1 graceful reload is authorized. */
  commandsRestart?: boolean;
  /** STT (Speech-to-Text) configuration. */
  stt?: {
    enabled: boolean;
    provider: "groq" | "volcengine";
    /** Absolute path to the Node.js binary (for CLI-based STT providers like volcengine). */
    nodeBin?: string;
    /** Absolute path to the Volcengine STT CLI script. */
    sttCliPath?: string;
  };
  /** Web search configuration. */
  webSearch?: {
    enabled: boolean;
    provider: "brave" | "perplexity" | "grok" | "gemini" | "kimi";
    /** Env var name containing the API key. Written as ${VAR} in config for OpenClaw to resolve. */
    apiKeyEnvVar?: string;
  };
  /** Embedding / memory search configuration. */
  embedding?: {
    enabled: boolean;
    provider: "openai" | "gemini" | "voyage" | "mistral" | "ollama";
    /** Env var name containing the API key. Written as ${VAR} in config for OpenClaw to resolve. */
    apiKeyEnvVar?: string;
  };
  /** Absolute path to the RivonClaw extensions/ directory.
   *  When provided, added to plugins.load.paths for auto-discovery of all
   *  extensions with openclaw.plugin.json manifests.
   *  In packaged Electron apps: set to process.resourcesPath + "extensions".
   *  In dev: auto-resolved from monorepo root if not provided. */
  extensionsDir?: string;
  /** Optional per-plugin merchant extension load paths.
   *  When provided, these paths replace the default sibling extensions-merchant
   *  directory discovery. This lets desktop stage selected plugin manifests
   *  (for example dynamic cloud-tool contracts) without loading duplicate plugin ids. */
  merchantExtensionPaths?: string[];
  /** Skip OpenClaw bootstrap (prevents creating template files like AGENTS.md on first startup). */
  skipBootstrap?: boolean;
  /** Agent workspace directory. Written as agents.defaults.workspace so OpenClaw stores
   *  SOUL.md, USER.md, memory/ etc. under the RivonClaw-managed state dir instead of ~/.openclaw/workspace. */
  agentWorkspace?: string;
  /** RivonClaw-managed OpenClaw agents. Existing non-managed agents are preserved. */
  managedAgents?: Array<{
    id: string;
    workspace?: string;
    /** Explicit workspace-local Skill allowlist for this managed agent. */
    skills?: string[];
    /** Per-agent tool restrictions written through to OpenClaw. */
    tools?: {
      allow?: string[];
      alsoAllow?: string[];
      deny?: string[];
      fs?: {
        workspaceOnly?: boolean;
      };
    };
    /** Set to null to remove a previously managed per-agent cap. */
    contextTokens?: number | null;
    thinkingDefault?: "off" | "minimal" | "low" | "medium" | "high" | "xhigh" | "adaptive" | "max";
    reasoningDefault?: "on" | "off" | "stream";
  }>;
  /** Explicit owner allowlist for commands.ownerAllowFrom.
   *  If provided, replaces the default ["openclaw-control-ui"]. */
  ownerAllowFrom?: string[];
  /** Absolute path to the Control UI dist directory (containing index.html).
   *  When provided, written as gateway.controlUi.root so the gateway skips
   *  auto-resolution and avoids a ~2 s auto-build check on startup. */
  controlUiRoot?: string;
  /** @deprecated Use browserMode instead. */
  forceStandaloneBrowser?: boolean;
  /**
   * Browser launch mode.
   * - "standalone" (default): OpenClaw launches its own isolated Chrome with the "clawd" driver.
   * - "cdp": Connect to the user's existing Chrome via CDP remote debugging port.
   */
  browserMode?: "standalone" | "cdp";
  /** CDP remote debugging port (default 9222). Only used when browserMode is "cdp". */
  browserCdpPort?: number;
  /**
   * Extra LLM providers to register in OpenClaw's models.providers config.
   * Used for providers not natively supported by OpenClaw (e.g. zhipu, volcengine).
   */
  extraProviders?: Record<
    string,
    {
      baseUrl: string;
      api?: string;
      timeoutSeconds?: number;
      /** Static headers merged into every request made through this provider. */
      headers?: Record<string, string>;
      models: Array<{
        id: string;
        name: string;
        /** Optional per-model transport override supported by OpenClaw. */
        api?: string;
        /** Optional per-model endpoint override supported by OpenClaw. */
        baseUrl?: string;
        reasoning?: boolean;
        input?: Array<"text" | "image">;
        cost?: { input: number; output: number; cacheRead: number; cacheWrite: number };
        contextWindow?: number;
        contextTokens?: number;
        maxTokens?: number;
      }>;
    }
  >;
  /** Provider keys managed by RivonClaw (the full set from buildExtraProviderConfigs).
   *  Used to clean up stale providers from previous configs that are no longer active. */
  managedProviderKeys?: string[];
  /** Provider definitions whose models should be merged by ID instead of replacing the catalog. */
  overlayProviderKeys?: string[];
  /** Override base URLs and models for local providers (e.g. Ollama with user-configured endpoint). */
  localProviderOverrides?: Record<
    string,
    {
      baseUrl: string;
      models: Array<{ id: string; name: string; inputModalities?: string[] }>;
    }
  >;
  /**
   * Tool allowlist for optional plugin tools (ADR-031).
   * Written to `tools.allow` in openclaw.json so that `collectExplicitAllowlist()`
   * includes these entries and `resolvePluginTools()` makes optional tools visible.
   * Entries can be tool names or plugin IDs.
   */
  toolAllowlist?: string[];
  /**
   * Tool allowlist additions for the active profile.
   * Written to `tools.alsoAllow`, which re-enables plugin tools before the
   * profile-stage filter can drop them.
   */
  toolAlsoAllowlist?: string[];
  /** mDNS/Bonjour discovery configuration. Set mode to "off" to disable
   *  network discovery (desktop app manages its own device pairing). */
  discovery?: { mdns?: { mode?: "off" | "on" } };
}

const RIVONCLAW_TELEGRAM_DEBUG_ACCOUNT_ID = "rivonclaw-support";

function resolveTelegramDefaultAccountId(
  accounts: Record<string, Record<string, unknown>>,
  existingChannel: Record<string, unknown>,
): string | undefined {
  const accountIds = Object.keys(accounts);
  if (accountIds.length === 0) return undefined;

  const configuredDefault =
    typeof existingChannel.defaultAccount === "string" ? existingChannel.defaultAccount.trim() : "";
  if (
    configuredDefault &&
    configuredDefault !== RIVONCLAW_TELEGRAM_DEBUG_ACCOUNT_ID &&
    Object.prototype.hasOwnProperty.call(accounts, configuredDefault)
  ) {
    return configuredDefault;
  }

  if (Object.prototype.hasOwnProperty.call(accounts, "default")) {
    return "default";
  }

  return accountIds.find((accountId) => accountId !== RIVONCLAW_TELEGRAM_DEBUG_ACCOUNT_ID);
}

function applyTelegramDefaultAccount(
  channelId: string,
  channel: Record<string, unknown>,
  accounts: Record<string, Record<string, unknown>>,
): void {
  if (channelId !== "telegram") return;
  const defaultAccount = resolveTelegramDefaultAccountId(accounts, channel);
  if (defaultAccount) {
    channel.defaultAccount = defaultAccount;
  } else {
    delete channel.defaultAccount;
  }
}

/**
 * Write the OpenClaw gateway config file.
 *
 * Merges RivonClaw-managed fields into any existing config so that
 * user-added fields are preserved. Only fields explicitly provided
 * in options are written; omitted fields are left untouched.
 *
 * Returns the absolute path of the written config file.
 */
export function writeGatewayConfig(options: WriteGatewayConfigOptions): string {
  const configPath = options.configPath ?? resolveOpenClawConfigPath();
  const stateDir = dirname(configPath);

  // Ensure the parent directory exists
  mkdirSync(stateDir, { recursive: true });

  // Read existing config to preserve user settings
  const existing = readExistingConfig(configPath);

  // Shallow-clone the top level
  const config: Record<string, unknown> = { ...existing };

  // Gateway section
  if (options.gatewayPort !== undefined || options.gatewayToken !== undefined) {
    const existingGateway =
      typeof config.gateway === "object" && config.gateway !== null
        ? (config.gateway as Record<string, unknown>)
        : {};

    const merged: Record<string, unknown> = { ...existingGateway };

    if (options.gatewayPort !== undefined) {
      merged.port = options.gatewayPort;
      merged.mode = existingGateway.mode ?? "local";
    }

    if (options.gatewayToken !== undefined) {
      const existingAuth =
        typeof existingGateway.auth === "object" && existingGateway.auth !== null
          ? (existingGateway.auth as Record<string, unknown>)
          : {};
      merged.auth = {
        ...existingAuth,
        mode: "token",
        token: options.gatewayToken,
      };
    }

    // Control UI is disabled by default — EasyClaw's Panel provides the UI.
    // This prevents the gateway's expensive auto-build check (~30 s in dev
    // when dist/control-ui/ doesn't exist). When controlUiRoot is explicitly
    // provided, re-enable and set the root path.
    const controlUiConfig: Record<string, unknown> = {
      enabled: false,
    };
    if (options.controlUiRoot) {
      controlUiConfig.enabled = true;
      controlUiConfig.root = options.controlUiRoot;
    }
    const reloadConfig =
      typeof merged.reload === "object" && merged.reload !== null
        ? (merged.reload as Record<string, unknown>)
        : {};
    // RivonClaw Desktop owns process restarts through GatewayLauncher. Hybrid
    // keeps dynamic config reloads while allowing OpenClaw to classify fields
    // that require a restart; Desktop still controls explicit process restarts.
    merged.reload = { ...reloadConfig, mode: "hybrid" };
    merged.controlUi = controlUiConfig;

    config.gateway = merged;
  }

  // mDNS/Bonjour discovery configuration
  if (options.discovery) {
    config.discovery = options.discovery;
  }

  // Enable /v1/chat/completions endpoint (used by rule compilation pipeline)
  if (options.enableChatCompletions !== undefined) {
    const existingGateway =
      typeof config.gateway === "object" && config.gateway !== null
        ? (config.gateway as Record<string, unknown>)
        : {};
    const existingHttp =
      typeof existingGateway.http === "object" && existingGateway.http !== null
        ? (existingGateway.http as Record<string, unknown>)
        : {};
    const existingEndpoints =
      typeof existingHttp.endpoints === "object" && existingHttp.endpoints !== null
        ? (existingHttp.endpoints as Record<string, unknown>)
        : {};
    config.gateway = {
      ...existingGateway,
      http: {
        ...existingHttp,
        endpoints: {
          ...existingEndpoints,
          chatCompletions: { enabled: options.enableChatCompletions },
        },
      },
    };
  }

  // Enable commands.restart for SIGUSR1 graceful reload
  if (options.commandsRestart !== undefined) {
    const existingCommands =
      typeof config.commands === "object" && config.commands !== null
        ? (config.commands as Record<string, unknown>)
        : {};
    config.commands = {
      ...existingCommands,
      restart: options.commandsRestart,
    };
  }

  // ownerAllowFrom controls which senders get owner-only tools (gateway, cron).
  // Always includes "openclaw-control-ui" (the panel webchat client ID).
  // Channel recipients marked as owners are passed via options.ownerAllowFrom.
  {
    const existingCommands =
      typeof config.commands === "object" && config.commands !== null
        ? (config.commands as Record<string, unknown>)
        : {};
    config.commands = {
      ...existingCommands,
      ownerAllowFrom: options.ownerAllowFrom ?? ["openclaw-control-ui"],
    };
  }

  // Default model selection → agents.defaults.model.primary
  if (options.defaultModel !== undefined || options.defaultModelSeed) {
    const existingAgents =
      typeof config.agents === "object" && config.agents !== null
        ? (config.agents as Record<string, unknown>)
        : {};
    const existingDefaults =
      typeof existingAgents.defaults === "object" && existingAgents.defaults !== null
        ? (existingAgents.defaults as Record<string, unknown>)
        : {};
    const existingModel =
      typeof existingDefaults.model === "object" && existingDefaults.model !== null
        ? (existingDefaults.model as Record<string, unknown>)
        : {};
    const nextModel = { ...existingModel };
    const hasConfiguredPrimary =
      typeof existingModel.primary === "string" && existingModel.primary.trim().length > 0;
    if (options.defaultModel === null) {
      delete nextModel.primary;
    } else if (options.defaultModel !== undefined) {
      nextModel.primary = `${resolveGatewayProvider(options.defaultModel.provider as LLMProvider)}/${options.defaultModel.modelId}`;
    } else if (options.defaultModelSeed && !hasConfiguredPrimary) {
      // Seed only — an existing selection always wins.
      nextModel.primary = `${resolveGatewayProvider(options.defaultModelSeed.provider as LLMProvider)}/${options.defaultModelSeed.modelId}`;
    }
    config.agents = {
      ...existingAgents,
      defaults: {
        ...existingDefaults,
        model: nextModel,
      },
    };
  }

  // Image generation model selection → agents.defaults.mediaModels.image.
  if (options.imageGenerationModel !== undefined) {
    const existingAgents =
      typeof config.agents === "object" && config.agents !== null
        ? (config.agents as Record<string, unknown>)
        : {};
    const existingDefaults =
      typeof existingAgents.defaults === "object" && existingAgents.defaults !== null
        ? (existingAgents.defaults as Record<string, unknown>)
        : {};
    const existingMediaModels =
      typeof existingDefaults.mediaModels === "object" && existingDefaults.mediaModels !== null
        ? (existingDefaults.mediaModels as Record<string, unknown>)
        : {};
    const nextDefaults = { ...existingDefaults };
    const nextMediaModels = { ...existingMediaModels };
    delete nextDefaults.imageGenerationModel;
    if (options.imageGenerationModel === null) {
      delete nextMediaModels.image;
    } else {
      nextMediaModels.image = {
        primary: options.imageGenerationModel.primary,
        ...(options.imageGenerationModel.timeoutMs !== undefined
          ? { timeoutMs: options.imageGenerationModel.timeoutMs }
          : {}),
      };
    }
    if (Object.keys(nextMediaModels).length > 0) nextDefaults.mediaModels = nextMediaModels;
    else delete nextDefaults.mediaModels;
    config.agents = {
      ...existingAgents,
      defaults: nextDefaults,
    };
  }

  // Skip bootstrap (prevents OpenClaw from creating template files on first startup)
  // Agent workspace directory (agents.defaults.workspace)
  if (options.skipBootstrap !== undefined || options.agentWorkspace !== undefined) {
    const existingAgents =
      typeof config.agents === "object" && config.agents !== null
        ? (config.agents as Record<string, unknown>)
        : {};
    const existingDefaults =
      typeof existingAgents.defaults === "object" && existingAgents.defaults !== null
        ? (existingAgents.defaults as Record<string, unknown>)
        : {};
    const patch: Record<string, unknown> = {};
    if (options.skipBootstrap !== undefined) {
      patch.skipBootstrap = options.skipBootstrap;
    }
    if (options.agentWorkspace !== undefined) {
      patch.workspace = options.agentWorkspace;
    }
    config.agents = {
      ...existingAgents,
      defaults: {
        ...existingDefaults,
        ...patch,
      },
    };
  }

  // Managed agents are merged by id so repeated config syncs are idempotent and
  // user-created agents keep their fields. Agent ownership is canonicalized
  // after all mutations so multi-agent fleets use OpenClaw's explicit routing.
  if (options.managedAgents !== undefined) {
    const existingAgents =
      typeof config.agents === "object" && config.agents !== null
        ? (config.agents as Record<string, unknown>)
        : {};
    const byId = collectAgentEntries(existingAgents);
    for (const managed of options.managedAgents) {
      const existingEntry = byId.get(managed.id) ?? {};
      const { id: managedId, ...managedConfig } = managed;
      const nextEntry = { ...existingEntry, ...managedConfig } as Record<string, unknown>;
      if (managed.contextTokens === null) {
        delete nextEntry.contextTokens;
      }
      byId.set(managedId, nextEntry);
    }
    const { list: _list, ...rest } = existingAgents;
    config.agents = { ...rest, entries: Object.fromEntries(byId) };
  }

  // Block streaming defaults — RivonClaw always enables block streaming so that
  // channel integrations can segment responses at text boundaries rather than
  // forwarding raw token-by-token SSE chunks.
  //
  {
    const existingAgents =
      typeof config.agents === "object" && config.agents !== null
        ? (config.agents as Record<string, unknown>)
        : {};
    const existingDefaults =
      typeof existingAgents.defaults === "object" && existingAgents.defaults !== null
        ? (existingAgents.defaults as Record<string, unknown>)
        : {};
    config.agents = {
      ...existingAgents,
      defaults: {
        ...existingDefaults,
        blockStreamingDefault: "on",
        blockStreamingBreak: "text_end",
      },
    };
  }

  removeGeminiOAuthRuntimeConfig(config, stateDir);

  // Compaction defaults — pin user-visible behavior so upstream default
  // changes don't silently alter the product experience on messaging channels.
  // notifyUser: false prevents "🧹 Compacting context..." messages from
  // reaching external channel users (Telegram, WhatsApp, etc.).
  {
    const existingAgents =
      typeof config.agents === "object" && config.agents !== null
        ? (config.agents as Record<string, unknown>)
        : {};
    const existingDefaults =
      typeof existingAgents.defaults === "object" && existingAgents.defaults !== null
        ? (existingAgents.defaults as Record<string, unknown>)
        : {};
    const existingCompaction =
      typeof existingDefaults.compaction === "object" && existingDefaults.compaction !== null
        ? (existingDefaults.compaction as Record<string, unknown>)
        : {};
    const existingMidTurnPrecheck =
      typeof existingCompaction.midTurnPrecheck === "object" &&
      existingCompaction.midTurnPrecheck !== null
        ? (existingCompaction.midTurnPrecheck as Record<string, unknown>)
        : {};
    const defaultGatewayProvider = options.defaultModel
      ? resolveGatewayProvider(options.defaultModel.provider as LLMProvider)
      : undefined;
    const existingCompactionModel =
      typeof existingCompaction.model === "string" ? existingCompaction.model.trim() : "";
    const existingCompactionTimeoutSeconds =
      typeof existingCompaction.timeoutSeconds === "number" &&
      Number.isFinite(existingCompaction.timeoutSeconds) &&
      existingCompaction.timeoutSeconds > 0
        ? Math.trunc(existingCompaction.timeoutSeconds)
        : 0;
    const hasManagedCloudCompactionModel =
      LEGACY_RIVONCLAW_CLOUD_COMPACTION_MODELS.has(existingCompactionModel);
    const shouldRemoveManagedCloudCompactionModel =
      options.defaultModel !== undefined &&
      defaultGatewayProvider !== RIVONCLAW_CLOUD_PROVIDER_ID &&
      hasManagedCloudCompactionModel;
    const compactionModel =
      defaultGatewayProvider === RIVONCLAW_CLOUD_PROVIDER_ID
        ? RIVONCLAW_CLOUD_COMPACTION_MODEL
        : shouldRemoveManagedCloudCompactionModel
          ? undefined
          : existingCompaction.model;
    const nextCompaction: Record<string, unknown> = {
      ...existingCompaction,
      ...(compactionModel ? { model: compactionModel } : {}),
      timeoutSeconds: Math.max(
        existingCompactionTimeoutSeconds,
        RIVONCLAW_COMPACTION_TIMEOUT_SECONDS,
      ),
      midTurnPrecheck: {
        ...existingMidTurnPrecheck,
        enabled: existingMidTurnPrecheck.enabled ?? true,
      },
      notifyUser: DEFAULTS.gatewayConfig.compactionNotifyUser,
    };
    if (shouldRemoveManagedCloudCompactionModel) {
      delete nextCompaction.model;
    }
    config.agents = {
      ...existingAgents,
      defaults: {
        ...existingDefaults,
        compaction: nextCompaction,
      },
    };
  }

  // Sandbox defaults — RivonClaw runs OpenClaw on the desktop host and manages
  // file/device boundaries itself. Force stale upstream sandbox settings off so
  // agent startup does not try to prepare per-run sandbox workspaces.
  {
    const existingAgents =
      typeof config.agents === "object" && config.agents !== null
        ? (config.agents as Record<string, unknown>)
        : {};
    const existingDefaults =
      typeof existingAgents.defaults === "object" && existingAgents.defaults !== null
        ? (existingAgents.defaults as Record<string, unknown>)
        : {};
    const existingSandbox =
      typeof existingDefaults.sandbox === "object" && existingDefaults.sandbox !== null
        ? (existingDefaults.sandbox as Record<string, unknown>)
        : {};
    config.agents = {
      ...existingAgents,
      defaults: {
        ...existingDefaults,
        sandbox: {
          ...existingSandbox,
          mode: "off",
        },
      },
    };
  }

  // OpenClaw enables two background model workloads by default: a main-agent
  // heartbeat every 30 minutes and a nightly memory dreaming sweep. RivonClaw
  // uses explicit automations for scheduled work and keeps long-term memory
  // promotion opt-in, so disable both when the user has not configured them.
  // Preserve explicit values so a future product control or manual config can
  // intentionally enable either feature without the config sync undoing it.
  applyBackgroundAgentDefaults(config);
  if (options.cronEnabled !== undefined) applyCronEnabled(config, options.cronEnabled);

  // Use OpenClaw's supported compatibility mode for Codex dynamic tools.
  // This is intentionally enforced rather than inherited from the upstream
  // default because "searchable" requires a tool_search surface that is not
  // present for every RivonClaw model/provider combination.
  applyCodexDynamicToolDefaults(config);

  // OpenClaw v2026.9.3 broadens omitted session/delegation policies. Preserve
  // Desktop's previous defaults without replacing explicit user choices.
  applySessionAccessDefaults(config);

  // Tools profile — RivonClaw is a desktop app with full agent capabilities.
  // OpenClaw v2026.3.2 defaults new installs to "messaging" (no file/exec tools).
  // RivonClaw needs "full" so file permissions, rules, and exec all work.
  //
  // Exec host — agent runs locally on the gateway host (not sandboxed).
  {
    const existingTools =
      typeof config.tools === "object" && config.tools !== null
        ? (config.tools as Record<string, unknown>)
        : {};
    const existingExec =
      typeof existingTools.exec === "object" && existingTools.exec !== null
        ? (existingTools.exec as Record<string, unknown>)
        : {};
    // Remove stale managed policy fields from previous config versions (ADR-031).
    // tools.allow/tools.alsoAllow are only written when explicitly provided below.
    const {
      allow: _staleAllow,
      alsoAllow: _staleAlsoAllow,
      ...cleanExistingTools
    } = existingTools as Record<string, unknown> & { allow?: unknown; alsoAllow?: unknown };
    config.tools = {
      ...cleanExistingTools,
      profile: DEFAULTS.gatewayConfig.toolsProfile,
      exec: {
        ...existingExec,
        host: DEFAULTS.gatewayConfig.execHost,
        security: DEFAULTS.gatewayConfig.execSecurity,
        ask: "off",
      },
    };
  }

  // Tool allowlist for optional plugin tools (ADR-031).
  // Written to `tools.allow` so that `collectExplicitAllowlist()` picks it up
  // and `resolvePluginTools()` makes optional tools visible to the LLM.
  if (options.toolAllowlist !== undefined) {
    const existingTools =
      typeof config.tools === "object" && config.tools !== null
        ? (config.tools as Record<string, unknown>)
        : {};
    config.tools = {
      ...existingTools,
      allow: options.toolAllowlist,
    };
  }

  if (options.toolAllowlist === undefined && options.toolAlsoAllowlist !== undefined) {
    const existingTools =
      typeof config.tools === "object" && config.tools !== null
        ? (config.tools as Record<string, unknown>)
        : {};
    config.tools = {
      ...existingTools,
      alsoAllow: options.toolAlsoAllowlist,
    };
  }

  // Clean up stale agents.defaults.tools (was incorrectly written there in an earlier version).
  {
    const agents = config.agents as Record<string, unknown> | undefined;
    const defaults = agents?.defaults as Record<string, unknown> | undefined;
    if (defaults && "tools" in defaults) {
      delete defaults.tools;
    }
  }

  // Plugins configuration
  if (options.plugins !== undefined || options.extensionsDir !== undefined) {
    const existingPlugins =
      typeof config.plugins === "object" && config.plugins !== null
        ? (config.plugins as Record<string, unknown>)
        : {};

    const merged: Record<string, unknown> = { ...existingPlugins };

    // Merge plugin load paths
    if (options.plugins?.load?.paths !== undefined) {
      const existingLoad =
        typeof existingPlugins.load === "object" && existingPlugins.load !== null
          ? (existingPlugins.load as Record<string, unknown>)
          : {};
      merged.load = {
        ...existingLoad,
        paths: options.plugins.load.paths,
      };
    }

    // Merge plugin entries — preserve entries added by channel setup
    // (e.g. telegram: { enabled: true }) while overlaying our entries.
    if (options.plugins?.entries !== undefined) {
      const existingEntries =
        typeof merged.entries === "object" && merged.entries !== null
          ? (merged.entries as Record<string, unknown>)
          : {};
      merged.entries = { ...existingEntries, ...options.plugins.entries };
    }

    // Merge plugin allowlist — keep entries added by the gateway doctor
    // (e.g. auto-enabled channel plugins) while ensuring our required
    // plugins are always present.
    if (options.plugins?.allow !== undefined) {
      const existingAllow = Array.isArray(merged.allow) ? (merged.allow as string[]) : [];
      merged.allow = [...new Set([...existingAllow, ...options.plugins.allow])];
    }

    // Add RivonClaw extensions directory to plugin load paths.
    // OpenClaw's discoverInDirectory() auto-discovers all subdirectories
    // with openclaw.plugin.json manifests.
    {
      const extDir = options.extensionsDir ?? resolveExtensionsDir();

      if (existsSync(extDir)) {
        const existingLoad =
          typeof merged.load === "object" && merged.load !== null
            ? (merged.load as Record<string, unknown>)
            : {};
        const existingPaths = Array.isArray(existingLoad.paths) ? existingLoad.paths : [];

        // Remove stale per-extension paths from previous config versions,
        // old extensionsDir paths from different install locations (e.g.
        // /Volumes/RivonClaw/... vs /Applications/RivonClaw.app/...),
        // and avoid duplicating the extensions dir itself.
        // Use sep-agnostic checks so this works on both macOS (/) and Windows (\).
        const merchantExtensionPaths =
          options.merchantExtensionPaths?.filter(
            (p) => typeof p === "string" && p.trim().length > 0 && existsSync(p),
          ) ?? null;
        const normalizedMerchantExtensionPaths = new Set(
          (merchantExtensionPaths ?? []).map((p) => resolve(p).replace(/\\/g, "/")),
        );

        const isManagedMerchantExtensionPath = (normalized: string): boolean => {
          return [...MANAGED_MERCHANT_EXTENSION_IDS].some(
            (id) =>
              normalized.endsWith(`/extensions-merchant/${id}`) ||
              normalized.includes(`/extensions-merchant/${id}/`),
          );
        };

        const isStaleExtPath = (p: string): boolean => {
          const normalized = p.replace(/\\/g, "/");
          const resolvedNormalized = resolve(p).replace(/\\/g, "/");
          return (
            normalized.includes("search-browser-fallback") ||
            normalized.includes("rivonclaw-search-browser-fallback") ||
            normalized.includes("rivonclaw-file-permissions") ||
            normalized.includes("file-permissions-plugin") ||
            normalized.includes("extensions/wecom") ||
            normalized.includes("extensions/dingtalk") ||
            normalized.includes("/runtime-extensions/rivonclaw-cloud-tools") ||
            isStalePluginLoadPath(p, extDir, merchantExtensionPaths ?? []) ||
            normalizedMerchantExtensionPaths.has(resolvedNormalized) ||
            isManagedMerchantExtensionPath(normalized) ||
            normalized.endsWith("/extensions") ||
            normalized.endsWith("/extensions-merchant") ||
            p === extDir
          );
        };
        const filteredPaths = existingPaths.filter(
          (p: unknown) => typeof p !== "string" || !isStaleExtPath(p),
        );
        // Also add the private merchant extensions directory if present.
        // It lives alongside extensions/ as a separate clone and is discovered
        // via plugins.load.paths rather than being nested inside extensions/.
        const merchantDir = resolve(extDir, "..", "extensions-merchant");
        const extraDirs = merchantExtensionPaths ?? (existsSync(merchantDir) ? [merchantDir] : []);

        merged.load = {
          ...existingLoad,
          paths: Array.from(new Set([...filteredPaths, extDir, ...extraDirs])),
        };
      } else {
        log.warn(`Extensions directory not found at ${extDir}, skipping`);
      }
    }

    // Clean up stale plugin entries that are now auto-discovered via extensionsDir.
    // Having them in both entries and load.paths causes "duplicate plugin id" warnings.
    {
      const existingEntries =
        typeof merged.entries === "object" && merged.entries !== null
          ? (merged.entries as Record<string, unknown>)
          : {};
      delete existingEntries["rivonclaw-search-browser-fallback"];
      for (const id of REMOVED_PLUGIN_IDS) delete existingEntries[id];
      // Rename stale easyclaw-* entries to rivonclaw-*
      for (const [oldId, newId] of Object.entries(RENAMED_PLUGIN_IDS)) {
        if (oldId in existingEntries) {
          existingEntries[newId] = existingEntries[oldId];
          delete existingEntries[oldId];
        }
      }
      if (Object.keys(existingEntries).length > 0) {
        merged.entries = existingEntries;
      }

      // Clean up the allowlist: remove permanently-removed IDs and
      // replace renamed easyclaw-* IDs with their rivonclaw-* equivalents.
      if (Array.isArray(merged.allow)) {
        const before = merged.allow as string[];
        const after = before
          .filter((id) => !REMOVED_PLUGIN_IDS.has(id))
          .map((id) => RENAMED_PLUGIN_IDS[id] ?? id);
        const removed = before.filter((id) => REMOVED_PLUGIN_IDS.has(id));
        const renamed = before.filter((id) => id in RENAMED_PLUGIN_IDS);
        if (removed.length > 0) {
          log.warn(`Removed stale plugin IDs from plugins.allow: ${removed.join(", ")}`);
        }
        if (renamed.length > 0) {
          log.info(
            `Renamed plugin IDs in plugins.allow: ${renamed.map((id) => `${id} → ${RENAMED_PLUGIN_IDS[id]}`).join(", ")}`,
          );
        }
        merged.allow = [...new Set(after)];
      }

      // Seed plugins.deny with bundled provider plugins RivonClaw never uses.
      //
      // Vendor v2026.4.11 ships ~110 bundled plugins. On Windows, deeply
      // activating all of them adds ~25s to gateway READY compared to just
      // discovering their manifests. Denying the long-tail providers skips
      // the activation step for those, bringing Windows startup from ~67s
      // down to ~44s. See TS-008 for full analysis.
      //
      // The list below covers LLM providers RivonClaw does NOT route through
      // (RivonClaw uses openai-completions / anthropic-messages via
      // models.providers.X, not through vendor provider plugins). Denying
      // them is safe because RivonClaw never activates them anyway —
      // denying just short-circuits vendor's activation machinery.
      //
      // Do NOT expand this list further without measuring:
      //   - 25 deny entries → 44s READY  (current)
      //   - 88 deny entries → 43-45s READY  (no additional benefit)
      // The bottleneck beyond this is manifest scanning (fixed cost).
      //
      // Upstream tracking:
      //   https://github.com/openclaw/openclaw/issues/50370
      //   https://github.com/openclaw/openclaw/issues/62051
      //
      // TODO: Remove this seed once vendor makes plugins.allow filter
      //   discovery, or when bundled plugin scanning goes parallel/lazy.
      const SEED_DENY_PLUGINS = [
        "huggingface",
        "litellm",
        "minimax",
        "nvidia",
        "sglang",
        "together",
        "vllm",
        "xai",
      ];
      const existingDeny = Array.isArray(merged.deny) ? (merged.deny as string[]) : [];
      const denySet = new Set(
        existingDeny.filter(
          (id) => !REMOVED_PLUGIN_IDS.has(id) && !STALE_OPTIONAL_PLUGIN_DENY_IDS.has(id),
        ),
      );
      const removedFromDeny = existingDeny.filter(
        (id) => REMOVED_PLUGIN_IDS.has(id) || STALE_OPTIONAL_PLUGIN_DENY_IDS.has(id),
      );
      if (removedFromDeny.length > 0) {
        log.warn(`Removed stale plugin IDs from plugins.deny: ${removedFromDeny.join(", ")}`);
      }
      for (const id of SEED_DENY_PLUGINS) denySet.add(id);
      merged.deny = [...denySet];
    }

    config.plugins = merged;
  }

  // Skills extra dirs
  if (options.extraSkillDirs !== undefined) {
    const existingSkills =
      typeof config.skills === "object" && config.skills !== null
        ? (config.skills as Record<string, unknown>)
        : {};
    const existingLoad =
      typeof existingSkills.load === "object" && existingSkills.load !== null
        ? (existingSkills.load as Record<string, unknown>)
        : {};
    config.skills = {
      ...existingSkills,
      load: {
        ...existingLoad,
        extraDirs: options.extraSkillDirs,
      },
    };
  }

  // STT configuration via OpenClaw's tools.media.audio
  if (options.stt !== undefined) {
    // Generate OpenClaw tools.media.audio configuration
    const audioConfig = generateAudioConfig(options.stt.enabled, options.stt.provider, {
      nodeBin: options.stt.nodeBin,
      sttCliPath: options.stt.sttCliPath,
    });
    mergeAudioConfig(config, audioConfig);
    // Note: STT API keys are passed via environment variables (GROQ_API_KEY, etc.)
    // OpenClaw's audio providers automatically read from env vars.
  }

  // Web search runtime selection plus provider-owned plugin config.  Newer
  // OpenClaw moved API keys and provider-specific fields out of tools.web.search
  // and into plugins.entries.<plugin>.config.webSearch.
  if (options.webSearch !== undefined) {
    const existingTools =
      typeof config.tools === "object" && config.tools !== null
        ? (config.tools as Record<string, unknown>)
        : {};
    const existingWeb =
      typeof existingTools.web === "object" && existingTools.web !== null
        ? (existingTools.web as Record<string, unknown>)
        : {};

    const searchConfig: Record<string, unknown> =
      typeof existingWeb.search === "object" && existingWeb.search !== null
        ? { ...(existingWeb.search as Record<string, unknown>) }
        : {};
    if (Object.prototype.hasOwnProperty.call(searchConfig, "apiKey")) {
      mergePluginWebSearchConfig(config, "brave", { apiKey: searchConfig.apiKey }, false);
    }
    delete searchConfig.apiKey;
    for (const [provider, pluginId] of Object.entries(WEB_SEARCH_PROVIDER_PLUGIN_IDS)) {
      const providerConfig = searchConfig[provider];
      if (providerConfig && typeof providerConfig === "object" && !Array.isArray(providerConfig)) {
        mergePluginWebSearchConfig(
          config,
          pluginId,
          providerConfig as Record<string, unknown>,
          false,
        );
      }
      delete searchConfig[provider];
    }

    if (options.webSearch.enabled) {
      const pluginId = WEB_SEARCH_PROVIDER_PLUGIN_IDS[options.webSearch.provider];
      const nextSearchConfig: Record<string, unknown> = {
        ...searchConfig,
        enabled: true,
        provider: options.webSearch.provider,
      };
      existingWeb.search = nextSearchConfig;

      const plugins = ensureRecord(config, "plugins");
      if (options.webSearch.apiKeyEnvVar) {
        mergePluginWebSearchConfig(
          config,
          pluginId,
          { apiKey: "${" + options.webSearch.apiKeyEnvVar + "}" },
          true,
        );
      } else {
        mergePluginWebSearchConfig(config, pluginId, {}, false);
        clearPluginWebSearchApiKey(config, pluginId);
      }

      const allow = Array.isArray(plugins.allow) ? (plugins.allow as string[]) : [];
      plugins.allow = [...new Set([...allow, pluginId])];
      if (Array.isArray(plugins.deny)) {
        plugins.deny = (plugins.deny as string[]).filter((id) => id !== pluginId);
      }
    } else {
      existingWeb.search = { enabled: false };
      clearPluginWebSearchApiKey(
        config,
        WEB_SEARCH_PROVIDER_PLUGIN_IDS[options.webSearch.provider],
      );
    }

    config.tools = { ...existingTools, web: existingWeb };
  }

  // Embedding / memory search configuration via OpenClaw's top-level memory.search.
  if (options.embedding !== undefined) {
    const existingAgents =
      typeof config.agents === "object" && config.agents !== null
        ? (config.agents as Record<string, unknown>)
        : {};
    const existingDefaults =
      typeof existingAgents.defaults === "object" && existingAgents.defaults !== null
        ? (existingAgents.defaults as Record<string, unknown>)
        : {};
    const existingMemory =
      typeof config.memory === "object" && config.memory !== null
        ? (config.memory as Record<string, unknown>)
        : {};
    const existingSearch =
      typeof existingMemory.search === "object" && existingMemory.search !== null
        ? (existingMemory.search as Record<string, unknown>)
        : {};
    delete existingDefaults.memorySearch;

    if (options.embedding.enabled) {
      const pluginId = EMBEDDING_PROVIDER_PLUGIN_IDS[options.embedding.provider];
      const plugins = ensureRecord(config, "plugins");
      const allow = Array.isArray(plugins.allow) ? (plugins.allow as string[]) : [];
      plugins.allow = [...new Set([...allow, pluginId])];
      if (Array.isArray(plugins.deny)) {
        plugins.deny = (plugins.deny as string[]).filter((id) => id !== pluginId);
      }

      const memoryConfig: Record<string, unknown> = {
        ...existingSearch,
        enabled: true,
        provider: options.embedding.provider,
      };
      if (options.embedding.apiKeyEnvVar) {
        const existingRemote =
          typeof memoryConfig.remote === "object" && memoryConfig.remote !== null
            ? (memoryConfig.remote as Record<string, unknown>)
            : {};
        memoryConfig.remote = {
          ...existingRemote,
          apiKey: "${" + options.embedding.apiKeyEnvVar + "}",
        };
      } else if (
        typeof memoryConfig.remote === "object" &&
        memoryConfig.remote !== null &&
        !Array.isArray(memoryConfig.remote)
      ) {
        const remote = { ...(memoryConfig.remote as Record<string, unknown>) };
        delete remote.apiKey;
        if (Object.keys(remote).length > 0) memoryConfig.remote = remote;
        else delete memoryConfig.remote;
      }
      config.memory = { ...existingMemory, search: memoryConfig };
    } else {
      config.memory = { ...existingMemory, search: { ...existingSearch, enabled: false } };
    }

    config.agents = { ...existingAgents, defaults: existingDefaults };
  }

  // Extra providers → models.providers (for providers not built into OpenClaw)
  if (options.extraProviders !== undefined) {
    const hasExistingModels = typeof config.models === "object" && config.models !== null;
    const hasExtraProviders = Object.keys(options.extraProviders).length > 0;
    if (!hasExistingModels && !hasExtraProviders) {
      // Nothing to add or clean.
    } else {
      const existingModels = hasExistingModels ? (config.models as Record<string, unknown>) : {};
      const existingProviders =
        typeof existingModels.providers === "object" && existingModels.providers !== null
          ? { ...(existingModels.providers as Record<string, unknown>) }
          : {};
      // Remove stale managed providers that are no longer in extraProviders
      // (e.g. user deleted their API key). Without this, stale providers with
      // models but no apiKey persist in the authoritative config. Agent-local
      // models.json remains OpenClaw-owned and is reconciled atomically.
      if (options.managedProviderKeys) {
        for (const key of options.managedProviderKeys) {
          if (!(key in options.extraProviders)) {
            delete existingProviders[key];
          }
        }
      }
      const mergedExtraProviders = { ...options.extraProviders };
      for (const key of options.overlayProviderKeys ?? []) {
        const existing = existingProviders[key];
        const incoming = options.extraProviders[key];
        if (
          typeof existing !== "object" ||
          existing === null ||
          typeof incoming !== "object" ||
          incoming === null
        ) {
          continue;
        }
        const existingDefinition = existing as Record<string, unknown>;
        const existingModels = Array.isArray(existingDefinition.models)
          ? existingDefinition.models
          : [];
        const byId = new Map<string, unknown>();
        for (const model of existingModels) {
          if (
            typeof model === "object" &&
            model !== null &&
            typeof (model as { id?: unknown }).id === "string"
          ) {
            byId.set((model as { id: string }).id, model);
          }
        }
        for (const model of incoming.models) {
          byId.set(model.id, model);
        }
        mergedExtraProviders[key] = {
          ...existingDefinition,
          ...incoming,
          models: [...byId.values()] as typeof incoming.models,
        };
      }
      config.models = {
        ...existingModels,
        mode: existingModels.mode ?? "merge",
        providers: {
          ...existingProviders,
          ...mergedExtraProviders,
        },
      };
    }
  }

  // Local provider overrides → models.providers (e.g. Ollama with dynamic models)
  if (
    options.localProviderOverrides !== undefined &&
    Object.keys(options.localProviderOverrides).length > 0
  ) {
    const existingModels =
      typeof config.models === "object" && config.models !== null
        ? (config.models as Record<string, unknown>)
        : {};
    const existingProviders =
      typeof existingModels.providers === "object" && existingModels.providers !== null
        ? (existingModels.providers as Record<string, unknown>)
        : {};

    const localEntries: Record<string, unknown> = {};
    for (const [provider, override] of Object.entries(options.localProviderOverrides)) {
      localEntries[provider] = {
        baseUrl: override.baseUrl,
        api: "openai-completions",
        models: override.models.map((m) => ({
          id: m.id,
          name: m.name,
          reasoning: false,
          input: (m.inputModalities ?? ["text"]) as Array<"text" | "image">,
          cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
          contextWindow: 128000,
          maxTokens: 8192,
        })),
      };
    }

    config.models = {
      ...existingModels,
      mode: existingModels.mode ?? "merge",
      providers: {
        ...existingProviders,
        ...localEntries,
      },
    };
  }

  // Browser mode configuration.
  // Backward compat: treat forceStandaloneBrowser as browserMode: "standalone".
  const browserMode =
    options.browserMode ?? (options.forceStandaloneBrowser ? "standalone" : undefined);
  if (browserMode !== undefined) {
    const existingBrowser =
      typeof config.browser === "object" && config.browser !== null
        ? (config.browser as Record<string, unknown>)
        : {};
    const existingProfiles =
      typeof existingBrowser.profiles === "object" && existingBrowser.profiles !== null
        ? (existingBrowser.profiles as Record<string, unknown>)
        : {};

    if (browserMode === "cdp") {
      // CDP mode: connect to user's existing Chrome via remote debugging port.
      // Profile MUST be named "openclaw" — the LLM tool description hardcodes
      // `profile="openclaw"` for the isolated browser, so naming it anything
      // else causes the auto-injected fallback profile to be used instead.
      const cdpPort = options.browserCdpPort ?? DEFAULTS.gatewayConfig.defaultBrowserCdpPort;
      const { attachOnly: _, ...cleanBrowser } = existingBrowser as Record<string, unknown> & {
        attachOnly?: unknown;
      };
      // Clean up stale "user-chrome" profile from old configs
      const { "user-chrome": __, ...cleanProfiles } = existingProfiles as Record<string, unknown>;
      config.browser = {
        ...cleanBrowser,
        defaultProfile: "openclaw",
        attachOnly: true,
        // EasyClaw is a desktop app where the user controls the browser.
        // The SSRF private-network guard is designed for server-hosted
        // deployments; on desktop it conflicts with user-configured proxies
        // (HTTP_PROXY / HTTPS_PROXY injected by proxy-manager) and blocks
        // all browser navigation.  Always allow private-network access.
        ssrfPolicy: { dangerouslyAllowPrivateNetwork: true },
        profiles: {
          ...cleanProfiles,
          openclaw: { cdpUrl: `http://127.0.0.1:${cdpPort}` },
        },
      };
    } else {
      // Standalone mode (default): launch isolated Chrome with "clawd" driver.
      // Clean up stale CDP-mode keys and profiles.
      // Remove "user-chrome" (old CDP profile name) and "openclaw" (current CDP profile name)
      // so ensureDefaultProfile() auto-creates a fresh "openclaw" with correct cdpPort.
      const { attachOnly: _, ...cleanBrowser } = existingBrowser as Record<string, unknown> & {
        attachOnly?: unknown;
      };
      const {
        "user-chrome": _uc,
        openclaw: _oc,
        ...cleanProfiles
      } = existingProfiles as Record<string, unknown>;
      config.browser = {
        ...cleanBrowser,
        defaultProfile: "openclaw",
        // See comment above — always allow private-network access on desktop.
        ssrfPolicy: { dangerouslyAllowPrivateNetwork: true },
        profiles: {
          ...cleanProfiles,
          chrome: {
            driver: "clawd",
            cdpPort: (options.gatewayPort ?? DEFAULT_GATEWAY_PORT) + CDP_PORT_OFFSET,
          },
        },
      };
    }
  }

  // Session policy — reset + maintenance.
  // Reset: RivonClaw is a desktop app; users expect chat history to persist
  // across days.  Override OpenClaw's default "daily" reset with a long idle
  // timeout so sessions only reset after extended inactivity.
  // Maintenance: keep business conversation sessions durable while still
  // removing truly stale records. OpenClaw does not expose a disabled
  // maxEntries value, so EasyClaw writes a high cap and omits byte limits.
  {
    const existingSession =
      typeof config.session === "object" && config.session !== null
        ? (config.session as Record<string, unknown>)
        : {};
    const maintenance: Record<string, unknown> = {
      mode: DEFAULTS.gatewayConfig.sessionMaintenanceMode,
      pruneAfter: DEFAULTS.gatewayConfig.sessionMaintenancePruneAfter,
      maxEntries: DEFAULTS.gatewayConfig.sessionMaintenanceMaxEntries,
    };
    if (DEFAULTS.gatewayConfig.sessionMaintenanceRotateBytes) {
      maintenance.rotateBytes = DEFAULTS.gatewayConfig.sessionMaintenanceRotateBytes;
    }
    if (DEFAULTS.gatewayConfig.sessionMaintenanceMaxDiskBytes) {
      maintenance.maxDiskBytes = DEFAULTS.gatewayConfig.sessionMaintenanceMaxDiskBytes;
    }
    config.session = {
      ...existingSession,
      dmScope: FIXED_DM_SCOPE,
      reset: {
        mode: DEFAULTS.gatewayConfig.sessionResetMode,
        idleMinutes: DEFAULTS.gatewayConfig.sessionResetIdleMinutes,
      },
      maintenance,
    };
  }

  // OpenClaw now owns tool-failure reply policy and rejects this retired key.
  if (config.messages && typeof config.messages === "object" && !Array.isArray(config.messages)) {
    delete (config.messages as Record<string, unknown>).suppressToolErrors;
  }

  // Sanitize Windows-style paths in Docker bind mounts.
  // OpenClaw's Zod schema uses naive indexOf(":") which splits on the
  // drive-letter colon (e.g. "E:\OpenClaw" → source "E").
  // Convert to POSIX format before validation.
  {
    const agents = config.agents as Record<string, unknown> | undefined;
    const defaults = agents?.defaults as Record<string, unknown> | undefined;
    const sandbox = defaults?.sandbox as Record<string, unknown> | undefined;
    const docker = sandbox?.docker as Record<string, unknown> | undefined;
    if (docker?.binds) {
      const sanitized = sanitizeWindowsBinds(docker.binds);
      if (sanitized) {
        docker.binds = sanitized;
      }
    }
  }

  // Some accountless channels need to be recognised by the vendor's plugin
  // loader before regular channel account config exists:
  // - openclaw-weixin requires its plugin loaded for QR login bootstrap —
  //   accounts are only created *after* QR login succeeds, so the plugin must
  //   be available before any account config exists.
  // A build that serves no channel (`omitChannels`) writes none of this.
  if (options.omitChannels) {
    removeAllChannels(config);
  } else {
    const existingChannels =
      typeof config.channels === "object" && config.channels !== null
        ? (config.channels as Record<string, unknown>)
        : {};

    const existingWeixin =
      typeof existingChannels["openclaw-weixin"] === "object" &&
      existingChannels["openclaw-weixin"] !== null
        ? (existingChannels["openclaw-weixin"] as Record<string, unknown>)
        : {};
    existingChannels["openclaw-weixin"] = { ...existingWeixin, managed: true };

    config.channels = existingChannels;
  }

  // Write channel accounts from SQLite back into config.channels so the config
  // file can be fully reconstructed from the database (SQLite = source of truth).
  // For channels present in the SQLite snapshot, replace the whole accounts map:
  // a merge would keep deleted accounts in openclaw.json and let the gateway
  // start stale channel instances after the UI/database already removed them.
  if (!options.omitChannels && options.channelAccounts && options.channelAccounts.length > 0) {
    const channels =
      typeof config.channels === "object" && config.channels !== null
        ? (config.channels as Record<string, unknown>)
        : {};
    const accountsByChannel = new Map<string, Record<string, Record<string, unknown>>>();

    for (const acct of options.channelAccounts) {
      let accounts = accountsByChannel.get(acct.channelId);
      if (!accounts) {
        accounts = {};
        accountsByChannel.set(acct.channelId, accounts);
      }
      accounts[acct.accountId] = acct.config;
    }

    for (const [channelId, accounts] of accountsByChannel) {
      const existingChannel =
        typeof channels[channelId] === "object" &&
        channels[channelId] !== null &&
        !Array.isArray(channels[channelId])
          ? (channels[channelId] as Record<string, unknown>)
          : {};
      const nextChannel = { ...existingChannel, accounts };
      applyTelegramDefaultAccount(channelId, nextChannel, accounts);
      channels[channelId] = nextChannel;
    }
    config.channels = channels;
  }

  // Migrate old single-account channel configs (top-level botToken, etc.)
  // into the multi-account format (channels.<id>.accounts.default) so
  // OpenClaw's doctor doesn't warn about legacy layout.
  const migratedChannels = migrateSingleAccountChannels(config);
  if (migratedChannels.length > 0) {
    log.info(`Migrated single-account channel configs: ${migratedChannels.join(", ")}`);
  }

  // Normalize Telegram streaming mode to the OpenClaw v2026.5.2 shape. The old
  // scalar form is now rejected by the gateway schema.
  {
    const telegramChannel = (config.channels as Record<string, unknown> | undefined)?.telegram;
    if (telegramChannel && typeof telegramChannel === "object") {
      const accounts = (telegramChannel as Record<string, unknown>).accounts;
      if (accounts && typeof accounts === "object") {
        for (const acct of Object.values(accounts as Record<string, unknown>)) {
          if (acct && typeof acct === "object") {
            (acct as Record<string, unknown>).streaming = { mode: "block" };
          }
        }
      }
    }
  }

  // Strip keys unrecognised by the OpenClaw schema (at any nesting level)
  // so that stale entries injected by third-party plugins, manual edits, or
  // old migrations don't cause "Config invalid – Unrecognized key" on
  // gateway startup.
  canonicalizeAgentRoster(config);
  ensureChannelOwnerBindings(config);
  const removedKeys = stripUnknownKeys(config);
  if (removedKeys.length > 0) {
    log.warn(`Stripped unknown config keys: ${removedKeys.join(", ")}`);
  }

  // Keep old user configs bootable by dropping malformed hook policy values.
  // Boolean `allowConversationAccess` is still required by OpenClaw for
  // non-bundled conversation typed hooks.
  removeRuntimeIncompatiblePluginHookKeys(config);

  // Fix semantic validation errors (e.g. dmPolicy="allowlist" without allowFrom)
  // by deleting the offending paths, escalating upward when the leaf key
  // doesn't exist (required-but-missing).  Protects RivonClaw-managed keys.
  const fixedPaths = fixSemanticErrors(config);
  if (fixedPaths.length > 0) {
    log.warn(`Fixed config validation errors by removing: ${fixedPaths.join(", ")}`);
  }

  assertValidOpenClawConfig(config);
  writeOpenClawConfigAtomically(configPath, config);
  log.info(`Gateway config written to ${configPath}`);

  return configPath;
}

/**
 * Ensure a minimal gateway config exists on disk.
 *
 * Existing configs are left intact unless their gateway auth token is missing.
 * Otherwise, writes a default config with empty plugins and skill dirs.
 *
 * Returns the absolute path of the config file.
 */
export function ensureGatewayConfig(options?: {
  configPath?: string;
  gatewayPort?: number;
}): string {
  const configPath = options?.configPath ?? resolveOpenClawConfigPath();

  if (!existsSync(configPath)) {
    const gatewayPort = options?.gatewayPort ?? DEFAULT_GATEWAY_PORT;
    return writeGatewayConfig({
      configPath,
      gatewayPort: gatewayPort > 0 ? gatewayPort : undefined,
      gatewayToken: generateGatewayToken(),
      enableChatCompletions: true,
      commandsRestart: true,
      plugins: {
        entries: {},
      },
      extraSkillDirs: [],
    });
  }

  const existing = readExistingConfig(configPath);
  const gateway =
    typeof existing.gateway === "object" && existing.gateway !== null
      ? (existing.gateway as Record<string, unknown>)
      : undefined;
  const auth =
    typeof gateway?.auth === "object" && gateway.auth !== null
      ? (gateway.auth as Record<string, unknown>)
      : undefined;
  const token = typeof auth?.token === "string" ? auth.token.trim() : "";
  if (!token) {
    log.warn("Gateway auth token missing from existing config; generating a persistent token");
    return writeGatewayConfig({
      configPath,
      gatewayToken: generateGatewayToken(),
    });
  }

  return configPath;
}
