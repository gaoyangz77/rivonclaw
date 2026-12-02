import { types, flow, getRoot, type Instance } from "mobx-state-tree";
import { createHash, randomUUID } from "node:crypto";
import { basename, join } from "node:path";
import { promises as fs } from "node:fs";
import { existsSync, readFileSync } from "node:fs";
import type { Storage } from "@rivonclaw/storage";
import type { ChannelAccount } from "@rivonclaw/storage";
import {
  addVendorChannelAllowFromEntry,
  clearVendorChannelAllowFrom,
  readExistingConfig,
  readVendorChannelAllowFrom,
  removeVendorChannelAllowFromEntry,
} from "@rivonclaw/gateway";
import type { GatewayRpcClient } from "@rivonclaw/gateway";
import type { ChannelsStatusSnapshot } from "@rivonclaw/core";
import { normalizeWeixinAccountId } from "@rivonclaw/core";
import { resolveCredentialsDir } from "@rivonclaw/core/node";
import { createLogger } from "@rivonclaw/logger";
import { syncOwnerAllowFrom } from "../auth/owner-sync.js";
import { writeDesktopOpenClawConfig } from "../gateway/openclaw-config-mutation.js";
import {
  addAllowFromEntry,
  addAllowFromEntrySync,
  mergeAccountAllowFromList,
  readAllAllowFromLists,
  readAllowFromList,
  resolveAllowFromPathForChannel,
  writeAllowFromList,
  type AllowFromStore,
} from "./channel-allowlist-store.js";
import {
  WEIXIN_CHANNEL_ID,
  hasWeixinAccountFile,
  readIndexedWeixinAccountIds,
  readWeixinContextTokensSync,
  readWeixinContextTokenRecipientIds,
  readWeixinAccountUserId,
  readWeixinAccountUserIdSync,
  selectStaleWeixinAccountIdsForLogin,
  selectWeixinReplacementAccountName,
} from "./weixin-account-dedupe.js";
import {
  RIVONCLAW_TELEGRAM_DEBUG_ACCOUNT_ID,
  RIVONCLAW_TELEGRAM_DEBUG_OPERATOR_USER_IDS_SETTING_KEY,
  TELEGRAM_CHANNEL_ID,
  serializeTelegramDebugOperatorUserIds,
} from "./telegram-debug-support.js";
import { getVendorDir } from "../gateway/vendor-dir-ref.js";
import {
  ensureFeishuCsCallbackConfigured,
  getFeishuCsCallbackWarning,
} from "./feishu-cs-callback-config.js";
import { isFeishuCallbackPermissionRequiredError } from "./feishu-open-api.js";

const log = createLogger("channel-manager");
const RIVONCLAW_WEIXIN_LOGIN_START = "rivonclaw.weixin.login.start";
const RIVONCLAW_WEIXIN_LOGIN_WAIT = "rivonclaw.weixin.login.wait";
const FEISHU_CHANNEL_ID = "feishu";
const FEISHU_OFFICIAL_PLUGIN_ID = "feishu";
const FEISHU_OFFICIAL_PLUGIN_PACKAGE_ID = "openclaw-lark";
const FEISHU_OFFICIAL_ACCOUNT_ID = "default";
const FEISHU_MEDIA_MAX_MB = 30;
// Feishu media uploads already use a 120-second transport timeout in the
// channel plugin. Keep the follow-up message dispatch on the same budget so a
// temporarily busy Gateway cannot upload a file successfully and then abort
// the much smaller /messages request at the SDK's 30-second default.
const FEISHU_HTTP_TIMEOUT_MS = 120_000;
const FEISHU_ACCOUNT_ID_MAX_LENGTH = 64;
const FEISHU_OFFICIAL_PLUGIN_ROOTS = [
  "dist-runtime/extensions/feishu",
  "dist/extensions/feishu",
  "extensions/feishu",
  "extensions/openclaw-lark",
  "dist-runtime/extensions/openclaw-lark",
  "dist/extensions/openclaw-lark",
];
const FEISHU_AUTH_BASE_URL = "https://accounts.feishu.cn";
const LARK_AUTH_BASE_URL = "https://accounts.larksuite.com";
const WEIXIN_CONTEXT_TOKEN_RETRY_DELAYS_MS = [100, 300, 700, 1_500, 3_000];
const RIVONCLAW_TELEGRAM_DEBUG_ACCOUNT_NAME = "RivonClaw Support";
const RIVONCLAW_TELEGRAM_DEBUG_MEDIA_PROMPT = [
  "RivonClaw Debugging media delivery rules:",
  'When sending a local image, screenshot, or file back to the Telegram operator, call the message tool with action "send" and set media or mediaUrl to the exact local file path. Put any caption in message or caption.',
  "Do not send only the file path as plain text. Do not use upload-file for Telegram. Do not set timeoutMs.",
  'If you emit a MEDIA directive in a final reply, quote local paths that contain spaces, for example MEDIA:"C:\\\\path with spaces\\\\image.png".',
].join("\n");
export { RIVONCLAW_TELEGRAM_DEBUG_ACCOUNT_ID };

type FeishuSetupSession = {
  sessionKey: string;
  deviceCode: string;
  verificationUrl: string;
  expiresAt: number;
  intervalMs: number;
  baseUrl: string;
  domain: "feishu" | "lark";
  domainSwitched: boolean;
};

type FeishuPollResponse = {
  client_id?: string;
  client_secret?: string;
  error?: string;
  error_description?: string;
  user_info?: {
    open_id?: string;
    tenant_brand?: string;
  };
};

// ---------------------------------------------------------------------------
// Environment interface -- late-initialized infrastructure dependencies.
// ---------------------------------------------------------------------------

export interface ChannelManagerEnv {
  storage: Storage;
  configPath: string;
  stateDir: string;
  /**
   * Whether this build runs channels. When false (the ADR-134 closeout build) the
   * accounts stay readable and removable in SQLite, but the manager never writes a
   * channel into the gateway config and never contacts Feishu: the gateway serves none.
   */
  runsChannels: boolean;
}

// ---------------------------------------------------------------------------
// Pairing / AllowFrom file I/O helpers (module-level, used by actions)
// ---------------------------------------------------------------------------

export interface PairingRequest {
  id: string;
  code: string;
  createdAt: string;
  lastSeenAt: string;
  meta?: Record<string, string>;
}

interface PairingStore {
  version: number;
  requests: PairingRequest[];
}

export interface ChannelAccountSnapshotForMst {
  channelId: string;
  accountId: string;
  name: string | null;
  config: Record<string, unknown>;
  status: {
    hasContextToken: boolean | null;
    warning?: string | null;
    warningActionUrl?: string | null;
  };
  recipients: ChannelRecipientsSnapshot;
}

export interface ChannelRecipientsSnapshot {
  allowlist: string[];
  labels: Record<string, string>;
  owners: Record<string, boolean>;
  pairingRequests: PairingRequest[];
}

function deriveRawWeixinAccountId(accountId: string): string | undefined {
  if (accountId.endsWith("-im-bot")) {
    return `${accountId.slice(0, -"-im-bot".length)}@im.bot`;
  }
  if (accountId.endsWith("-im-wechat")) {
    return `${accountId.slice(0, -"-im-wechat".length)}@im.wechat`;
  }
  return undefined;
}

function resolveEquivalentWeixinAccountIds(accountId: string): string[] {
  const canonical = normalizeWeixinAccountId(accountId);
  const ids = new Set<string>([canonical, accountId]);
  const raw = deriveRawWeixinAccountId(canonical);
  if (raw) ids.add(raw);
  return [...ids];
}

function resolvePairingPath(channelId: string): string {
  return join(resolveCredentialsDir(), `${channelId}-pairing.json`);
}

function ensureRecord(parent: Record<string, unknown>, key: string): Record<string, unknown> {
  const value = parent[key];
  if (value !== null && typeof value === "object" && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  const next: Record<string, unknown> = {};
  parent[key] = next;
  return next;
}

function ensureChannelPluginConfig(
  config: Record<string, unknown>,
  channelId: string,
  enabled: boolean,
): void {
  const plugins = ensureRecord(config, "plugins");
  const entries = ensureRecord(plugins, "entries");
  const existing =
    entries[channelId] !== null &&
    typeof entries[channelId] === "object" &&
    !Array.isArray(entries[channelId])
      ? (entries[channelId] as Record<string, unknown>)
      : {};
  entries[channelId] = { ...existing, enabled };
}

function ensureLegacyFeishuPluginConfig(config: Record<string, unknown>): void {
  ensureChannelPluginConfig(config, FEISHU_CHANNEL_ID, true);
  const plugins = ensureRecord(config, "plugins");
  const entries = ensureRecord(plugins, "entries");
  const existingOfficial =
    entries[FEISHU_OFFICIAL_PLUGIN_ID] !== null &&
    typeof entries[FEISHU_OFFICIAL_PLUGIN_ID] === "object" &&
    !Array.isArray(entries[FEISHU_OFFICIAL_PLUGIN_ID])
      ? (entries[FEISHU_OFFICIAL_PLUGIN_ID] as Record<string, unknown>)
      : {};
  entries[FEISHU_OFFICIAL_PLUGIN_ID] = { ...existingOfficial, enabled: true };
  delete entries[FEISHU_OFFICIAL_PLUGIN_PACKAGE_ID];
  const allow = ensureArrayRecord(plugins, "allow");
  removeString(allow, FEISHU_OFFICIAL_PLUGIN_PACKAGE_ID);
  addUniqueString(allow, FEISHU_OFFICIAL_PLUGIN_ID);
}

function ensureWildcardBinding(config: Record<string, unknown>, channelId: string): void {
  const bindings = (Array.isArray(config.bindings) ? config.bindings : []) as Array<
    Record<string, unknown>
  >;
  const channelLower = channelId.toLowerCase();
  const hasCovering = bindings.some((binding) => {
    const match = binding.match;
    if (match === null || typeof match !== "object" || Array.isArray(match)) return false;
    const record = match as Record<string, unknown>;
    return (
      String(record.channel ?? "")
        .trim()
        .toLowerCase() === channelLower && String(record.accountId ?? "").trim() === "*"
    );
  });
  if (!hasCovering) {
    bindings.push({
      agentId: "main",
      match: { channel: channelId, accountId: "*" },
    });
    config.bindings = bindings;
  }
}

async function readPairingRequests(channelId: string): Promise<PairingRequest[]> {
  try {
    const filePath = resolvePairingPath(channelId);
    const content = await fs.readFile(filePath, "utf-8");
    if (!content.trim()) return [];
    const data: PairingStore = JSON.parse(content);
    return Array.isArray(data.requests) ? data.requests : [];
  } catch (err: any) {
    if (err.code === "ENOENT") return [];
    if (err instanceof SyntaxError) return [];
    throw err;
  }
}

function requestMatchesAccountId(request: PairingRequest, accountId?: string): boolean {
  if (!accountId) return true;
  return (
    (request.meta?.accountId ?? "default").trim().toLowerCase() === accountId.trim().toLowerCase()
  );
}

function readPairingRequestsSync(channelId: string, accountId?: string): PairingRequest[] {
  try {
    const filePath = resolvePairingPath(channelId);
    const content = readFileSync(filePath, "utf-8");
    if (!content.trim()) return [];
    const data: PairingStore = JSON.parse(content);
    const requests = Array.isArray(data.requests) ? data.requests : [];
    return requests.filter((request) => requestMatchesAccountId(request, accountId));
  } catch (err: any) {
    if (err.code === "ENOENT") return [];
    if (err instanceof SyntaxError) return [];
    throw err;
  }
}

async function writePairingRequests(channelId: string, requests: PairingRequest[]): Promise<void> {
  const filePath = resolvePairingPath(channelId);
  const data: PairingStore = { version: 1, requests };
  await fs.writeFile(filePath, JSON.stringify(data, null, 2) + "\n", "utf-8");
}

function shouldIncludeLegacyAllowFromEntries(accountId?: string): boolean {
  const normalized = accountId?.trim().toLowerCase() || "default";
  return normalized === "default";
}

function readAllowFromListSyncForPath(filePath: string): string[] {
  try {
    if (!existsSync(filePath)) return [];
    const raw = readFileSync(filePath, "utf-8");
    if (!raw.trim()) return [];
    const parsed = JSON.parse(raw) as AllowFromStore;
    return Array.isArray(parsed.allowFrom)
      ? parsed.allowFrom.filter((entry) => typeof entry === "string" && entry.trim())
      : [];
  } catch {
    return [];
  }
}

function readAccountAllowFromListSync(
  channelId: string,
  accountId: string | undefined,
  stateDir: string,
): string[] {
  const sharedEntries =
    channelId === FEISHU_CHANNEL_ID
      ? readVendorChannelAllowFrom(stateDir, channelId, accountId)
      : [];
  if (shouldIncludeLegacyAllowFromEntries(accountId)) {
    return [
      ...new Set([
        ...sharedEntries,
        ...readAllowFromListSyncForPath(resolveAllowFromPathForChannel(channelId, "default")),
        ...readAllowFromListSyncForPath(resolveAllowFromPathForChannel(channelId)),
      ]),
    ];
  }
  return [
    ...new Set([
      ...sharedEntries,
      ...readAllowFromListSyncForPath(resolveAllowFromPathForChannel(channelId, accountId)),
    ]),
  ];
}

function collectConfigAllowFrom(config?: Record<string, unknown>): string[] {
  if (!config) return [];
  const entries = new Set<string>();
  for (const key of ["allowFrom", "groupAllowFrom"]) {
    const value = config[key];
    if (!Array.isArray(value)) continue;
    for (const entry of value) {
      if (typeof entry === "string" && entry.trim()) {
        entries.add(entry.trim());
      }
    }
  }
  return [...entries];
}

function isRecipientWildcard(entry: string): boolean {
  return entry.trim() === "*";
}

function normalizeRecipientIdForChannel(channelId: string, recipientId: string): string {
  const trimmed = recipientId.trim();
  const prefix = `${channelId}:`;
  return trimmed.startsWith(prefix) ? trimmed.slice(prefix.length) : trimmed;
}

function normalizeFeishuStreamingConfig(config: Record<string, unknown>): Record<string, unknown> {
  const {
    streaming: legacyStreaming,
    blockStreaming,
    blockStreamingCoalesce,
    chunkMode,
    ...rest
  } = config;
  const streaming =
    legacyStreaming && typeof legacyStreaming === "object" && !Array.isArray(legacyStreaming)
      ? { ...(legacyStreaming as Record<string, unknown>) }
      : {};

  // The Feishu plugin creates its CardKit preview in onReplyStart, before
  // dispatch has been admitted. A synchronous dispatch failure therefore
  // leaves an empty card behind. EasyClaw has no dispatcher-error hook at the
  // channel boundary, so wait for the final payload and send one static card.
  streaming.mode = "off";
  if (streaming.chunkMode === undefined && (chunkMode === "length" || chunkMode === "newline")) {
    streaming.chunkMode = chunkMode;
  }

  const existingBlock =
    streaming.block && typeof streaming.block === "object" && !Array.isArray(streaming.block)
      ? { ...(streaming.block as Record<string, unknown>) }
      : {};
  if (existingBlock.enabled === undefined) {
    existingBlock.enabled = typeof blockStreaming === "boolean" ? blockStreaming : false;
  }
  if (
    existingBlock.coalesce === undefined &&
    blockStreamingCoalesce &&
    typeof blockStreamingCoalesce === "object" &&
    !Array.isArray(blockStreamingCoalesce)
  ) {
    const legacyCoalesce = blockStreamingCoalesce as Record<string, unknown>;
    const coalesce = Object.fromEntries(
      ["minChars", "maxChars", "idleMs"]
        .filter((key) => legacyCoalesce[key] !== undefined)
        .map((key) => [key, legacyCoalesce[key]]),
    );
    if (Object.keys(coalesce).length > 0) {
      existingBlock.coalesce = coalesce;
    }
  }
  streaming.block = existingBlock;

  return { ...rest, streaming };
}

function sanitizeChannelAccountConfig(
  channelId: string,
  config: Record<string, unknown>,
): Record<string, unknown> {
  let next = config;
  if (channelId === WEIXIN_CHANNEL_ID && Object.prototype.hasOwnProperty.call(config, "userId")) {
    const { userId: _providerOwnedUserId, ...rest } = config;
    next = rest;
  }
  if (channelId === FEISHU_CHANNEL_ID && next.dmPolicy === "open") {
    const allowFrom = Array.isArray(next.allowFrom) ? next.allowFrom.map(String) : [];
    next = {
      ...next,
      allowFrom: allowFrom.includes("*") ? allowFrom : ["*", ...allowFrom],
    };
  }
  if (channelId === FEISHU_CHANNEL_ID) {
    next = normalizeFeishuStreamingConfig({
      ...next,
      // OpenClaw's generic outbound media normalizer defaults to 5 MB when
      // this field is absent, while the Feishu sender supports 30 MB. Keep
      // the limit explicit so valid Feishu attachments are not dropped before
      // they reach the channel plugin.
      mediaMaxMb:
        typeof next.mediaMaxMb === "number" &&
        Number.isFinite(next.mediaMaxMb) &&
        next.mediaMaxMb > 0
          ? next.mediaMaxMb
          : FEISHU_MEDIA_MAX_MB,
      httpTimeoutMs:
        typeof next.httpTimeoutMs === "number" &&
        Number.isFinite(next.httpTimeoutMs) &&
        next.httpTimeoutMs > 0
          ? next.httpTimeoutMs
          : FEISHU_HTTP_TIMEOUT_MS,
      renderMode: typeof next.renderMode === "string" ? next.renderMode : "card",
    });
  }
  if (channelId === TELEGRAM_CHANNEL_ID) {
    return { ...next, streaming: { mode: "block" } };
  }
  return next;
}

function channelAccountConfigHasWeixinUserId(
  channelId: string,
  config: Record<string, unknown>,
): boolean {
  return channelId === WEIXIN_CHANNEL_ID && Object.prototype.hasOwnProperty.call(config, "userId");
}

function normalizeTelegramDebugApiRoot(apiRoot: string): string {
  return apiRoot.trim().replace(/\/+$/, "");
}

function isWeixinBusinessHealthError(lastError: unknown): boolean {
  if (typeof lastError !== "string") return false;
  const normalized = lastError.toLowerCase();
  return (
    normalized.includes("wechat sendmessage business failure") ||
    normalized.includes("sendmessage result status=200 ret=-2") ||
    normalized.includes("ret=-2") ||
    normalized.includes("errcode=-14") ||
    normalized.includes("errcode -14") ||
    normalized.includes("context token expired") ||
    normalized.includes("session expired")
  );
}

function resolveWeixinBusinessHealthState(
  lastError: unknown,
): "reauth-required" | "send-unavailable" {
  if (typeof lastError !== "string") return "send-unavailable";
  const normalized = lastError.toLowerCase();
  if (
    normalized.includes("session expired") ||
    normalized.includes("errcode=-14") ||
    normalized.includes("errcode -14") ||
    normalized.includes("context token expired")
  ) {
    return "reauth-required";
  }
  return "send-unavailable";
}

function normalizeWeixinBusinessHealth(snapshot: ChannelsStatusSnapshot): void {
  const accounts = snapshot.channelAccounts[WEIXIN_CHANNEL_ID];
  if (!accounts) return;

  for (const account of accounts) {
    if (!isWeixinBusinessHealthError(account.lastError)) continue;
    account.healthy = false;
    account.healthState =
      account.healthState ?? resolveWeixinBusinessHealthState(account.lastError);
    if (account.healthState === "reauth-required") {
      account.running = false;
      account.connected = false;
    }
  }
}

function buildTelegramDebugAccountConfig(
  proxyToken: string,
  apiRoot: string,
  deviceId: string,
): Record<string, unknown> {
  const deviceApiRoot = `${normalizeTelegramDebugApiRoot(apiRoot)}/telegram-debug/devices/${encodeURIComponent(deviceId)}`;
  return {
    name: RIVONCLAW_TELEGRAM_DEBUG_ACCOUNT_NAME,
    botToken: proxyToken,
    apiRoot: deviceApiRoot,
    enabled: true,
    dmPolicy: "open",
    allowFrom: ["*"],
    groupPolicy: "disabled",
    direct: {
      "*": {
        systemPrompt: RIVONCLAW_TELEGRAM_DEBUG_MEDIA_PROMPT,
      },
    },
    actions: { sendMessage: true, poll: true },
    streaming: { mode: "block" },
    commands: { native: true, nativeSkills: false },
    configWrites: false,
  };
}

function stableJson(value: unknown): string {
  return JSON.stringify(value);
}

function ensureArrayRecord(parent: Record<string, unknown>, key: string): unknown[] {
  const value = parent[key];
  if (Array.isArray(value)) return value;
  const next: unknown[] = [];
  parent[key] = next;
  return next;
}

function resolveFeishuOfficialPluginRoot(): string | undefined {
  const vendorDir = getVendorDir();
  if (!vendorDir) return undefined;

  for (const relativeRoot of FEISHU_OFFICIAL_PLUGIN_ROOTS) {
    const candidate = join(vendorDir, relativeRoot, "openclaw.plugin.json");
    if (existsSync(candidate)) {
      return join(vendorDir, relativeRoot);
    }
  }

  return undefined;
}

function isFeishuOfficialPluginPath(value: unknown): value is string {
  if (typeof value !== "string") return false;
  const normalized = value.replace(/\\/g, "/").replace(/\/+$/, "");
  return FEISHU_OFFICIAL_PLUGIN_ROOTS.some((relativeRoot) =>
    normalized.endsWith(`/openclaw/${relativeRoot}`),
  );
}

function addUniqueString(values: unknown[], value: string): void {
  if (!values.some((entry) => entry === value)) {
    values.push(value);
  }
}

function removeString(values: unknown[], value: string): void {
  for (let i = values.length - 1; i >= 0; i--) {
    if (values[i] === value) values.splice(i, 1);
  }
}

function isFeishuOfficialAccountConfig(account: Record<string, unknown> | undefined): boolean {
  return !!account && typeof account.appId === "string" && typeof account.appSecret === "string";
}

function hasFeishuOfficialAccount(accounts: Record<string, Record<string, unknown>>): boolean {
  return Object.values(accounts).some(isFeishuOfficialAccountConfig);
}

function deriveFeishuOfficialAccountId(appId: string): string {
  const trimmed = appId.trim();
  const digest = createHash("sha256").update(trimmed).digest("hex").slice(0, 8);
  const sanitized = trimmed
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+/, "")
    .replace(/-+$/, "");
  const suffix = `-${digest}`;
  const prefix = "feishu-";
  const maxBaseLength = FEISHU_ACCOUNT_ID_MAX_LENGTH - prefix.length - suffix.length;
  const base =
    (sanitized || "bot").slice(0, Math.max(1, maxBaseLength)).replace(/-+$/, "") || "bot";
  return `${prefix}${base}${suffix}`;
}

function readFeishuOfficialToolIds(pluginRoot: string): string[] {
  try {
    const manifestPath = join(pluginRoot, "openclaw.plugin.json");
    const manifest = JSON.parse(readFileSync(manifestPath, "utf-8")) as {
      contracts?: { tools?: unknown };
    };
    return Array.isArray(manifest.contracts?.tools)
      ? manifest.contracts.tools.filter(
          (tool): tool is string => typeof tool === "string" && tool.trim().length > 0,
        )
      : [];
  } catch (err) {
    log.warn("failed to read Feishu official plugin manifest tools:", err);
    return [];
  }
}

function ensureFeishuOfficialPluginConfig(config: Record<string, unknown>): void {
  const channels = ensureRecord(config, "channels");
  const feishu = ensureRecord(channels, FEISHU_CHANNEL_ID);
  const accounts = ensureRecord(feishu, "accounts");
  const normalizedRoot = normalizeFeishuStreamingConfig(feishu);
  Object.assign(feishu, normalizedRoot);
  for (const legacyKey of ["blockStreaming", "blockStreamingCoalesce", "chunkMode"]) {
    delete feishu[legacyKey];
  }
  for (const [accountId, account] of Object.entries(accounts)) {
    if (!account || typeof account !== "object" || Array.isArray(account)) continue;
    accounts[accountId] = normalizeFeishuStreamingConfig(account as Record<string, unknown>);
  }

  const plugins = ensureRecord(config, "plugins");
  const entries = ensureRecord(plugins, "entries");
  entries.feishu = {
    ...(entries.feishu && typeof entries.feishu === "object" && !Array.isArray(entries.feishu)
      ? (entries.feishu as Record<string, unknown>)
      : {}),
    enabled: true,
  };
  delete entries[FEISHU_OFFICIAL_PLUGIN_PACKAGE_ID];
  entries[FEISHU_OFFICIAL_PLUGIN_ID] = {
    ...(entries[FEISHU_OFFICIAL_PLUGIN_ID] &&
    typeof entries[FEISHU_OFFICIAL_PLUGIN_ID] === "object" &&
    !Array.isArray(entries[FEISHU_OFFICIAL_PLUGIN_ID])
      ? (entries[FEISHU_OFFICIAL_PLUGIN_ID] as Record<string, unknown>)
      : {}),
    enabled: true,
  };

  const allow = ensureArrayRecord(plugins, "allow");
  removeString(allow, FEISHU_OFFICIAL_PLUGIN_PACKAGE_ID);
  addUniqueString(allow, FEISHU_OFFICIAL_PLUGIN_ID);

  const pluginRoot = resolveFeishuOfficialPluginRoot();
  if (!pluginRoot) {
    log.warn("Feishu official plugin is not available in the packaged OpenClaw runtime");
    return;
  }

  const load = ensureRecord(plugins, "load");
  const paths = ensureArrayRecord(load, "paths");
  // Worktrees and app upgrades can leave an absolute path to an older vendored
  // Feishu plugin in openclaw.json. Loading both versions gives them the same
  // plugin id and can select an implementation with an incompatible runtime API.
  for (let i = paths.length - 1; i >= 0; i--) {
    if (isFeishuOfficialPluginPath(paths[i])) paths.splice(i, 1);
  }
  // Feishu ships inside the OpenClaw package. Let bundled discovery load it so
  // the runtime grants trusted channel-state APIs; an explicit load path would
  // downgrade the same official plugin to the untrusted "config" origin.

  const tools = ensureRecord(config, "tools");
  const alsoAllow = ensureArrayRecord(tools, "alsoAllow");
  for (const toolId of readFeishuOfficialToolIds(pluginRoot)) {
    addUniqueString(alsoAllow, toolId);
  }
}

function hydrateFeishuOfficialPluginConfigOnStartup(configPath: string): void {
  const config = readExistingConfig(configPath);
  ensureFeishuOfficialPluginConfig(config);
  writeDesktopOpenClawConfig(configPath, config, "feishu official plugin startup hydration");
}

function mirrorFeishuDefaultAccountToChannelRoot(
  channel: Record<string, unknown>,
  accounts: Record<string, Record<string, unknown>>,
): void {
  const defaultAccount = accounts[FEISHU_OFFICIAL_ACCOUNT_ID];
  if (!defaultAccount) return;

  for (const key of [
    "enabled",
    "appId",
    "appSecret",
    "domain",
    "connectionMode",
    "mediaMaxMb",
    "httpTimeoutMs",
    "requireMention",
    "dmPolicy",
    "allowFrom",
    "groupPolicy",
    "groupAllowFrom",
    "groups",
  ]) {
    if (defaultAccount[key] !== undefined) {
      channel[key] = defaultAccount[key];
    }
  }
}

function isRivonClawTelegramDebugAccount(channelId: string, accountId?: string): boolean {
  return channelId === TELEGRAM_CHANNEL_ID && accountId === RIVONCLAW_TELEGRAM_DEBUG_ACCOUNT_ID;
}

function shouldIncludeChannelWideRecipientMeta(channelId: string, accountId?: string): boolean {
  if (channelId === FEISHU_CHANNEL_ID && accountId) {
    return false;
  }
  // Telegram supports multiple named bot accounts. SQLite recipient metadata is
  // keyed by channelId for labels/owner flags, so blindly merging every
  // channel-wide row into every named account leaks recipients between user bots
  // and the hidden RivonClaw support bot. Account-scoped allowFrom files remain
  // the membership source; metadata only enriches entries already in that set.
  if (channelId === TELEGRAM_CHANNEL_ID && accountId && accountId !== "default") {
    return false;
  }
  return true;
}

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
  if (channelId !== TELEGRAM_CHANNEL_ID) return;
  const defaultAccount = resolveTelegramDefaultAccountId(accounts, channel);
  if (defaultAccount) {
    channel.defaultAccount = defaultAccount;
  } else {
    delete channel.defaultAccount;
  }
}

function isWeixinAlreadyConnectedQrResult(result: {
  connected?: boolean;
  message?: string;
}): boolean {
  if (result.connected) return false;
  const message = result.message ?? "";
  return (
    message.includes("已连接过此 OpenClaw") ||
    message.includes("无需重复连接") ||
    /\balready\s+(connected|bound)\b/i.test(message)
  );
}

function mergeProviderOwnedChannelConfig(
  channelId: string,
  accountId: string,
  config: Record<string, unknown>,
  stateDir: string,
): Record<string, unknown> {
  const base = sanitizeChannelAccountConfig(channelId, config);
  if (channelId !== WEIXIN_CHANNEL_ID) return base;

  const userId = readWeixinAccountUserIdSync(stateDir, accountId);
  return userId ? { ...base, userId } : base;
}

// ---------------------------------------------------------------------------
// MST Model
// ---------------------------------------------------------------------------

export const ChannelManagerModel = types
  .model("ChannelManager", {
    initialized: types.optional(types.boolean, false),
  })
  .volatile(() => ({
    _env: null as ChannelManagerEnv | null,
    // Desktop MST owns raw WeChat context tokens. Panel receives only the
    // derived account.status.hasContextToken bit through the root snapshot.
    _weixinContextTokens: new Map<string, Map<string, string>>(),
    _weixinContextTokenSyncTimers: new Map<string, ReturnType<typeof setTimeout>>(),
    _feishuSetupSessions: new Map<string, FeishuSetupSession>(),
  }))
  .views((self) => ({
    get root(): any {
      return getRoot(self);
    },
  }))
  .views((self) => ({
    /**
     * Build plugin entries for all channels that have at least one account.
     * Returns Record<string, { enabled: boolean }> for gateway config plugins.entries.
     */
    buildPluginEntries(): Record<string, { enabled: boolean }> {
      const env = self._env;
      if (!env) return {};

      const entries: Record<string, { enabled: boolean }> = {};

      // openclaw-weixin is a QR-login bootstrap channel: accounts are created
      // AFTER QR login succeeds, so the plugin must be enabled before any
      // account exists. Always keep it on — lifecycle is independent of
      // account presence.
      entries["openclaw-weixin"] = { enabled: true };

      // Channel accounts from root store
      const channelIds = new Set<string>();
      let hasOfficialFeishuAccount = false;
      for (const a of self.root.channelAccounts as any[]) {
        channelIds.add(a.channelId);
        if (
          a.channelId === FEISHU_CHANNEL_ID &&
          a.config &&
          typeof a.config === "object" &&
          typeof a.config.appId === "string" &&
          typeof a.config.appSecret === "string"
        ) {
          hasOfficialFeishuAccount = true;
        }
      }
      for (const channelId of channelIds) {
        if (channelId === FEISHU_CHANNEL_ID && hasOfficialFeishuAccount) {
          entries.feishu = { enabled: true };
          delete entries[FEISHU_OFFICIAL_PLUGIN_PACKAGE_ID];
        } else {
          entries[channelId] = { enabled: true };
        }
      }

      return entries;
    },

    /**
     * Build channel account configs for gateway config write-back.
     */
    buildConfigAccounts(): Array<{
      channelId: string;
      accountId: string;
      config: Record<string, unknown>;
    }> {
      const env = self._env;
      return self.root.channelAccounts.map((a: any) => ({
        channelId: a.channelId,
        accountId: a.accountId,
        config: env
          ? mergeProviderOwnedChannelConfig(a.channelId, a.accountId, a.config, env.stateDir)
          : sanitizeChannelAccountConfig(a.channelId, a.config),
      }));
    },
  }))
  .actions((self) => {
    function getEnv(): ChannelManagerEnv {
      if (!self._env) throw new Error("ChannelManager not initialized -- call setEnv() first");
      return self._env;
    }

    /**
     * One-time migration: import and enrich channel accounts from openclaw.json into SQLite.
     * Only runs if the migration flag is not set.
     *
     * Two cases:
     * 1. SQLite is empty → import all accounts from config (first-run upgrade)
     * 2. SQLite has data → enrich existing records with fields that config has but SQLite lacks
     *    (secret backfill from older versions that stored secrets only in config/keychain)
     */
    function runMigrationIfNeeded(): void {
      const { storage, configPath } = getEnv();

      if (storage.settings.get("channel-migration-done") === "1") return;

      let existingConfig: Record<string, unknown>;
      try {
        existingConfig = readExistingConfig(configPath);
      } catch {
        // No config file -- nothing to migrate
        storage.settings.set("channel-migration-done", "1");
        return;
      }

      const channels = existingConfig.channels;
      if (!channels || typeof channels !== "object") {
        storage.settings.set("channel-migration-done", "1");
        return;
      }

      const existingAccounts = storage.channelAccounts.list();
      const sqliteMap = new Map(existingAccounts.map((a) => [`${a.channelId}:${a.accountId}`, a]));

      for (const [channelId, channelData] of Object.entries(channels as Record<string, unknown>)) {
        if (!channelData || typeof channelData !== "object") continue;
        const accounts = (channelData as Record<string, unknown>).accounts;
        if (!accounts || typeof accounts !== "object") continue;

        for (const [accountId, accountData] of Object.entries(
          accounts as Record<string, unknown>,
        )) {
          const configObj =
            typeof accountData === "object" && accountData !== null
              ? (accountData as Record<string, unknown>)
              : {};
          const sqliteConfigObj = sanitizeChannelAccountConfig(channelId, configObj);
          const key = `${channelId}:${accountId}`;
          const sqliteRecord = sqliteMap.get(key);

          if (!sqliteRecord) {
            // Config has account that SQLite doesn't → import
            storage.channelAccounts.upsert(
              channelId,
              accountId,
              typeof sqliteConfigObj.name === "string" ? sqliteConfigObj.name : null,
              sqliteConfigObj,
            );
          } else {
            // Both have it → merge any fields config has that SQLite lacks
            // (secret backfill from older versions)
            let needsUpdate = false;
            const merged = sanitizeChannelAccountConfig(channelId, { ...sqliteRecord.config });
            if (channelAccountConfigHasWeixinUserId(channelId, sqliteRecord.config)) {
              needsUpdate = true;
            }
            for (const [k, v] of Object.entries(sqliteConfigObj)) {
              if (v !== undefined && v !== null && !(k in merged)) {
                merged[k] = v;
                needsUpdate = true;
              }
            }
            if (needsUpdate) {
              storage.channelAccounts.upsert(channelId, accountId, sqliteRecord.name, merged);
            }
          }
        }
      }

      if (existingAccounts.length === 0) {
        log.info("Migrated channel accounts from config file to SQLite");
      }

      storage.settings.set("channel-migration-done", "1");
    }

    function stripWeixinUserIdFromStoredAccounts(): void {
      const { storage } = getEnv();
      for (const account of storage.channelAccounts.list(WEIXIN_CHANNEL_ID)) {
        if (!channelAccountConfigHasWeixinUserId(account.channelId, account.config)) continue;
        storage.channelAccounts.upsert(
          account.channelId,
          account.accountId,
          account.name,
          sanitizeChannelAccountConfig(account.channelId, account.config),
        );
      }
    }

    function writeChannelAccountsSnapshot(channelId: string): void {
      const { storage, configPath, stateDir, runsChannels } = getEnv();
      if (!runsChannels) return;
      const config = readExistingConfig(configPath);
      const channels =
        config.channels && typeof config.channels === "object"
          ? (config.channels as Record<string, unknown>)
          : {};
      const existingChannel =
        channels[channelId] && typeof channels[channelId] === "object"
          ? (channels[channelId] as Record<string, unknown>)
          : {};
      const accounts: Record<string, Record<string, unknown>> = {};

      for (const account of storage.channelAccounts.list(channelId)) {
        accounts[account.accountId] = mergeProviderOwnedChannelConfig(
          channelId,
          account.accountId,
          account.config,
          stateDir,
        );
      }

      if (Object.keys(accounts).length > 0 || channelId === WEIXIN_CHANNEL_ID) {
        const nextChannel = {
          ...existingChannel,
          ...(channelId === WEIXIN_CHANNEL_ID ? { managed: true } : {}),
          accounts,
        };
        if (channelId === FEISHU_CHANNEL_ID) {
          mirrorFeishuDefaultAccountToChannelRoot(nextChannel, accounts);
        }
        applyTelegramDefaultAccount(channelId, nextChannel, accounts);
        channels[channelId] = nextChannel;
      } else {
        delete channels[channelId];
      }
      config.channels = channels;
      if (channelId === FEISHU_CHANNEL_ID && Object.keys(accounts).length > 0) {
        if (hasFeishuOfficialAccount(accounts)) {
          ensureFeishuOfficialPluginConfig(config);
        } else {
          ensureLegacyFeishuPluginConfig(config);
        }
      } else {
        ensureChannelPluginConfig(
          config,
          channelId,
          Object.keys(accounts).length > 0 || channelId === WEIXIN_CHANNEL_ID,
        );
      }
      // Every account — including "default" — needs binding coverage: with
      // agents.ownership="explicit" (any multi-agent roster) OpenClaw has no
      // default-agent fallback and unbound accounts fail inbound dispatch
      // with AgentSelectionRequiredError.
      if (Object.keys(accounts).length > 0) {
        ensureWildcardBinding(config, channelId);
      }
      writeDesktopOpenClawConfig(configPath, config, `channel account snapshot: ${channelId}`);
      log.info(
        `Wrote channel account snapshot: ${channelId}/${Object.keys(accounts).length} account(s)`,
      );
    }

    /**
     * Remove one account. Everything synchronous happens before this returns;
     * the returned promise settles when the account's state files on disk
     * (WeChat credential files and index, allowFrom files) are gone, and
     * rejects if any of them could not be removed. Callers that do not need to
     * wait (the Channels page) go through `removeAccount`, which discards it.
     */
    function removeAccountById(
      channelId: string,
      accountId: string,
      options?: { writeConfig?: boolean },
    ): Promise<void> {
      const { storage, stateDir } = getEnv();
      const fileOperations: Promise<unknown>[] = [];

      // Defensive canonicalization (see addAccount for rationale).
      if (channelId === WEIXIN_CHANNEL_ID) {
        accountId = normalizeWeixinAccountId(accountId);
      }

      // WeChat plugin stores its own state files (account index + credential files).
      // Clean them up so the plugin doesn't re-register the account on reload.
      if (channelId === WEIXIN_CHANNEL_ID) {
        const weixinStateDir = join(stateDir, WEIXIN_CHANNEL_ID);
        const equivalentIds = resolveEquivalentWeixinAccountIds(accountId);
        for (const id of equivalentIds) {
          for (const suffix of [".json", ".sync.json", ".context-tokens.json"]) {
            fileOperations.push(
              fs.rm(join(weixinStateDir, "accounts", `${id}${suffix}`), { force: true }),
            );
          }
        }
        // Remove accountId from index
        fileOperations.push(
          (async () => {
            const indexPath = join(weixinStateDir, "accounts.json");
            let raw: string;
            try {
              raw = await fs.readFile(indexPath, "utf-8");
            } catch (error) {
              if ((error as NodeJS.ErrnoException).code === "ENOENT") return; // no index yet
              throw error;
            }
            const ids: string[] = JSON.parse(raw);
            const updated = ids.filter((id: string) => normalizeWeixinAccountId(id) !== accountId);
            await fs.writeFile(indexPath, JSON.stringify(updated, null, 2), "utf-8");
          })(),
        );
      }

      // Feishu recipients are authoritative in OpenClaw's shared SQLite state.
      if (channelId === FEISHU_CHANNEL_ID) {
        clearVendorChannelAllowFrom(stateDir, channelId, accountId);
      }

      // Remove any account-scoped legacy allowFrom file to prevent orphaned recipients.
      const allowFromAccountIds =
        channelId === WEIXIN_CHANNEL_ID
          ? resolveEquivalentWeixinAccountIds(accountId)
          : [accountId];
      for (const allowFromAccountId of allowFromAccountIds) {
        const allowFromPath = resolveAllowFromPathForChannel(channelId, allowFromAccountId);
        fileOperations.push(fs.rm(allowFromPath, { force: true }));
      }

      // Remove from SQLite
      storage.channelAccounts.delete(channelId, accountId);

      // Update MST state via root store
      (getRoot(self) as any).removeChannelAccount(channelId, accountId);

      if (options?.writeConfig !== false) {
        writeChannelAccountsSnapshot(channelId);
      }
      return Promise.all(fileOperations).then(() => undefined);
    }

    function upsertAccountState(params: {
      channelId: string;
      accountId: string;
      name?: string;
      config: Record<string, unknown>;
      secrets?: Record<string, string>;
      writeConfig?: boolean;
    }): ChannelAccountSnapshotForMst {
      const { storage } = getEnv();

      if (params.channelId === WEIXIN_CHANNEL_ID) {
        params = { ...params, accountId: normalizeWeixinAccountId(params.accountId) };
      }

      let accountConfig: Record<string, unknown> = { ...params.config };
      if (params.name !== undefined) {
        accountConfig.name = params.name;
      }

      if (params.secrets && typeof params.secrets === "object") {
        for (const [secretKey, secretValue] of Object.entries(params.secrets)) {
          if (secretValue) {
            accountConfig[secretKey] = secretValue;
          }
        }
      }
      accountConfig = sanitizeChannelAccountConfig(params.channelId, accountConfig);

      const savedAccount = storage.channelAccounts.upsert(
        params.channelId,
        params.accountId,
        params.name ?? null,
        accountConfig,
      );

      const entry = buildChannelAccountSnapshot(savedAccount);
      (getRoot(self) as any).upsertChannelAccount(entry);
      if (params.writeConfig !== false) {
        writeChannelAccountsSnapshot(params.channelId);
      }
      return entry;
    }

    async function feishuRegistrationRequest<T>(
      session: Pick<FeishuSetupSession, "baseUrl">,
      params: Record<string, string>,
    ): Promise<T> {
      const response = await fetch(`${session.baseUrl}/oauth/v1/app/registration`, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams(params).toString(),
      });
      const payload = (await response.json().catch(() => ({}))) as T & {
        error?: string;
        error_description?: string;
      };
      if (!response.ok && !payload.error) {
        throw new Error(`Feishu setup request failed with HTTP ${response.status}`);
      }
      return payload;
    }

    async function persistFeishuOfficialAccount(params: {
      appId: string;
      appSecret: string;
      domain: "feishu" | "lark";
      openId?: string;
    }): Promise<{
      account: ChannelAccountSnapshotForMst;
      callbackPermissionUrl?: string;
    }> {
      const { storage, stateDir } = getEnv();
      const existingAccount = storage.channelAccounts
        .list(FEISHU_CHANNEL_ID)
        .find(
          (account) =>
            typeof account.config === "object" &&
            account.config !== null &&
            (account.config as Record<string, unknown>).appId === params.appId,
        );
      const accountId = existingAccount?.accountId ?? deriveFeishuOfficialAccountId(params.appId);
      const shortAppId = params.appId.trim().slice(-6);
      const accountConfig: Record<string, unknown> = {
        enabled: true,
        appId: params.appId,
        appSecret: params.appSecret,
        domain: params.domain,
        connectionMode: "websocket",
        mediaMaxMb: FEISHU_MEDIA_MAX_MB,
        httpTimeoutMs: FEISHU_HTTP_TIMEOUT_MS,
        renderMode: "card",
        streaming: { mode: "off", block: { enabled: false } },
        requireMention: true,
        dmPolicy: "open",
        allowFrom: ["*"],
        groupPolicy: "open",
        groups: { "*": { enabled: true } },
      };

      const entry = upsertAccountState({
        channelId: FEISHU_CHANNEL_ID,
        accountId,
        name: shortAppId ? `Feishu Official Bot (${shortAppId})` : "Feishu Official Bot",
        config: accountConfig,
      });

      if (params.openId) {
        const { configPath } = getEnv();
        addVendorChannelAllowFromEntry(stateDir, FEISHU_CHANNEL_ID, accountId, params.openId);
        storage.channelRecipients.ensureExists(FEISHU_CHANNEL_ID, params.openId, true);
        syncOwnerAllowFrom(storage, configPath);
        updateChannelAccountRecipients(FEISHU_CHANNEL_ID, accountId);
      }

      let callbackPermissionUrl: string | undefined;
      try {
        await ensureFeishuCsCallbackConfigured(accountId);
      } catch (error) {
        if (isFeishuCallbackPermissionRequiredError(error)) {
          callbackPermissionUrl = error.permissionUrl;
        }
        log.warn(
          `Feishu account ${accountId} was saved, but its CS callback is not configured yet: ${String(error)}`,
        );
      } finally {
        const latest = storage.channelAccounts.get(FEISHU_CHANNEL_ID, accountId);
        if (latest) {
          (getRoot(self) as any).updateChannelAccountStatus(
            FEISHU_CHANNEL_ID,
            accountId,
            buildChannelAccountSnapshot(latest).status,
          );
        }
      }

      return {
        account: entry,
        ...(callbackPermissionUrl ? { callbackPermissionUrl } : {}),
      };
    }

    function weixinContextTokenSyncKey(accountId: string, recipientId: string): string {
      return `${normalizeWeixinAccountId(accountId)}\u0000${recipientId.trim()}`;
    }

    function clearPendingWeixinContextTokenSync(accountId: string, recipientId: string): void {
      const key = weixinContextTokenSyncKey(accountId, recipientId);
      const timer = self._weixinContextTokenSyncTimers.get(key);
      if (timer) clearTimeout(timer);
      self._weixinContextTokenSyncTimers.delete(key);
    }

    function clearAllPendingWeixinContextTokenSyncs(): void {
      for (const timer of self._weixinContextTokenSyncTimers.values()) {
        clearTimeout(timer);
      }
      self._weixinContextTokenSyncTimers.clear();
    }

    function loadWeixinContextTokens(accountId: string): Map<string, string> {
      const { stateDir } = getEnv();
      const canonicalAccountId = normalizeWeixinAccountId(accountId);
      const tokens = new Map(
        Object.entries(readWeixinContextTokensSync(stateDir, canonicalAccountId)),
      );
      self._weixinContextTokens.set(canonicalAccountId, tokens);
      return tokens;
    }

    function getWeixinContextTokens(accountId: string): Map<string, string> {
      const canonicalAccountId = normalizeWeixinAccountId(accountId);
      return self._weixinContextTokens.get(canonicalAccountId) ?? new Map();
    }

    function hasLoadedWeixinContextToken(accountId: string, recipientId: string): boolean {
      const trimmedRecipientId = recipientId.trim();
      if (!trimmedRecipientId) return false;
      return getWeixinContextTokens(accountId).has(trimmedRecipientId);
    }

    function getLoadedWeixinContextToken(
      accountId: string,
      recipientId: string,
    ): string | undefined {
      const trimmedRecipientId = recipientId.trim();
      if (!trimmedRecipientId) return undefined;
      return getWeixinContextTokens(accountId).get(trimmedRecipientId);
    }

    function clearLoadedWeixinContextTokens(accountId: string): void {
      self._weixinContextTokens.delete(normalizeWeixinAccountId(accountId));
    }

    function applyWeixinContextTokenSync(
      accountId: string,
      recipientId?: string,
    ): {
      hasRecipientToken: boolean;
    } {
      const canonicalAccountId = normalizeWeixinAccountId(accountId);
      const tokens = loadWeixinContextTokens(canonicalAccountId);
      refreshWeixinContextTokenStatus(canonicalAccountId);
      updateChannelRecipientsForAccounts(WEIXIN_CHANNEL_ID, canonicalAccountId);

      const trimmedRecipientId = recipientId?.trim();
      const hasRecipientToken = trimmedRecipientId
        ? tokens.has(trimmedRecipientId)
        : tokens.size > 0;
      if (trimmedRecipientId && hasRecipientToken) {
        clearPendingWeixinContextTokenSync(canonicalAccountId, trimmedRecipientId);
      }
      return { hasRecipientToken };
    }

    function scheduleWeixinContextTokenSync(
      accountId: string,
      recipientId: string,
      attempt = 0,
    ): void {
      const trimmedRecipientId = recipientId.trim();
      if (!trimmedRecipientId) return;
      if (attempt >= WEIXIN_CONTEXT_TOKEN_RETRY_DELAYS_MS.length) return;

      const canonicalAccountId = normalizeWeixinAccountId(accountId);
      const key = weixinContextTokenSyncKey(canonicalAccountId, trimmedRecipientId);
      if (self._weixinContextTokenSyncTimers.has(key)) return;

      const delayMs = WEIXIN_CONTEXT_TOKEN_RETRY_DELAYS_MS[attempt]!;
      const timer = setTimeout(() => {
        (self as any).retryWeixinContextTokenSync(canonicalAccountId, trimmedRecipientId, attempt);
      }, delayMs);
      self._weixinContextTokenSyncTimers.set(key, timer);
    }

    function buildChannelAccountSnapshot(account: ChannelAccount): ChannelAccountSnapshotForMst {
      const { storage } = getEnv();
      const canonicalAccountId =
        account.channelId === WEIXIN_CHANNEL_ID
          ? normalizeWeixinAccountId(account.accountId)
          : account.accountId;
      const status: ChannelAccountSnapshotForMst["status"] = {
        hasContextToken: null,
      };

      if (account.channelId === FEISHU_CHANNEL_ID) {
        const warning = getFeishuCsCallbackWarning(storage, account.config);
        if (warning) {
          status.warning = warning.message;
          if (warning.actionUrl) status.warningActionUrl = warning.actionUrl;
        }
      }

      if (account.channelId === WEIXIN_CHANNEL_ID) {
        status.hasContextToken = getWeixinContextTokens(canonicalAccountId).size > 0;
      }

      return {
        channelId: account.channelId,
        accountId: canonicalAccountId,
        name: account.name,
        config: sanitizeChannelAccountConfig(account.channelId, account.config),
        status,
        recipients: buildChannelRecipientsSnapshot(
          account.channelId,
          canonicalAccountId,
          account.config,
        ),
      };
    }

    function refreshWeixinContextTokenStatus(accountId?: string): void {
      const { storage } = getEnv();
      const root = getRoot(self) as any;
      const accounts = storage.channelAccounts
        .list(WEIXIN_CHANNEL_ID)
        .filter(
          (account) =>
            !accountId ||
            normalizeWeixinAccountId(account.accountId) === normalizeWeixinAccountId(accountId),
        );

      for (const account of accounts) {
        const snapshot = buildChannelAccountSnapshot(account);
        root.updateChannelAccountStatus(WEIXIN_CHANNEL_ID, snapshot.accountId, snapshot.status);
      }
    }

    function normalizeChannelAccountId(channelId: string, accountId: string): string {
      return channelId === WEIXIN_CHANNEL_ID ? normalizeWeixinAccountId(accountId) : accountId;
    }

    function buildChannelRecipientsSnapshot(
      channelId: string,
      accountId?: string,
      accountConfig?: Record<string, unknown>,
    ): ChannelRecipientsSnapshot {
      const { storage, stateDir } = getEnv();
      const entries = new Set<string>(readAccountAllowFromListSync(channelId, accountId, stateDir));
      for (const entry of collectConfigAllowFrom(accountConfig)) {
        entries.add(entry);
      }

      if (channelId === WEIXIN_CHANNEL_ID && accountId) {
        for (const recipientId of getWeixinContextTokens(accountId).keys()) {
          entries.add(recipientId);
        }
      }

      const meta = storage.channelRecipients.getRecipientMeta(channelId);
      if (
        channelId !== WEIXIN_CHANNEL_ID &&
        shouldIncludeChannelWideRecipientMeta(channelId, accountId)
      ) {
        for (const id of Object.keys(meta)) {
          entries.add(id);
        }
      }
      entries.delete("*");

      const labels: Record<string, string> = {};
      const owners: Record<string, boolean> = {};
      for (const id of entries) {
        if (isRecipientWildcard(id)) continue;
        const data = meta[id];
        if (!data) continue;
        if (data.label) labels[id] = data.label;
        owners[id] = data.isOwner;
      }

      return {
        allowlist: [...entries],
        labels,
        owners,
        pairingRequests: readPairingRequestsSync(channelId, accountId),
      };
    }

    function updateChannelAccountRecipients(
      channelId: string,
      accountId: string,
    ): ChannelRecipientsSnapshot {
      const { storage } = getEnv();
      const account =
        storage.channelAccounts.get?.(channelId, accountId) ??
        storage.channelAccounts
          .list(channelId)
          .find((candidate) => candidate.accountId === accountId);
      const recipients = buildChannelRecipientsSnapshot(channelId, accountId, account?.config);
      (getRoot(self) as any).updateChannelAccountRecipients(channelId, accountId, recipients);
      return recipients;
    }

    function updateChannelRecipientsForAccounts(channelId: string, accountId?: string): void {
      const root = getRoot(self) as any;
      for (const account of root.channelAccounts as any[]) {
        if (account.channelId !== channelId) continue;
        if (accountId && account.accountId !== accountId) continue;
        updateChannelAccountRecipients(channelId, account.accountId);
      }
    }

    return {
      /** Set the environment dependencies. Called once during startup. */
      setEnv(env: ChannelManagerEnv) {
        clearAllPendingWeixinContextTokenSyncs();
        self._env = env;
        self._weixinContextTokens.clear();
        self._feishuSetupSessions.clear();
      },

      /** Initialize from SQLite. Runs migration if needed, then loads all accounts. */
      init() {
        runMigrationIfNeeded();

        const { storage, configPath, runsChannels } = getEnv();
        stripWeixinUserIdFromStoredAccounts();
        const allAccounts = storage.channelAccounts.list();
        clearAllPendingWeixinContextTokenSyncs();
        self._weixinContextTokens.clear();
        self._feishuSetupSessions.clear();
        for (const account of allAccounts) {
          if (account.channelId === WEIXIN_CHANNEL_ID) {
            loadWeixinContextTokens(account.accountId);
          }
        }
        if (
          runsChannels &&
          allAccounts.some(
            (account) =>
              account.channelId === FEISHU_CHANNEL_ID &&
              typeof account.config === "object" &&
              account.config !== null &&
              typeof (account.config as Record<string, unknown>).appId === "string" &&
              typeof (account.config as Record<string, unknown>).appSecret === "string",
          )
        ) {
          hydrateFeishuOfficialPluginConfigOnStartup(configPath);
        }
        (getRoot(self) as any).loadChannelAccounts(
          allAccounts.map((account) => buildChannelAccountSnapshot(account)),
        );

        self.initialized = true;
        for (const account of runsChannels
          ? allAccounts.filter((candidate) => candidate.channelId === FEISHU_CHANNEL_ID)
          : []) {
          void ensureFeishuCsCallbackConfigured(account.accountId)
            .catch(() => {})
            .finally(() => {
              const latest = storage.channelAccounts.get(FEISHU_CHANNEL_ID, account.accountId);
              if (!latest) return;
              (getRoot(self) as any).updateChannelAccountStatus(
                FEISHU_CHANNEL_ID,
                account.accountId,
                buildChannelAccountSnapshot(latest).status,
              );
            });
        }
        log.info(`Channel manager initialized with ${allAccounts.length} account(s)`);
      },

      refreshWeixinContextTokenStatus(accountId?: string) {
        return refreshWeixinContextTokenStatus(accountId);
      },

      syncWeixinContextTokensFromDisk(accountId: string, recipientId?: string) {
        return applyWeixinContextTokenSync(accountId, recipientId);
      },

      retryWeixinContextTokenSync(accountId: string, recipientId: string, attempt: number) {
        self._weixinContextTokenSyncTimers.delete(
          weixinContextTokenSyncKey(accountId, recipientId),
        );
        const result = applyWeixinContextTokenSync(accountId, recipientId);
        if (!result.hasRecipientToken) {
          scheduleWeixinContextTokenSync(accountId, recipientId, attempt + 1);
        }
        return result;
      },

      /**
       * Read one account through the channel-account model boundary. Route
       * handlers use this instead of reaching into SQLite directly.
       */
      getAccount(channelId: string, accountId: string) {
        const { storage } = getEnv();
        const normalizedAccountId = normalizeChannelAccountId(channelId, accountId);
        const account = storage.channelAccounts.get(channelId, normalizedAccountId);
        return account ? buildChannelAccountSnapshot(account) : undefined;
      },

      /**
       * Check whether a WeChat recipient has an OpenClaw context token. The raw
       * token is loaded into this desktop-only manager state; the shared root
       * store exposes only the derived readiness bit to Panel.
       */
      hasWeixinContextTokenForRecipient(accountId: string, recipientId: string): boolean {
        const canonicalAccountId = normalizeWeixinAccountId(accountId);
        return hasLoadedWeixinContextToken(canonicalAccountId, recipientId);
      },

      getWeixinContextTokenForRecipient(
        accountId: string,
        recipientId: string,
      ): string | undefined {
        const canonicalAccountId = normalizeWeixinAccountId(accountId);
        return getLoadedWeixinContextToken(canonicalAccountId, recipientId);
      },

      /**
       * Persist a gateway recipient-seen event. This is the action boundary for
       * recipient SQLite rows, account-scoped channel pairing state, and the
       * derived WeChat context-token readiness in MST.
       */
      recordRecipientSeen(params: { channelId: string; accountId?: string; recipientId: string }) {
        const { storage, configPath, stateDir } = getEnv();
        const accountId = params.accountId
          ? normalizeChannelAccountId(params.channelId, params.accountId)
          : undefined;
        const recipientId = normalizeRecipientIdForChannel(params.channelId, params.recipientId);

        if (isRivonClawTelegramDebugAccount(params.channelId, accountId)) {
          return { inserted: false, membershipChanged: false };
        }

        const inserted = storage.channelRecipients.ensureExists(
          params.channelId,
          recipientId,
          params.channelId === WEIXIN_CHANNEL_ID,
        );
        let membershipChanged = false;

        if (params.channelId === WEIXIN_CHANNEL_ID) {
          if (accountId) {
            const syncResult = applyWeixinContextTokenSync(accountId, recipientId);
            membershipChanged = addAllowFromEntrySync(params.channelId, accountId, recipientId);
            if (!syncResult.hasRecipientToken) {
              scheduleWeixinContextTokenSync(accountId, recipientId);
            }
          } else {
            log.warn(
              `WeChat recipient-seen missing accountId; skipped account-scoped context-token sync for recipient=${recipientId}`,
            );
          }
        }

        if (params.channelId === FEISHU_CHANNEL_ID && accountId) {
          try {
            membershipChanged =
              addVendorChannelAllowFromEntry(stateDir, params.channelId, accountId, recipientId) ||
              membershipChanged;
          } catch (error) {
            log.warn(
              `Failed to persist Feishu recipient in shared pairing state: ${String(error)}`,
            );
          }
        }

        if (inserted) {
          syncOwnerAllowFrom(storage, configPath);
        }

        updateChannelRecipientsForAccounts(params.channelId, accountId);

        return { inserted, membershipChanged };
      },

      /**
       * Create a new channel account.
       * Writes to SQLite + config file, updates MST state, triggers full config rebuild.
       */
      addAccount(params: {
        channelId: string;
        accountId: string;
        name?: string;
        config: Record<string, unknown>;
        secrets?: Record<string, string>;
      }) {
        return upsertAccountState(params);
      },

      /**
       * Maintain the app-managed Telegram account that talks to RivonClaw's
       * support/debug relay. User-owned Telegram accounts remain untouched.
       */
      syncTelegramDebugProxyAccount(params: {
        proxyToken?: string | null;
        apiRoot: string;
        deviceId: string;
        operatorUserIds?: string[];
        writeConfig?: boolean;
      }): { changed: boolean; channelId: string; accountId: string } {
        const { storage } = getEnv();
        const proxyToken = params.proxyToken?.trim() ?? "";
        const accountId = RIVONCLAW_TELEGRAM_DEBUG_ACCOUNT_ID;
        let settingsChanged = false;

        if (!proxyToken) {
          settingsChanged = storage.settings.delete(
            RIVONCLAW_TELEGRAM_DEBUG_OPERATOR_USER_IDS_SETTING_KEY,
          );
          if (!storage.channelAccounts.get(TELEGRAM_CHANNEL_ID, accountId)) {
            return { changed: settingsChanged, channelId: TELEGRAM_CHANNEL_ID, accountId };
          }
          removeAccountById(TELEGRAM_CHANNEL_ID, accountId, {
            writeConfig: params.writeConfig,
          }).catch((error: unknown) => {
            log.warn(`Could not remove state files of ${TELEGRAM_CHANNEL_ID}/${accountId}:`, error);
          });
          return { changed: true, channelId: TELEGRAM_CHANNEL_ID, accountId };
        }

        if (params.operatorUserIds) {
          const nextOperatorUserIds = serializeTelegramDebugOperatorUserIds(params.operatorUserIds);
          if (
            storage.settings.get(RIVONCLAW_TELEGRAM_DEBUG_OPERATOR_USER_IDS_SETTING_KEY) !==
            nextOperatorUserIds
          ) {
            storage.settings.set(
              RIVONCLAW_TELEGRAM_DEBUG_OPERATOR_USER_IDS_SETTING_KEY,
              nextOperatorUserIds,
            );
            settingsChanged = true;
          }
        }

        const desiredConfig = buildTelegramDebugAccountConfig(
          proxyToken,
          params.apiRoot,
          params.deviceId,
        );
        const existing = storage.channelAccounts.get(TELEGRAM_CHANNEL_ID, accountId);
        if (
          !settingsChanged &&
          existing?.name === RIVONCLAW_TELEGRAM_DEBUG_ACCOUNT_NAME &&
          stableJson(existing.config) === stableJson(desiredConfig)
        ) {
          return { changed: false, channelId: TELEGRAM_CHANNEL_ID, accountId };
        }

        upsertAccountState({
          channelId: TELEGRAM_CHANNEL_ID,
          accountId,
          name: RIVONCLAW_TELEGRAM_DEBUG_ACCOUNT_NAME,
          config: desiredConfig,
          writeConfig: params.writeConfig,
        });

        return { changed: true, channelId: TELEGRAM_CHANNEL_ID, accountId };
      },

      /**
       * Update an existing channel account.
       * Reads existing config, merges new values, writes back to SQLite + config file.
       */
      updateAccount(params: {
        channelId: string;
        accountId: string;
        name?: string;
        config: Record<string, unknown>;
        secrets?: Record<string, string>;
      }) {
        const { storage } = getEnv();

        // Defensive canonicalization (see addAccount for rationale).
        if (params.channelId === "openclaw-weixin") {
          params = { ...params, accountId: normalizeWeixinAccountId(params.accountId) };
        }

        const existingAccount = storage.channelAccounts.get(params.channelId, params.accountId);
        const existingAccountConfig = existingAccount?.config ?? {};

        let accountConfig: Record<string, unknown> = { ...existingAccountConfig, ...params.config };

        if (params.name !== undefined) {
          accountConfig.name = params.name;
        }

        // Merge secrets
        if (params.secrets && typeof params.secrets === "object") {
          for (const [secretKey, secretValue] of Object.entries(params.secrets)) {
            if (secretValue) {
              accountConfig[secretKey] = secretValue;
            } else {
              delete accountConfig[secretKey];
            }
          }
        }
        accountConfig = sanitizeChannelAccountConfig(params.channelId, accountConfig);

        // Persist UI-owned account metadata to SQLite. Provider-owned WeChat
        // identity stays in the WeChat sidecar files.
        const savedAccount = storage.channelAccounts.upsert(
          params.channelId,
          params.accountId,
          params.name ?? null,
          accountConfig,
        );

        // Update MST state via root store
        const entry = buildChannelAccountSnapshot(savedAccount);
        (getRoot(self) as any).upsertChannelAccount(entry);
        writeChannelAccountsSnapshot(params.channelId);

        return entry;
      },

      /**
       * Remove a channel account.
       * Cleans up config file, state files (WeChat), allowFrom files, and SQLite.
       */
      removeAccount(channelId: string, accountId: string) {
        // Fire and forget: a leftover state file is harmless to the page that
        // asked, and the next account snapshot rewrites what matters.
        removeAccountById(channelId, accountId).catch((error: unknown) => {
          log.warn(`Could not remove state files of ${channelId}/${accountId}:`, error);
        });
      },

      /**
       * Remove a channel account and wait until its state files are gone.
       * Rejects when any file could not be removed, so a caller that reports
       * the release (the closeout) never claims a removal that did not finish.
       */
      removeAccountAndWait: flow(function* (channelId: string, accountId: string) {
        yield removeAccountById(channelId, accountId);
      }),

      /**
       * Read-only recipients snapshot (allowlist, labels, owners, pending
       * pairing requests) for one account; does not touch the MST copy.
       */
      buildAccountRecipientsSnapshot(
        channelId: string,
        accountId: string,
      ): ChannelRecipientsSnapshot {
        const { storage } = getEnv();
        const account = storage.channelAccounts
          .list(channelId)
          .find((candidate) => normalizeChannelAccountId(channelId, candidate.accountId) === normalizeChannelAccountId(channelId, accountId));
        return buildChannelRecipientsSnapshot(
          channelId,
          normalizeChannelAccountId(channelId, accountId),
          account?.config,
        );
      },

      // -----------------------------------------------------------------------
      // Channel status
      // -----------------------------------------------------------------------

      /**
       * Query channel status from the gateway and enrich with dmPolicy.
       * The RPC client must be obtained by the caller (route handler awaits gateway readiness).
       */
      getChannelStatus: flow(function* (
        rpcClient: GatewayRpcClient,
        probe: boolean,
        probeTimeoutMs: number,
        clientTimeoutMs: number,
      ) {
        const snapshot: ChannelsStatusSnapshot = yield rpcClient.request(
          "channels.status",
          { probe, timeoutMs: probeTimeoutMs },
          clientTimeoutMs,
        );

        // Enrich with dmPolicy. Read from config file for the full fallback chain
        // (account config → channel root config → "pairing").
        try {
          const { configPath } = getEnv();
          const fullConfig = readExistingConfig(configPath);
          const channelsCfg = (fullConfig.channels ?? {}) as Record<
            string,
            Record<string, unknown>
          >;

          for (const [channelId, accounts] of Object.entries(snapshot.channelAccounts)) {
            const chCfg = channelsCfg[channelId] ?? {};
            const rootDmPolicy = chCfg.dmPolicy as string | undefined;
            const accountsCfg = (chCfg.accounts ?? {}) as Record<string, Record<string, unknown>>;

            for (const account of accounts) {
              if (!account.dmPolicy) {
                const acctCfg = accountsCfg[account.accountId];
                account.dmPolicy = (acctCfg?.dmPolicy as string) ?? rootDmPolicy ?? "pairing";
              }
            }
          }
        } catch {
          // Non-critical enrichment
        }

        normalizeWeixinBusinessHealth(snapshot);

        return snapshot;
      }),

      // -----------------------------------------------------------------------
      // Pairing operations
      // -----------------------------------------------------------------------

      /** Read pending pairing requests for a channel/account from its pairing state file. */
      getPairingRequests: flow(function* (channelId: string, accountId?: string) {
        const requests = (yield readPairingRequests(channelId)) as PairingRequest[];
        const filtered = requests.filter((request) => requestMatchesAccountId(request, accountId));
        if (accountId) {
          updateChannelAccountRecipients(channelId, accountId);
        }
        return filtered;
      }),

      /**
       * Approve a pairing request: validate code, update allowlist, register recipient.
       * Returns the recipient ID and the matched pairing entry.
       */
      approvePairing: flow(function* (params: {
        channelId: string;
        code: string;
        accountId?: string;
      }) {
        const requests: PairingRequest[] = yield readPairingRequests(params.channelId);
        const codeUpper = params.code.trim().toUpperCase();
        const requestIndex = requests.findIndex(
          (r) => r.code.toUpperCase() === codeUpper && requestMatchesAccountId(r, params.accountId),
        );

        if (requestIndex < 0) {
          throw new Error("Pairing code not found or expired");
        }

        const request = requests[requestIndex];
        const accountId = request.meta?.accountId ?? params.accountId;

        // Remove from pairing requests
        requests.splice(requestIndex, 1);
        yield writePairingRequests(params.channelId, requests);

        // Add to the channel's canonical allowlist store.
        if (params.channelId === FEISHU_CHANNEL_ID) {
          const { stateDir } = getEnv();
          addVendorChannelAllowFromEntry(stateDir, params.channelId, accountId, request.id);
        } else {
          const allowlist: string[] = yield readAllowFromList(params.channelId, accountId);
          if (!allowlist.includes(request.id)) {
            allowlist.push(request.id);
            yield writeAllowFromList(params.channelId, allowlist, accountId);
          }
        }

        // Every new recipient is provisioned as owner by default; single-operator is
        // the common case. Users can demote via the Role toggle in the Channels page.
        const { storage, configPath } = getEnv();
        const inserted = storage.channelRecipients.ensureExists(params.channelId, request.id, true);
        if (inserted) {
          syncOwnerAllowFrom(storage, configPath);
        }

        if (accountId) {
          updateChannelAccountRecipients(params.channelId, accountId);
        } else {
          updateChannelRecipientsForAccounts(params.channelId);
        }

        log.info(`Approved pairing for ${params.channelId}: ${request.id}`);

        return { recipientId: request.id, entry: request };
      }),

      /**
       * Get the merged allowlist for a channel, enriched with labels and owner flags.
       *
       * Two sources converge here:
       *   1. Channel pairing state — shared SQLite for Feishu and legacy
       *      allowFrom files for other pairing-flow channels.
       *   2. SQLite `channel_recipients` rows — populated by BOTH pairing-flow
       *      channels (same code path) AND non-pairing channels (WeChat) via the
       *      gateway's `rivonclaw.recipient-seen` broadcast (see
       *      `apps/desktop/src/gateway/event-dispatcher.ts`).
       *
       * Every SQLite row is added to the returned allowlist even when no
       * allowFrom entry exists, so WeChat recipients that have no pairing file
       * still show up in the Channels page.
       *
       * For WeChat, recipients are account-scoped: each QR login account has
       * its own allowFrom file, supplemented by persisted context-token files
       * from older onboarded installs. Labels/owner flags remain channel-wide metadata.
       */
      getAllowlist: flow(function* (channelId: string, accountId?: string) {
        const { storage, stateDir } = getEnv();

        if (accountId) {
          return updateChannelAccountRecipients(channelId, accountId);
        }

        const isWeixinScoped = channelId === WEIXIN_CHANNEL_ID && Boolean(accountId);
        const entries = new Set<string>(yield readAllAllowFromLists(channelId));
        if (isWeixinScoped && accountId) {
          for (const recipientId of yield readWeixinContextTokenRecipientIds(stateDir, accountId)) {
            entries.add(recipientId);
          }
        }
        const meta = storage.channelRecipients.getRecipientMeta(channelId);
        const labels: Record<string, string> = {};
        const owners: Record<string, boolean> = {};
        for (const [id, data] of Object.entries(meta)) {
          if (data.label) labels[id] = data.label;
          owners[id] = data.isOwner;
          if (!isWeixinScoped && !isRecipientWildcard(id)) {
            // Surface recipients persisted via the recipient-seen path even when
            // they have no allowFrom file entry.
            entries.add(id);
          }
        }
        entries.delete("*");

        return { allowlist: [...entries], labels, owners };
      }),

      /** Set a display label for a recipient. Empty label removes the recipient metadata. */
      setRecipientLabel(channelId: string, recipientId: string, label: string, accountId?: string) {
        const { storage } = getEnv();
        if (label.trim()) {
          storage.channelRecipients.setLabel(channelId, recipientId, label.trim());
        } else {
          storage.channelRecipients.delete(channelId, recipientId);
        }
        updateChannelRecipientsForAccounts(channelId, accountId);
      },

      /** Set or unset the owner flag for a recipient. Syncs ownerAllowFrom to config. */
      setRecipientOwner(
        channelId: string,
        recipientId: string,
        isOwner: boolean,
        accountId?: string,
      ) {
        const { storage, configPath } = getEnv();
        storage.channelRecipients.ensureExists(channelId, recipientId);
        storage.channelRecipients.setOwner(channelId, recipientId, isOwner);
        syncOwnerAllowFrom(storage, configPath);
        updateChannelRecipientsForAccounts(channelId, accountId);
      },

      /**
       * Remove an entry from a channel's allowlist.
       * Returns whether the allowlist was changed.
       */
      removeFromAllowlist: flow(function* (channelId: string, entry: string, accountId?: string) {
        const { storage, configPath, stateDir } = getEnv();

        // Feishu pairing state is authoritative in OpenClaw's shared SQLite.
        let changed =
          channelId === FEISHU_CHANNEL_ID
            ? removeVendorChannelAllowFromEntry(stateDir, channelId, accountId, entry)
            : false;

        // Generic channel: remove entry from the scoped allowFrom file when
        // an account is provided; otherwise preserve the legacy channel-wide
        // cleanup behavior. Feishu also cleans up any retired file left by an
        // interrupted migration, but never creates one.
        const credentialsDir = resolveCredentialsDir();
        const prefix = `${channelId}-`;
        const suffix = "-allowFrom.json";

        let files: string[];
        if (accountId) {
          files = [basename(resolveAllowFromPathForChannel(channelId, accountId))];
          if (shouldIncludeLegacyAllowFromEntries(accountId)) {
            files.push(basename(resolveAllowFromPathForChannel(channelId)));
          }
        } else {
          try {
            files = yield fs.readdir(credentialsDir);
          } catch (err: any) {
            if (err.code === "ENOENT") files = [];
            else throw err;
          }
        }

        for (const file of files) {
          if (!file.startsWith(prefix) || !file.endsWith(suffix)) continue;
          const filePath = join(credentialsDir, file);
          try {
            const content: string = yield fs.readFile(filePath, "utf-8");
            const data: AllowFromStore = JSON.parse(content);
            if (!Array.isArray(data.allowFrom)) continue;
            const filtered = data.allowFrom.filter((e: string) => e !== entry);
            if (filtered.length !== data.allowFrom.length) {
              yield fs.writeFile(
                filePath,
                JSON.stringify({ version: 1, allowFrom: filtered }, null, 2) + "\n",
                "utf-8",
              );
              changed = true;
            }
          } catch {
            // Skip unreadable files
          }
        }

        if (changed) {
          log.info(`Removed from ${channelId} allowlist: ${entry}`);
        }

        storage.channelRecipients.delete(channelId, entry);
        syncOwnerAllowFrom(storage, configPath);
        updateChannelRecipientsForAccounts(channelId, accountId);

        return { changed };
      }),

      // -----------------------------------------------------------------------
      // Feishu official QR setup
      // -----------------------------------------------------------------------

      retryFeishuCsCallback: flow(function* (accountId: string) {
        const { storage } = getEnv();
        const account = storage.channelAccounts.get(FEISHU_CHANNEL_ID, accountId);
        if (!account) throw new Error(`Feishu account not found: ${accountId}`);

        try {
          yield ensureFeishuCsCallbackConfigured(accountId);
          return { status: "configured" as const };
        } catch (error) {
          if (isFeishuCallbackPermissionRequiredError(error)) {
            return {
              status: "permission_required" as const,
              permissionUrl: error.permissionUrl,
            };
          }
          throw error;
        } finally {
          const latest = storage.channelAccounts.get(FEISHU_CHANNEL_ID, accountId);
          if (latest) {
            (getRoot(self) as any).updateChannelAccountStatus(
              FEISHU_CHANNEL_ID,
              accountId,
              buildChannelAccountSnapshot(latest).status,
            );
          }
        }
      }),

      startFeishuSetup: flow(function* () {
        const initRes = (yield feishuRegistrationRequest<{
          supported_auth_methods?: string[];
        }>({ baseUrl: FEISHU_AUTH_BASE_URL }, { action: "init" })) as {
          supported_auth_methods?: string[];
        };

        if (
          !Array.isArray(initRes.supported_auth_methods) ||
          !initRes.supported_auth_methods.includes("client_secret")
        ) {
          throw new Error("Current Feishu environment does not support client_secret bot setup");
        }

        const beginRes = (yield feishuRegistrationRequest<{
          device_code?: string;
          verification_uri_complete?: string;
          interval?: number;
          expire_in?: number;
        }>(
          { baseUrl: FEISHU_AUTH_BASE_URL },
          {
            action: "begin",
            archetype: "PersonalAgent",
            auth_method: "client_secret",
            request_user_info: "open_id",
          },
        )) as {
          device_code?: string;
          verification_uri_complete?: string;
          interval?: number;
          expire_in?: number;
        };

        if (!beginRes.device_code || !beginRes.verification_uri_complete) {
          throw new Error("Feishu setup did not return a QR authorization URL");
        }

        const verificationUrl = new URL(beginRes.verification_uri_complete);
        // Feishu's onboarding completion path expects the official CLI marker.
        // Changing this can create the bot in Feishu without completing device polling.
        verificationUrl.searchParams.set("from", "onboard");
        const sessionKey = randomUUID();
        const intervalMs = Math.max(2, beginRes.interval ?? 5) * 1000;
        const expiresAt = Date.now() + Math.max(60, beginRes.expire_in ?? 600) * 1000;

        self._feishuSetupSessions.set(sessionKey, {
          sessionKey,
          deviceCode: beginRes.device_code,
          verificationUrl: verificationUrl.toString(),
          expiresAt,
          intervalMs,
          baseUrl: FEISHU_AUTH_BASE_URL,
          domain: "feishu",
          domainSwitched: false,
        });
        log.info(
          `Feishu QR setup started: session=${sessionKey.slice(0, 8)} expiresInMs=${expiresAt - Date.now()} intervalMs=${intervalMs}`,
        );

        return {
          sessionKey,
          verificationUrl: verificationUrl.toString(),
          expiresAt,
          intervalMs,
        };
      }),

      pollFeishuSetup: flow(function* (sessionKey: string) {
        const session = self._feishuSetupSessions.get(sessionKey);
        if (!session) {
          log.info(
            `Feishu QR setup poll expired: session=${sessionKey.slice(0, 8)} reason=missing`,
          );
          return { status: "expired" as const, message: "Setup session not found or expired" };
        }
        if (Date.now() > session.expiresAt) {
          self._feishuSetupSessions.delete(sessionKey);
          log.info(
            `Feishu QR setup poll expired: session=${sessionKey.slice(0, 8)} reason=timeout`,
          );
          return { status: "expired" as const, message: "Setup session expired" };
        }

        const pollRes = (yield feishuRegistrationRequest<FeishuPollResponse>(session, {
          action: "poll",
          device_code: session.deviceCode,
        })) as FeishuPollResponse;

        if (pollRes.user_info?.tenant_brand === "lark" && !session.domainSwitched) {
          session.baseUrl = LARK_AUTH_BASE_URL;
          session.domain = "lark";
          session.domainSwitched = true;
          log.info(
            `Feishu QR setup tenant brand is lark; switching poll domain: session=${sessionKey.slice(0, 8)}`,
          );
          return { status: "pending" as const, intervalMs: session.intervalMs };
        }

        if (pollRes.client_id && pollRes.client_secret) {
          const openId =
            typeof pollRes.user_info?.open_id === "string" && pollRes.user_info.open_id.trim()
              ? pollRes.user_info.open_id.trim()
              : undefined;
          const persisted = (yield persistFeishuOfficialAccount({
            appId: pollRes.client_id,
            appSecret: pollRes.client_secret,
            domain: session.domain,
            ...(openId ? { openId } : {}),
          })) as Awaited<ReturnType<typeof persistFeishuOfficialAccount>>;
          self._feishuSetupSessions.delete(sessionKey);
          log.info(
            `Feishu QR setup connected: session=${sessionKey.slice(0, 8)} domain=${session.domain} openId=${openId ? "yes" : "no"}`,
          );
          if (persisted.callbackPermissionUrl) {
            return {
              status: "permission_required" as const,
              accountId: persisted.account.accountId,
              openId,
              domain: session.domain,
              permissionUrl: persisted.callbackPermissionUrl,
            };
          }
          return {
            status: "connected" as const,
            accountId: persisted.account.accountId,
            openId,
            domain: session.domain,
          };
        }

        if (!pollRes.error || pollRes.error === "authorization_pending") {
          log.info(
            `Feishu QR setup pending: session=${sessionKey.slice(0, 8)} keys=${Object.keys(pollRes).sort().join(",") || "none"}`,
          );
          return { status: "pending" as const, intervalMs: session.intervalMs };
        }
        if (pollRes.error === "slow_down") {
          session.intervalMs += 5_000;
          log.info(
            `Feishu QR setup slow_down: session=${sessionKey.slice(0, 8)} intervalMs=${session.intervalMs}`,
          );
          return { status: "pending" as const, intervalMs: session.intervalMs };
        }
        if (pollRes.error === "expired_token") {
          self._feishuSetupSessions.delete(sessionKey);
          log.info(`Feishu QR setup expired_token: session=${sessionKey.slice(0, 8)}`);
          return { status: "expired" as const, message: "Setup session expired" };
        }
        if (pollRes.error === "access_denied") {
          self._feishuSetupSessions.delete(sessionKey);
          log.info(`Feishu QR setup denied: session=${sessionKey.slice(0, 8)}`);
          return { status: "denied" as const, message: "Authorization was denied" };
        }

        self._feishuSetupSessions.delete(sessionKey);
        log.info(
          `Feishu QR setup failed: session=${sessionKey.slice(0, 8)} error=${pollRes.error || "unknown"}`,
        );
        return {
          status: "error" as const,
          message: pollRes.error_description || pollRes.error || "Feishu setup failed",
        };
      }),

      // -----------------------------------------------------------------------
      // QR Login (WeChat)
      // -----------------------------------------------------------------------

      /** Start WeChat QR login. Caller must provide a ready RPC client. */
      startQrLogin: flow(function* (rpcClient: GatewayRpcClient, accountId?: string) {
        return (yield rpcClient.request(RIVONCLAW_WEIXIN_LOGIN_START, { accountId })) as {
          connected?: boolean;
          qrDataUrl?: string;
          message: string;
          accountId?: string;
          sessionKey?: string;
          userId?: string;
        };
      }),

      /** Wait for WeChat QR login scan. Long-poll -- caller must provide a ready RPC client. */
      waitQrLogin: flow(function* (
        rpcClient: GatewayRpcClient,
        accountId?: string,
        timeoutMs?: number,
        sessionKey?: string,
      ) {
        const { storage, stateDir } = getEnv();
        const serverPollMs = timeoutMs ?? 60_000;
        const rpcTimeoutMs = serverPollMs + 15_000;
        const result = (yield rpcClient.request(
          RIVONCLAW_WEIXIN_LOGIN_WAIT,
          { accountId, timeoutMs, sessionKey },
          rpcTimeoutMs,
        )) as { connected: boolean; message: string; accountId?: string; userId?: string };

        if (isWeixinAlreadyConnectedQrResult(result)) {
          const existingAccounts = storage.channelAccounts.list(WEIXIN_CHANNEL_ID);
          if (existingAccounts.length === 1) {
            const existingAccountId = normalizeWeixinAccountId(existingAccounts[0]!.accountId);
            log.info(
              `WeChat QR login returned already-connected; treating ${existingAccountId} as existing account`,
            );
            refreshWeixinContextTokenStatus(existingAccountId);
            return {
              ...result,
              connected: true,
              accountId: existingAccountId,
              accountName: existingAccountId,
              accountStatus: "existing",
            };
          }
          log.warn(
            `WeChat QR login returned already-connected but could not resolve a unique account ` +
              `(count=${existingAccounts.length})`,
          );
        }

        if (!result.connected || !result.accountId) return result;

        const canonicalAccountId = normalizeWeixinAccountId(result.accountId);
        const accountStatus = storage.channelAccounts.get(WEIXIN_CHANNEL_ID, canonicalAccountId)
          ? "existing"
          : "created";

        const userId =
          typeof result.userId === "string" && result.userId.trim()
            ? result.userId.trim()
            : yield readWeixinAccountUserId(stateDir, canonicalAccountId);

        const weixinAccounts = storage.channelAccounts.list(WEIXIN_CHANNEL_ID);
        let staleAccountIds: string[] = [];
        let replacementAccountName: string | undefined;

        if (userId) {
          yield addAllowFromEntry(WEIXIN_CHANNEL_ID, canonicalAccountId, userId);

          const indexedAccountIds: Set<string> = yield readIndexedWeixinAccountIds(stateDir);
          const accountFileExists = new Set<string>();
          const accountUserIds = new Map<string, string | undefined>();

          for (const account of weixinAccounts) {
            const existingAccountId = normalizeWeixinAccountId(account.accountId);
            const existingUserId: string | undefined = yield readWeixinAccountUserId(
              stateDir,
              existingAccountId,
            );
            accountUserIds.set(existingAccountId, existingUserId);
            if (yield hasWeixinAccountFile(stateDir, existingAccountId)) {
              accountFileExists.add(existingAccountId);
            }
          }

          staleAccountIds = selectStaleWeixinAccountIdsForLogin({
            accounts: weixinAccounts,
            currentAccountId: canonicalAccountId,
            userId,
            accountUserIds,
            indexedAccountIds,
            accountFileExists,
          });
          replacementAccountName = selectWeixinReplacementAccountName({
            accounts: weixinAccounts,
            currentAccountId: canonicalAccountId,
            staleAccountIds,
          });
        }

        for (const staleAccountId of staleAccountIds) {
          yield mergeAccountAllowFromList(WEIXIN_CHANNEL_ID, staleAccountId, canonicalAccountId);
          void removeAccountById(WEIXIN_CHANNEL_ID, staleAccountId, { writeConfig: false }).catch(
            (error: unknown) => {
              log.warn(`Could not remove state files of stale WeChat account ${staleAccountId}:`, error);
            },
          );
        }

        if (staleAccountIds.length > 0) {
          log.info(
            `Merged duplicate WeChat account(s) for userId=${userId}: ` +
              `${staleAccountIds.join(", ")} -> ${canonicalAccountId}`,
          );
        }

        const accountName = replacementAccountName ?? canonicalAccountId;
        upsertAccountState({
          channelId: WEIXIN_CHANNEL_ID,
          accountId: canonicalAccountId,
          name: accountName,
          config: {},
          writeConfig: false,
        });
        loadWeixinContextTokens(canonicalAccountId);
        writeChannelAccountsSnapshot(WEIXIN_CHANNEL_ID);

        return {
          ...result,
          accountId: canonicalAccountId,
          ...(userId ? { userId } : {}),
          accountName,
          accountStatus,
        };
      }),
    };
  });

export type ChannelManagerInstance = Instance<typeof ChannelManagerModel>;
