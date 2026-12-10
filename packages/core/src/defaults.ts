/**
 * Centralized default configuration values.
 *
 * Fork maintainers: edit this file to customize defaults for your deployment.
 * All values are re-exported by their original modules for backward compatibility.
 */
export const DEFAULTS = {
  ports: {
    gateway: 0,
    panel: 0,
    proxyRouter: 0,
    panelDev: 5180,
    /** Fixed port for the panel server in dev mode, so Vite's proxy target is stable. */
    panelDevBackend: 3210,
    cdpOffset: 12,
  },

  gateway: {
    initialBackoffMs: 1_000,
    maxBackoffMs: 30_000,
    healthyThresholdMs: 60_000,
    startupGraceMs: 15_000,
  },

  proxyNetwork: {
    maxRetries: 3,
    retryBaseDelayMs: 500,
  },

  logger: {
    maxFileSizeBytes: 5 * 1024 * 1024, // 5 MB
  },

  stt: {
    defaultProvider: "groq" as const,
    defaultEnabled: false,
  },

  desktop: {
    updateMarkerMaxAgeMs: 5 * 60 * 1_000,
    // Allow Gateway's 30s orderly-stop watchdog to finish before Electron exits.
    shutdownTimeoutMs: 45_000,
    heartbeatIntervalMs: 10_000,
    heartbeatStaleMs: 30_000,
    probeTimeoutMs: 2_000,
    fetchTimeoutMs: 5_000,
    doctorTimeoutMs: 60_000,
    channelProbeTimeoutMs: 8_000,
    channelClientTimeoutMs: 25_000,
    agentReplyTimeoutMs: 60_000,
  },

  depsProvisioner: {
    execTimeoutMs: 5_000,
    installTimeoutMs: 5 * 60_000,
  },

  currency: {
    cnyUsd: 7.0,
  },

  gatewayConfig: {
    sessionResetMode: "idle" as const,
    sessionResetIdleMinutes: 1_576_800, // 3 years
    sessionMaintenanceMode: "enforce" as const,
    sessionMaintenancePruneAfter: "1095d",
    sessionMaintenanceMaxEntries: 10_000,
    sessionMaintenanceRotateBytes: undefined as string | undefined,
    sessionMaintenanceMaxDiskBytes: undefined as string | undefined,
    toolsProfile: "full" as const,
    sessionToolsVisibility: "tree" as const,
    agentToAgentEnabled: false,
    swarmEnabled: false,
    subagentMaxSpawnDepth: 1,
    execHost: "gateway" as const,
    execSecurity: "full" as const,
    defaultBrowserCdpPort: 9222,
    audioMaxBytes: 25 * 1024 * 1024, // 25 MB
    audioTimeoutSeconds: 300, // 5 min
    compactionNotifyUser: false,
  },

  settings: {
    browserMode: "standalone" as const,
    collapseMessages: true,
    showAgentEvents: false,
    preserveToolEvents: false,
    tutorialEnabled: true,
    showAgentName: false,
  },

  chat: {
    compressMaxDimension: 1280,
    compressTargetBytes: 300 * 1024, // 300 KB
    compressInitialQuality: 0.85,
    compressMinQuality: 0.4,
    initialVisibleMessages: 50,
    fetchBatch: 200,
    sessionRefreshDebounceMs: 2_000,
    maxCachedSessions: 20,
    maxImageAttachmentBytes: 5 * 1_000 * 1_000, // 5 MB
  },

  cron: {
    defaultIntervalValue: 60,
    defaultIntervalUnit: "minutes" as const,
  },

  pagination: {
    skills: 12,
    cronHistory: 20,
  },

  polling: {
    usageRefreshMs: 60_000,
    channelProbeClientTimeoutMs: 25_000,
  },

  // ---------------------------------------------------------------------------
  // Domains & URLs — single source of truth for all external endpoints.
  // Fork maintainers: change these to point at your own infrastructure.
  // ---------------------------------------------------------------------------

  /** First-party service domains (no protocol — composed by endpoints.ts). */
  domains: {
    api: "api.rivonclaw.com",
    apiCn: "api.zhuazhuaai.cn",
    web: "www.rivonclaw.com",
    webCn: "www.tkjiang.cn",
    updater: "www.rivonclaw.com",
    updaterCn: "www.tkjiang.cn",
    staging: "stg.rivonclaw.com",
    stagingCn: "stg.zhuazhuaai.cn",
    apiStaging: "api-stg.rivonclaw.com",
    apiStagingCn: "api-stg.zhuazhuaai.cn",
    telemetry: "t.rivonclaw.com",
    telemetryCn: "t.zhuazhuaai.cn",
    csRelay: "relay.rivonclaw.com",
    csRelayCn: "relay.zhuazhuaai.cn",
    /** The host first-party objects are read from (public objects and signed URLs). */
    objectStorage: "files.tkcopilot.com",
    /** The host object URLs carried before 2026-12-04; it still serves the same objects. */
    objectStorageLegacy: "minio.rivonclaw.com",
    objectStorageCn: "minio.zhuazhuaai.cn",
    /** Serves TikTok CDN images under `/<source host>/<path>`: a 302 to the source overseas, a cached copy in mainland China. */
    tkMedia: "tk-media.tkcopilot.com",
  },

  /** Third-party channel API hosts. */
  channels: {
    telegram: "api.telegram.org",
    feishu: "open.feishu.cn",
    lark: "open.larksuite.com",
    line: "api.line.me",
    wecom: "qyapi.weixin.qq.com",
    weixinIlink: "ilinkai.weixin.qq.com",
    weixinLiteapp: "liteapp.weixin.qq.com",
  },

  /** Third-party provider API hosts. */
  providers: {
    anthropic: "api.anthropic.com",
  },

  /** Local model server defaults. */
  ollama: {
    host: "localhost",
    port: 11434,
  },

  /** External installer / setup script URLs. */
  installers: {
    homebrew: "https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh",
    uvUnix: "https://astral.sh/uv/install.sh",
    uvWindows: "https://astral.sh/uv/install.ps1",
    winget: "https://aka.ms/getwinget",
  },

  /** URL used to detect whether Google is reachable (GFW probe). */
  gfwProbeUrl: "https://www.google.com/generate_204",

  /** Desktop panel-server API paths. */
  api: {
    /** Cloud GraphQL proxy path (relative, no host). */
    cloudGraphql: "/api/cloud/graphql",
    /** Cloud REST proxy prefix — strip "/cloud" to derive backend path. */
    cloudRestPrefix: "/api/cloud/",
  },
};
