import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync, existsSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import {
  resolveOpenClawStateDir,
  resolveOpenClawConfigPath,
  readExistingConfig,
  writeGatewayConfig,
  ensureGatewayConfig,
  generateGatewayToken,
  buildExtraProviderConfigs,
  assertValidOpenClawConfig,
  writeOpenClawConfigAtomically,
  resolveChannelOwnerAgentId,
  readChannelOwnerAgentId,
  DEFAULT_GATEWAY_PORT,
} from "./config-writer.js";
import { OpenClawSchema } from "../generated/openclaw-schema.js";

describe("config-writer", () => {
  let tmpDir: string;

  beforeEach(() => {
    tmpDir = mkdtempSync(join(tmpdir(), "rivonclaw-config-test-"));
  });

  afterEach(() => {
    rmSync(tmpDir, { recursive: true, force: true });
  });

  describe("atomic config persistence", () => {
    it("keeps the previous config as last-known-good before replacement", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeOpenClawConfigAtomically(configPath, { gateway: { port: 18789 } });
      writeOpenClawConfigAtomically(configPath, { gateway: { port: 18790 } });

      expect(JSON.parse(readFileSync(configPath, "utf8"))).toMatchObject({
        gateway: { port: 18790 },
      });
      expect(JSON.parse(readFileSync(`${configPath}.last-known-good`, "utf8"))).toMatchObject({
        gateway: { port: 18789 },
      });
    });

    it("does not replace a validated backup with a malformed current file", () => {
      const configPath = join(tmpDir, "openclaw.json");
      const backupPath = `${configPath}.last-known-good`;
      writeFileSync(backupPath, JSON.stringify({ gateway: { port: 18788 } }));
      writeFileSync(configPath, "{not-json");

      writeOpenClawConfigAtomically(configPath, { gateway: { port: 18790 } });

      expect(JSON.parse(readFileSync(configPath, "utf8"))).toMatchObject({
        gateway: { port: 18790 },
      });
      expect(JSON.parse(readFileSync(backupPath, "utf8"))).toMatchObject({
        gateway: { port: 18788 },
      });
    });

    it("rejects invalid provider transports before callers replace the file", () => {
      expect(() =>
        assertValidOpenClawConfig({
          models: {
            providers: {
              openai: {
                baseUrl: "https://api.openai.com/v1",
                api: "not-a-real-transport",
                models: [],
              },
            },
          },
        }),
      ).toThrow("Invalid OpenClaw config");
    });
  });

  describe("resolveOpenClawStateDir", () => {
    it("returns OPENCLAW_STATE_DIR when set", () => {
      const result = resolveOpenClawStateDir({ OPENCLAW_STATE_DIR: "/custom/dir" });
      expect(result).toBe("/custom/dir");
    });

    it("trims whitespace from OPENCLAW_STATE_DIR", () => {
      const result = resolveOpenClawStateDir({ OPENCLAW_STATE_DIR: "  /custom/dir  " });
      expect(result).toBe("/custom/dir");
    });

    it("falls back to ~/.rivonclaw/openclaw when env var is empty", () => {
      const result = resolveOpenClawStateDir({ OPENCLAW_STATE_DIR: "" });
      expect(result).toContain(".rivonclaw");
    });

    it("falls back to ~/.rivonclaw/openclaw when env var is undefined", () => {
      const result = resolveOpenClawStateDir({});
      expect(result).toContain(".rivonclaw");
    });
  });

  describe("resolveOpenClawConfigPath", () => {
    it("returns OPENCLAW_CONFIG_PATH when set", () => {
      const result = resolveOpenClawConfigPath({
        OPENCLAW_CONFIG_PATH: "/custom/config.json",
      });
      expect(result).toBe("/custom/config.json");
    });

    it("trims whitespace from OPENCLAW_CONFIG_PATH", () => {
      const result = resolveOpenClawConfigPath({
        OPENCLAW_CONFIG_PATH: "  /custom/config.json  ",
      });
      expect(result).toBe("/custom/config.json");
    });

    it("falls back to stateDir/openclaw.json when config path is not set", () => {
      const result = resolveOpenClawConfigPath({
        OPENCLAW_STATE_DIR: "/my/state",
      });
      expect(result).toBe(join("/my/state", "openclaw.json"));
    });

    it("uses default state dir when neither env var is set", () => {
      const result = resolveOpenClawConfigPath({});
      expect(result).toContain(".rivonclaw");
      expect(result.endsWith("openclaw.json")).toBe(true);
    });
  });

  describe("readExistingConfig", () => {
    it("returns parsed JSON when file exists", () => {
      const configPath = join(tmpDir, "config.json");
      writeFileSync(configPath, JSON.stringify({ foo: "bar" }));
      const result = readExistingConfig(configPath);
      expect(result).toEqual({ foo: "bar" });
    });

    it("returns empty object when file does not exist", () => {
      const result = readExistingConfig(join(tmpDir, "nonexistent.json"));
      expect(result).toEqual({});
    });

    it("returns empty object when file contains invalid JSON", () => {
      const configPath = join(tmpDir, "bad.json");
      writeFileSync(configPath, "not json {{{");
      const result = readExistingConfig(configPath);
      expect(result).toEqual({});
    });
  });

  describe("writeGatewayConfig", () => {
    it("creates config file with gateway port", () => {
      const configPath = join(tmpDir, "openclaw.json");
      const result = writeGatewayConfig({
        configPath,
        gatewayPort: 18789,
      });

      expect(result).toBe(configPath);
      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.gateway.port).toBe(18789);
      expect(config.gateway.reload.mode).toBe("hybrid");
    });

    it("creates config file with plugins object (extensions dir auto-added)", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeGatewayConfig({
        configPath,
        plugins: {},
      });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      // The extensions dir is always auto-added when the plugins block is entered
      expect(config.plugins.load.paths).toBeDefined();
      expect(config.plugins.load.paths.length).toBeGreaterThanOrEqual(1);
      expect(config.plugins.load.paths.some((p: string) => p.endsWith("extensions"))).toBe(true);
    });

    it("creates config file with plugin entries", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeGatewayConfig({
        configPath,
        plugins: { entries: { "my-plugin": { enabled: true } } },
      });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.plugins.entries).toEqual({
        codex: { config: { codexDynamicToolsLoading: "direct" } },
        "memory-core": { config: { dreaming: { enabled: false } } },
        "my-plugin": { enabled: true },
      });
    });

    it("keeps Codex dynamic tools directly callable", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeFileSync(
        configPath,
        JSON.stringify({
          plugins: {
            entries: {
              codex: {
                enabled: true,
                config: {
                  codexDynamicToolsLoading: "searchable",
                  sessionCatalog: { enabled: false },
                },
              },
            },
          },
        }),
      );

      writeGatewayConfig({ configPath });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.plugins.entries.codex).toEqual({
        enabled: true,
        config: {
          codexDynamicToolsLoading: "direct",
          sessionCatalog: { enabled: false },
        },
      });
    });

    it("removes stale optional provider deny IDs while preserving provider entries", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeFileSync(
        configPath,
        JSON.stringify({
          plugins: {
            deny: ["amazon-bedrock", "github-copilot", "kimi", "moonshot"],
            entries: {
              deepseek: { enabled: true },
            },
          },
        }),
      );

      writeGatewayConfig({ configPath, plugins: {} });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.plugins.deny).not.toContain("moonshot");
      expect(config.plugins.deny).not.toContain("amazon-bedrock");
      expect(config.plugins.deny).not.toContain("github-copilot");
      expect(config.plugins.deny).not.toContain("kimi");
      expect(config.plugins.entries.deepseek).toEqual({ enabled: true });
    });

    it("writes plugin tool additions through tools.alsoAllow", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeGatewayConfig({
        configPath,
        toolAlsoAllowlist: ["group:plugins"],
      });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.tools.profile).toBe("full");
      expect(config.tools.alsoAllow).toEqual(["group:plugins"]);
      expect(config.tools.allow).toBeUndefined();
    });

    it("keeps explicit toolAllowlist on tools.allow", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeGatewayConfig({
        configPath,
        toolAllowlist: ["ecom_list_shops"],
        toolAlsoAllowlist: ["group:plugins"],
      });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.tools.allow).toEqual(["ecom_list_shops"]);
      expect(config.tools.alsoAllow).toBeUndefined();
    });

    it("forces stale sandbox mode off", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeFileSync(
        configPath,
        JSON.stringify({
          agents: {
            defaults: {
              sandbox: {
                mode: "all",
                workspaceAccess: "rw",
              },
            },
          },
        }),
      );

      writeGatewayConfig({ configPath, gatewayPort: 18789 });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.agents.defaults.sandbox.mode).toBe("off");
      expect(config.agents.defaults.sandbox.workspaceAccess).toBe("rw");
    });

    it("writes web search API keys into provider plugin config", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeFileSync(
        configPath,
        JSON.stringify({
          tools: {
            web: {
              search: {
                enabled: true,
                provider: "brave",
                apiKey: "legacy-brave-key",
                grok: { apiKey: "legacy-xai-key" },
              },
            },
          },
          plugins: {
            deny: ["xai"],
          },
        }),
      );

      writeGatewayConfig({
        configPath,
        plugins: {
          allow: ["rivonclaw-event-bridge"],
          entries: {
            "rivonclaw-event-bridge": {
              enabled: true,
              hooks: { allowConversationAccess: true },
            },
          },
        },
        webSearch: {
          enabled: true,
          provider: "grok",
          apiKeyEnvVar: "RIVONCLAW_WS_GROK_APIKEY",
        },
      });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.tools.web.search).toEqual({ enabled: true, provider: "grok" });
      expect(config.plugins.entries.xai).toEqual({
        enabled: true,
        config: {
          webSearch: {
            apiKey: "${RIVONCLAW_WS_GROK_APIKEY}",
          },
        },
      });
      expect(config.plugins.allow).toContain("xai");
      expect(config.plugins.deny).not.toContain("xai");
      expect(config.plugins.entries["rivonclaw-event-bridge"].hooks).toEqual({
        allowConversationAccess: true,
      });
    });

    it("removes stale optional secret references when their features cannot use a key", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeFileSync(
        configPath,
        JSON.stringify({
          agents: {
            defaults: {
              memorySearch: {
                enabled: true,
                provider: "gemini",
                remote: { apiKey: "${RIVONCLAW_EMB_GEMINI_APIKEY}" },
              },
            },
          },
          plugins: {
            entries: {
              brave: {
                enabled: true,
                config: {
                  webSearch: { apiKey: "${RIVONCLAW_WS_BRAVE_APIKEY}" },
                },
              },
            },
          },
        }),
      );

      writeGatewayConfig({
        configPath,
        webSearch: { enabled: false, provider: "brave" },
        embedding: { enabled: true, provider: "gemini" },
      });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.plugins.entries.brave.config.webSearch.apiKey).toBeUndefined();
      expect(config.plugins.allow).toContain("google");
      expect(config.memory.search.remote).toBeUndefined();
      expect(config.agents.defaults.memorySearch).toBeUndefined();
      expect(JSON.stringify(config)).not.toContain("RIVONCLAW_EMB_GEMINI_APIKEY");
      expect(JSON.stringify(config)).not.toContain("RIVONCLAW_WS_BRAVE_APIKEY");
    });

    it.each([
      ["openai", "openai"],
      ["gemini", "google"],
      ["voyage", "voyage"],
      ["mistral", "mistral"],
      ["ollama", "ollama"],
    ] as const)("allows the %s embedding provider plugin", (provider, pluginId) => {
      const configPath = join(tmpDir, "openclaw.json");

      writeGatewayConfig({
        configPath,
        plugins: { allow: ["memory-core"] },
        embedding: { enabled: true, provider },
      });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.plugins.allow).toContain(pluginId);
      expect(config.plugins.deny).not.toContain(pluginId);
    });

    it("does not allow an embedding provider plugin when embedding is disabled", () => {
      const configPath = join(tmpDir, "openclaw.json");

      writeGatewayConfig({
        configPath,
        plugins: { allow: ["memory-core"] },
        embedding: { enabled: false, provider: "gemini" },
      });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.plugins.allow).not.toContain("google");
    });

    it("marks the WeChat QR bootstrap channel as managed", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeGatewayConfig({ configPath });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.channels["openclaw-weixin"]).toEqual({ managed: true });
    });

    it("replaces managed channel accounts from the SQLite snapshot", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeFileSync(
        configPath,
        JSON.stringify({
          channels: {
            "openclaw-weixin": {
              managed: true,
              accounts: {
                "old-account-im-bot": { name: "old", userId: "old-user@im.wechat" },
                "current-account-im-bot": { name: "stale", userId: "stale-user@im.wechat" },
              },
            },
            feishu: { managed: true },
          },
        }),
      );

      writeGatewayConfig({
        configPath,
        channelAccounts: [
          {
            channelId: "openclaw-weixin",
            accountId: "current-account-im-bot",
            config: { name: "fresh", userId: "fresh-user@im.wechat" },
          },
        ],
      });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.channels["openclaw-weixin"].accounts).toEqual({
        "current-account-im-bot": { name: "fresh", userId: "fresh-user@im.wechat" },
      });
      expect(config.channels["openclaw-weixin"].managed).toBe(true);
      expect(config.channels.feishu).toEqual({ managed: true });
    });

    it("sets a non-support Telegram account as default in multi-account snapshots", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeFileSync(
        configPath,
        JSON.stringify({
          channels: {
            telegram: {
              defaultAccount: "rivonclaw-support",
            },
          },
        }),
      );

      writeGatewayConfig({
        configPath,
        channelAccounts: [
          {
            channelId: "telegram",
            accountId: "rivonclaw-support",
            config: { name: "RivonClaw Support" },
          },
          {
            channelId: "telegram",
            accountId: "acct_mnu9pene",
            config: { botToken: "user-token" },
          },
        ],
      });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.channels.telegram.defaultAccount).toBe("acct_mnu9pene");
      expect(config.channels.telegram.accounts["rivonclaw-support"].name).toBe("RivonClaw Support");
      expect(config.channels.telegram.accounts.acct_mnu9pene.botToken).toBe("user-token");
    });

    it("creates config file with extra skill dirs", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeGatewayConfig({
        configPath,
        extraSkillDirs: ["/skills/dir1"],
      });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.skills.load.extraDirs).toEqual(["/skills/dir1"]);
    });

    it("writes all fields together", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeGatewayConfig({
        configPath,
        gatewayPort: 9999,
        plugins: { entries: { p1: {} } },
        extraSkillDirs: ["/s1"],
      });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.gateway.port).toBe(9999);
      expect(config.plugins.entries).toEqual({
        codex: { config: { codexDynamicToolsLoading: "direct" } },
        "memory-core": { config: { dreaming: { enabled: false } } },
        p1: {},
      });
      expect(config.skills.load.extraDirs).toEqual(["/s1"]);
    });

    it("creates parent directories if they do not exist", () => {
      const configPath = join(tmpDir, "nested", "deep", "openclaw.json");
      writeGatewayConfig({
        configPath,
        gatewayPort: 18789,
      });

      expect(existsSync(configPath)).toBe(true);
    });

    it("preserves existing recognised fields when merging", () => {
      const configPath = join(tmpDir, "openclaw.json");
      // Pre-populate with user config (using keys the schema recognises)
      writeFileSync(
        configPath,
        JSON.stringify({
          logging: { level: "debug" },
          gateway: { port: 1234, mode: "local" },
          ui: { seamColor: "#ff0000" },
        }),
      );

      writeGatewayConfig({
        configPath,
        gatewayPort: 18789,
        plugins: {},
      });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      // RivonClaw-managed fields are updated
      expect(config.gateway.port).toBe(18789);
      // plugins gets extensions dir auto-added
      expect(config.plugins.load.paths.some((p: string) => p.endsWith("extensions"))).toBe(true);
      // Known user fields are preserved
      expect(config.logging).toEqual({ level: "debug" });
      expect(config.ui).toEqual({ seamColor: "#ff0000" });
      expect(config.gateway.mode).toBe("local");
    });

    it("preserves existing skills fields when adding extraDirs", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeFileSync(
        configPath,
        JSON.stringify({
          skills: {
            allowBundled: ["web-search"],
            load: {
              watch: true,
            },
          },
        }),
      );

      writeGatewayConfig({
        configPath,
        extraSkillDirs: ["/new/dir"],
      });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.skills.allowBundled).toEqual(["web-search"]);
      expect(config.skills.load.watch).toBe(true);
      expect(config.skills.load.extraDirs).toEqual(["/new/dir"]);
    });

    it("does not touch omitted fields", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeFileSync(
        configPath,
        JSON.stringify({
          gateway: { port: 1234 },
          plugins: { load: { paths: ["/old-plugin"] } },
        }),
      );

      // Only update port, do not pass plugins
      writeGatewayConfig({
        configPath,
        gatewayPort: 5678,
      });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.gateway.port).toBe(5678);
      // plugins was not passed, so existing load paths should be preserved
      expect(config.plugins.load.paths).toContain("/old-plugin");
    });

    it("is idempotent - calling twice produces same result", () => {
      const configPath = join(tmpDir, "openclaw.json");
      const opts = {
        configPath,
        gatewayPort: 18789,
        plugins: {} as Record<string, unknown>,
        extraSkillDirs: [] as string[],
      };

      writeGatewayConfig(opts);
      const first = readFileSync(configPath, "utf-8");

      writeGatewayConfig(opts);
      const second = readFileSync(configPath, "utf-8");

      expect(first).toBe(second);
    });

    it("writes valid JSON with trailing newline", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeGatewayConfig({
        configPath,
        gatewayPort: 18789,
      });

      const raw = readFileSync(configPath, "utf-8");
      expect(raw.endsWith("\n")).toBe(true);
      expect(() => JSON.parse(raw)).not.toThrow();
    });

    it("writes controlUi.root and enabled=true when controlUiRoot is provided", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeGatewayConfig({
        configPath,
        gatewayPort: 18789,
        controlUiRoot: "/vendor/openclaw/dist/control-ui",
      });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.gateway.controlUi.enabled).toBe(true);
      expect(config.gateway.controlUi.root).toBe("/vendor/openclaw/dist/control-ui");
      expect(config.gateway.controlUi.dangerouslyDisableDeviceAuth).toBeUndefined();
    });

    it("disables controlUi when controlUiRoot is not provided", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeGatewayConfig({
        configPath,
        gatewayPort: 18789,
      });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.gateway.controlUi.enabled).toBe(false);
      expect(config.gateway.controlUi.dangerouslyDisableDeviceAuth).toBeUndefined();
      expect(config.gateway.controlUi.root).toBeUndefined();
    });
  });

  describe("writeGatewayConfig - unknown key sanitisation", () => {
    it("strips unknown top-level keys from existing config", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeFileSync(
        configPath,
        JSON.stringify({
          history: { entries: [1, 2, 3] },
          gateway: { port: 1234 },
          randomJunk: true,
        }),
      );

      writeGatewayConfig({ configPath, gatewayPort: 18789 });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.gateway.port).toBe(18789);
      expect(config.history).toBeUndefined();
      expect(config.randomJunk).toBeUndefined();
    });

    it("preserves all known top-level keys", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeFileSync(
        configPath,
        JSON.stringify({
          $schema: "https://example.com/schema.json",
          meta: { lastTouchedVersion: "1.0" },
          logging: { level: "debug" },
          ui: { seamColor: "#aabbcc" },
          memory: { citations: "auto" },
        }),
      );

      writeGatewayConfig({ configPath, gatewayPort: 18789 });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.$schema).toBe("https://example.com/schema.json");
      expect(config.meta).toEqual({ lastTouchedVersion: "1.0" });
      expect(config.logging).toEqual({ level: "debug" });
      expect(config.ui).toEqual({ seamColor: "#aabbcc" });
      expect(config.memory).toEqual({ citations: "auto" });
    });

    it("sanitisation is idempotent", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeFileSync(configPath, JSON.stringify({ history: true, gateway: { port: 1234 } }));

      writeGatewayConfig({ configPath, gatewayPort: 18789 });
      const first = readFileSync(configPath, "utf-8");

      writeGatewayConfig({ configPath, gatewayPort: 18789 });
      const second = readFileSync(configPath, "utf-8");

      expect(first).toBe(second);
    });
  });

  describe("writeGatewayConfig - defaultModel", () => {
    it("writes agents.defaults.model.primary with provider/modelId", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeGatewayConfig({
        configPath,
        defaultModel: { provider: "deepseek", modelId: "deepseek-chat" },
      });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.agents.defaults.model.primary).toBe("deepseek/deepseek-chat");
    });

    it("writes Codex subscription models under OpenClaw's unified openai provider", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeGatewayConfig({
        configPath,
        defaultModel: { provider: "openai-codex", modelId: "gpt-5.5" },
      });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.agents.defaults.model.primary).toBe("openai/gpt-5.5");
    });

    it("preserves existing agents fields when updating default model", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeFileSync(
        configPath,
        JSON.stringify({
          agents: {
            defaults: {
              model: { primary: "openai/gpt-4o", fallbacks: ["deepseek/deepseek-chat"] },
            },
          },
        }),
      );

      writeGatewayConfig({
        configPath,
        defaultModel: { provider: "anthropic", modelId: "claude-sonnet-4-20250514" },
      });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.agents.defaults.model.primary).toBe("anthropic/claude-sonnet-4-20250514");
      expect(config.agents.defaults.model.fallbacks).toEqual(["deepseek/deepseek-chat"]);
    });

    it("writes defaultModel alongside other fields", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeGatewayConfig({
        configPath,
        gatewayPort: 9999,
        defaultModel: { provider: "openai", modelId: "gpt-4o" },
        plugins: { entries: { p1: {} } },
      });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.gateway.port).toBe(9999);
      expect(config.agents.defaults.model.primary).toBe("openai/gpt-4o");
      expect(config.plugins.entries).toEqual({
        codex: { config: { codexDynamicToolsLoading: "direct" } },
        "memory-core": { config: { dreaming: { enabled: false } } },
        p1: {},
      });
    });

    it("does not touch agents when defaultModel is omitted", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeFileSync(
        configPath,
        JSON.stringify({
          agents: { defaults: { model: { primary: "openai/gpt-4o" } } },
        }),
      );

      writeGatewayConfig({
        configPath,
        gatewayPort: 5678,
      });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.agents.defaults.model.primary).toBe("openai/gpt-4o");
    });

    it("clears agents.defaults.model.primary when defaultModel is null", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeFileSync(
        configPath,
        JSON.stringify({
          agents: {
            defaults: {
              model: { primary: "deepseek/deepseek-chat", fallbacks: ["openai/gpt-4o"] },
            },
          },
        }),
      );

      writeGatewayConfig({
        configPath,
        defaultModel: null,
      });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.agents.defaults.model.primary).toBeUndefined();
      expect(config.agents.defaults.model.fallbacks).toEqual(["openai/gpt-4o"]);
    });
  });

  describe("writeGatewayConfig - managed agents", () => {
    it("upserts managed agents and migrates the fleet to explicit ownership", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeFileSync(
        configPath,
        JSON.stringify({
          agents: {
            list: [
              { id: "main", name: "Primary" },
              { id: "custom", default: true, workspace: "/custom" },
            ],
          },
        }),
      );

      const managedAgents = [
        { id: "main" },
        {
          id: "customer-service",
          workspace: "/state/workspace-customer-service",
          contextTokens: 100_000,
          thinkingDefault: "off" as const,
          reasoningDefault: "off" as const,
        },
        {
          id: "affiliate",
          workspace: "/state/workspace-affiliate",
          skills: ["affiliate-workflow"],
          tools: {
            deny: ["write", "edit", "exec"],
            fs: { workspaceOnly: true },
          },
        },
      ];
      writeGatewayConfig({ configPath, managedAgents });
      writeGatewayConfig({ configPath, managedAgents });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.agents.ownership).toBe("explicit");
      expect(config.agents.defaults.systemAgent).toEqual({ agentId: "main" });
      expect(config.agents.entries).toEqual({
        main: { name: "Primary" },
        custom: { workspace: "/custom" },
        "customer-service": {
          workspace: "/state/workspace-customer-service",
          thinkingDefault: "off",
          reasoningDefault: "off",
        },
        affiliate: {
          workspace: "/state/workspace-affiliate",
          skills: ["affiliate-workflow"],
          tools: {
            deny: ["write", "edit", "exec"],
            fs: { workspaceOnly: true },
          },
        },
      });
      expect(config.agents.list).toBeUndefined();
    });

    it("removes a previously managed per-agent context cap", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeFileSync(
        configPath,
        JSON.stringify({
          agents: {
            list: [
              {
                id: "customer-service",
                contextTokens: 100_000,
                thinkingDefault: "off",
              },
            ],
          },
        }),
      );

      writeGatewayConfig({
        configPath,
        managedAgents: [
          {
            id: "customer-service",
            contextTokens: null,
            thinkingDefault: "low",
            reasoningDefault: "off",
          },
        ],
      });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.agents.entries).toEqual({
        "customer-service": {
          thinkingDefault: "low",
          reasoningDefault: "off",
        },
      });
      expect(config.agents.list).toBeUndefined();
    });
  });

  describe("writeGatewayConfig - closeout build (no channels, no scheduler)", () => {
    const installedConfig = {
      channels: {
        "openclaw-weixin": { managed: true, accounts: { "a-im-bot": { name: "shop" } } },
        feishu: { accounts: { default: { appId: "cli_a", appSecret: "s" } } },
        telegram: { accounts: { support: { botToken: "1:A" } } },
      },
      plugins: {
        entries: {
          "openclaw-weixin": { enabled: true },
          feishu: { enabled: true },
          telegram: { enabled: true },
          "rivonclaw-cs": { enabled: true },
        },
      },
    };

    it("drops every installed channel and disables its plugin, whatever the caller still lists", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeFileSync(configPath, JSON.stringify(installedConfig));

      writeGatewayConfig({
        configPath,
        omitChannels: true,
        plugins: { entries: { feishu: { enabled: true } } },
        channelAccounts: [
          { channelId: "feishu", accountId: "default", config: { appId: "cli_a", appSecret: "s" } },
        ],
        managedAgents: [{ id: "main" }, { id: "customer-service" }],
      });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.channels).toBeUndefined();
      expect(config.plugins.entries["openclaw-weixin"].enabled).toBe(false);
      expect(config.plugins.entries.feishu.enabled).toBe(false);
      expect(config.plugins.entries.telegram.enabled).toBe(false);
      // only channel plugins are touched
      expect(config.plugins.entries["rivonclaw-cs"].enabled).toBe(true);
      // no channel left, so no wildcard binding is added
      expect(config.bindings ?? []).toEqual([]);
    });

    it("does not write the WeChat bootstrap marker a channel-serving build always writes, and turns the bundled WeChat plugin off even on a fresh install", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeGatewayConfig({ configPath, omitChannels: true });
      const fresh = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(fresh.channels).toBeUndefined();
      expect(fresh.plugins.entries["openclaw-weixin"]).toEqual({ enabled: false });
      // vendor channel plugins are off until configured: no entry is invented for them
      expect(fresh.plugins.entries.telegram).toBeUndefined();

      const serving = join(tmpDir, "serving.json");
      writeGatewayConfig({ configPath: serving });
      expect(JSON.parse(readFileSync(serving, "utf-8")).channels["openclaw-weixin"]).toEqual({
        managed: true,
      });
    });

    it("writes cron.enabled=false and lifts it again when cron is turned back on", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeGatewayConfig({ configPath, cronEnabled: false });
      expect(JSON.parse(readFileSync(configPath, "utf-8")).cron).toEqual({ enabled: false });

      writeGatewayConfig({ configPath });
      expect(JSON.parse(readFileSync(configPath, "utf-8")).cron).toEqual({ enabled: false });

      writeGatewayConfig({ configPath, cronEnabled: true });
      expect(JSON.parse(readFileSync(configPath, "utf-8")).cron).toEqual({});
    });

    it("keeps the rest of the cron section when it disables the scheduler", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeFileSync(configPath, JSON.stringify({ cron: { skipMissedJobs: true } }));
      writeGatewayConfig({ configPath, cronEnabled: false });
      expect(JSON.parse(readFileSync(configPath, "utf-8")).cron).toEqual({
        skipMissedJobs: true,
        enabled: false,
      });
    });
  });

  describe("writeGatewayConfig - channel owner bindings", () => {
    const managedAgents = [
      { id: "main" },
      { id: "customer-service", workspace: "/state/workspace-customer-service" },
      { id: "affiliate", workspace: "/state/workspace-affiliate" },
    ];

    it("appends wildcard bindings for every configured channel when ownership is explicit", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeFileSync(
        configPath,
        JSON.stringify({
          channels: {
            feishu: {
              accounts: { default: { appId: "cli_a1b2c3", appSecret: "secret" } },
            },
            telegram: {
              accounts: { "rivonclaw-support": { botToken: "123:ABC" } },
            },
          },
        }),
      );

      writeGatewayConfig({ configPath, managedAgents });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.agents.ownership).toBe("explicit");
      expect(config.bindings).toContainEqual({
        agentId: "main",
        match: { channel: "feishu", accountId: "*" },
      });
      expect(config.bindings).toContainEqual({
        agentId: "main",
        match: { channel: "telegram", accountId: "*" },
      });
    });

    it("preserves existing custom bindings and appends the wildcard alongside", () => {
      const configPath = join(tmpDir, "openclaw.json");
      const customBinding = {
        agentId: "customer-service",
        match: { channel: "feishu", accountId: "default" },
      };
      writeFileSync(
        configPath,
        JSON.stringify({
          channels: {
            feishu: {
              accounts: { default: { appId: "cli_a1b2c3", appSecret: "secret" } },
            },
          },
          bindings: [customBinding],
        }),
      );

      writeGatewayConfig({ configPath, managedAgents });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      // The custom binding survives byte-identical and the wildcard coexists;
      // no other feishu bindings are introduced. (writeGatewayConfig also
      // always registers the managed openclaw-weixin channel, which gets its
      // own wildcard — irrelevant to feishu routing.)
      const feishuBindings = (config.bindings as Array<Record<string, unknown>>).filter(
        (binding) => (binding.match as Record<string, unknown>).channel === "feishu",
      );
      expect(feishuBindings).toEqual([
        customBinding,
        { agentId: "main", match: { channel: "feishu", accountId: "*" } },
      ]);
    });

    it("does not append when a user wildcard binding already covers the channel", () => {
      const configPath = join(tmpDir, "openclaw.json");
      const userWildcard = {
        agentId: "customer-service",
        match: { channel: "feishu", accountId: "*" },
      };
      writeFileSync(
        configPath,
        JSON.stringify({
          channels: {
            feishu: {
              accounts: { default: { appId: "cli_a1b2c3", appSecret: "secret" } },
            },
          },
          bindings: [userWildcard],
        }),
      );

      writeGatewayConfig({ configPath, managedAgents });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      const feishuWildcards = (config.bindings as Array<Record<string, unknown>>).filter(
        (binding) => {
          const match = binding.match as Record<string, unknown>;
          return match.channel === "feishu" && match.accountId === "*";
        },
      );
      expect(feishuWildcards).toEqual([userWildcard]);
    });

    it("adds no bindings for a sole-agent roster", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeFileSync(
        configPath,
        JSON.stringify({
          channels: {
            feishu: {
              accounts: { default: { appId: "cli_a1b2c3", appSecret: "secret" } },
            },
          },
        }),
      );

      writeGatewayConfig({ configPath, managedAgents: [{ id: "main" }] });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.bindings).toBeUndefined();
    });
  });

  describe("resolveChannelOwnerAgentId", () => {
    // Outbound sends that carry no session key resolve their owner through this
    // function. It must agree with the wildcard bindings above, or the merchant's
    // reply lands on a different agent than the message they are replying to.
    it("returns undefined for a sole-agent roster", () => {
      expect(resolveChannelOwnerAgentId({ agents: { entries: { main: {} } } })).toBeUndefined();
    });

    it("returns undefined when no agents are configured at all", () => {
      expect(resolveChannelOwnerAgentId({})).toBeUndefined();
    });

    it("prefers main when the roster has several agents", () => {
      expect(
        resolveChannelOwnerAgentId({
          agents: { entries: { affiliate: {}, main: {}, "customer-service": {} } },
        }),
      ).toBe("main");
    });

    it("falls back to the configured system agent when main is absent", () => {
      expect(
        resolveChannelOwnerAgentId({
          agents: {
            entries: { affiliate: {}, "customer-service": {} },
            defaults: { systemAgent: { agentId: "customer-service" } },
          },
        }),
      ).toBe("customer-service");
    });

    it("ignores a system agent that is not in the roster", () => {
      // OpenClaw rejects an unknown agentId outright, so an owner that is not a
      // configured agent would be worse than falling back to the first entry.
      expect(
        resolveChannelOwnerAgentId({
          agents: {
            entries: { affiliate: {}, "customer-service": {} },
            defaults: { systemAgent: { agentId: "retired" } },
          },
        }),
      ).toBe("affiliate");
    });

    it("agrees with the owner written into the channel wildcard bindings", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeFileSync(
        configPath,
        JSON.stringify({
          channels: { telegram: { accounts: { "rivonclaw-support": { botToken: "123:ABC" } } } },
        }),
      );

      writeGatewayConfig({
        configPath,
        managedAgents: [{ id: "main" }, { id: "customer-service" }, { id: "affiliate" }],
      });

      const config = JSON.parse(readFileSync(configPath, "utf-8")) as Record<string, unknown>;
      const wildcard = (config.bindings as Array<Record<string, unknown>>).find((binding) => {
        const match = binding.match as Record<string, unknown>;
        return match.channel === "telegram" && match.accountId === "*";
      });
      expect(readChannelOwnerAgentId(configPath)).toBe(wildcard?.agentId);
    });
  });

  describe("writeGatewayConfig - blockStreaming", () => {
    it("always writes blockStreamingDefault and blockStreamingBreak into agents.defaults", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeGatewayConfig({
        configPath,
        gatewayPort: 18789,
      });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.agents.defaults.blockStreamingDefault).toBe("on");
      expect(config.agents.defaults.blockStreamingBreak).toBe("text_end");
    });

    it("preserves existing agents.defaults fields alongside block streaming", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeGatewayConfig({
        configPath,
        defaultModel: { provider: "openai", modelId: "gpt-4o" },
      });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.agents.defaults.model.primary).toBe("openai/gpt-4o");
      expect(config.agents.defaults.blockStreamingDefault).toBe("on");
      expect(config.agents.defaults.blockStreamingBreak).toBe("text_end");
    });

    it("overwrites pre-existing block streaming values", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeFileSync(
        configPath,
        JSON.stringify({
          agents: {
            defaults: {
              blockStreamingDefault: "off",
              blockStreamingBreak: "message_end",
            },
          },
        }),
      );

      writeGatewayConfig({ configPath, gatewayPort: 18789 });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.agents.defaults.blockStreamingDefault).toBe("on");
      expect(config.agents.defaults.blockStreamingBreak).toBe("text_end");
    });
  });

  describe("writeGatewayConfig - removed Gemini OAuth runtime", () => {
    it("removes legacy CLI backend and model references", () => {
      const configPath = join(tmpDir, "openclaw.json");
      mkdirSync(join(tmpDir, "bin"), { recursive: true });
      mkdirSync(join(tmpDir, "gemini-cli-home"), { recursive: true });
      writeFileSync(join(tmpDir, "bin", "rivonclaw-gemini-cli"), "legacy wrapper");
      writeFileSync(
        configPath,
        JSON.stringify({
          models: { providers: { "google-gemini-cli": { baseUrl: "https://example.test" } } },
          agents: {
            defaults: {
              model: {
                primary: "google-gemini-cli/gemini-3-pro-preview",
                fallbacks: ["openai/gpt-5", "google-gemini-cli/gemini-2.5-flash"],
              },
              models: {
                "google-gemini-cli/gemini-3-pro-preview": { alias: "Gemini" },
                "openai/gpt-5": { alias: "GPT" },
              },
              cliBackends: {
                "google-gemini-cli": { command: "gemini" },
                codex: { command: "codex" },
              },
            },
          },
        }),
      );

      writeGatewayConfig({ configPath, gatewayPort: 18789 });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.models.providers).toBeUndefined();
      expect(config.agents.defaults.cliBackends).toBeUndefined();
      expect(config.agents.defaults.model).toEqual({ primary: "openai/gpt-5" });
      expect(config.agents.defaults.models).toEqual({ "openai/gpt-5": { alias: "GPT" } });
      expect(existsSync(join(tmpDir, "bin", "rivonclaw-gemini-cli"))).toBe(false);
      expect(existsSync(join(tmpDir, "gemini-cli-home"))).toBe(false);
    });
  });

  describe("writeGatewayConfig - legacy llm defaults", () => {
    it("removes pre-existing agents.defaults.llm timeout config", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeFileSync(
        configPath,
        JSON.stringify({
          agents: {
            defaults: {
              llm: { idleTimeoutSeconds: 60 },
            },
          },
        }),
      );

      writeGatewayConfig({ configPath, gatewayPort: 18789 });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.agents.defaults.llm).toBeUndefined();
    });
  });

  describe("writeGatewayConfig - commandsRestart", () => {
    it("writes commands.restart when enabled", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeGatewayConfig({
        configPath,
        commandsRestart: true,
      });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.commands.restart).toBe(true);
    });

    it("preserves existing commands fields", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeFileSync(configPath, JSON.stringify({ commands: { native: true } }));

      writeGatewayConfig({
        configPath,
        commandsRestart: true,
      });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.commands.restart).toBe(true);
      expect(config.commands.native).toBe(true);
    });
  });

  describe("writeGatewayConfig - extensionsDir", () => {
    it("uses provided extensionsDir in plugins.load.paths", () => {
      const configPath = join(tmpDir, "openclaw.json");
      const extDir = join(tmpDir, "my-extensions");
      mkdirSync(extDir);
      writeGatewayConfig({
        configPath,
        extensionsDir: extDir,
      });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.plugins.load.paths).toContain(extDir);
    });

    it("skips extensionsDir when directory does not exist", () => {
      const configPath = join(tmpDir, "openclaw.json");
      const extDir = join(tmpDir, "nonexistent-extensions");
      writeGatewayConfig({
        configPath,
        extensionsDir: extDir,
        plugins: { entries: { p1: {} } },
      });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      // extensions dir should not be in paths (it doesn't exist)
      const paths = config.plugins.load?.paths ?? [];
      expect(paths).not.toContain(extDir);
    });

    it("cleans up stale per-extension paths", () => {
      const configPath = join(tmpDir, "openclaw.json");
      const extDir = join(tmpDir, "extensions");
      mkdirSync(extDir);

      // Pre-populate with old per-extension paths
      writeFileSync(
        configPath,
        JSON.stringify({
          plugins: {
            load: {
              paths: [
                "/old/path/extensions/search-browser-fallback",
                "/old/path/extensions/wecom",
                "/old/path/extensions/dingtalk",
                "/some/other/plugin",
              ],
            },
          },
        }),
      );

      writeGatewayConfig({
        configPath,
        extensionsDir: extDir,
      });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      const paths = config.plugins.load.paths as string[];
      // Stale per-extension paths should be removed
      expect(paths.some((p: string) => p.includes("search-browser-fallback"))).toBe(false);
      expect(paths.some((p: string) => p.includes("extensions/wecom"))).toBe(false);
      expect(paths.some((p: string) => p.includes("extensions/dingtalk"))).toBe(false);
      // Other plugin paths preserved
      expect(paths).toContain("/some/other/plugin");
      // New unified extensions dir added
      expect(paths).toContain(extDir);
    });

    it("removes legacy bundled openclaw-lark plugin paths", () => {
      const configPath = join(tmpDir, "openclaw.json");
      const extDir = join(tmpDir, "extensions");
      mkdirSync(extDir);

      writeFileSync(
        configPath,
        JSON.stringify({
          plugins: {
            load: {
              paths: [
                "/Applications/RivonClaw.app/Contents/Resources/legacy/@larksuite/openclaw-lark",
                "/Applications/RivonClaw.app/Contents/Resources/extensions",
                "/custom/plugin",
              ],
            },
          },
        }),
      );

      writeGatewayConfig({
        configPath,
        extensionsDir: extDir,
      });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      const paths = config.plugins.load.paths as string[];
      expect(paths.some((p: string) => p.includes("@larksuite/openclaw-lark"))).toBe(false);
      expect(paths).toContain("/custom/plugin");
      expect(paths).toContain(extDir);
    });

    it("filters permanently-removed plugin IDs from plugins.allow", () => {
      const configPath = join(tmpDir, "openclaw.json");
      const extDir = join(tmpDir, "extensions");
      mkdirSync(extDir);

      // Pre-populate config with allow list containing removed plugin IDs
      writeFileSync(
        configPath,
        JSON.stringify({
          plugins: {
            allow: ["my-real-plugin", "wecom", "dingtalk", "telegram"],
          },
        }),
      );

      writeGatewayConfig({
        configPath,
        extensionsDir: extDir,
      });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      const allow = config.plugins.allow as string[];
      // Non-removed plugins should be kept
      expect(allow).toContain("my-real-plugin");
      expect(allow).toContain("telegram");
      // Permanently-removed plugins should be filtered out
      expect(allow).not.toContain("wecom");
      expect(allow).not.toContain("dingtalk");
    });

    it("does not duplicate extensionsDir on idempotent calls", () => {
      const configPath = join(tmpDir, "openclaw.json");
      const extDir = join(tmpDir, "extensions");
      mkdirSync(extDir);

      writeGatewayConfig({ configPath, extensionsDir: extDir });
      writeGatewayConfig({ configPath, extensionsDir: extDir });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      const paths = config.plugins.load.paths as string[];
      const extDirCount = paths.filter((p: string) => p === extDir).length;
      expect(extDirCount).toBe(1);
    });

    it("uses explicit merchant extension paths instead of sibling extensions-merchant", () => {
      const configPath = join(tmpDir, "openclaw.json");
      const extDir = join(tmpDir, "extensions");
      const siblingMerchantDir = join(tmpDir, "extensions-merchant");
      const stagedCloudDir = join(tmpDir, "runtime-extensions", "rivonclaw-cloud-tools");
      const localToolsDir = join(siblingMerchantDir, "rivonclaw-local-tools");
      mkdirSync(extDir, { recursive: true });
      mkdirSync(siblingMerchantDir, { recursive: true });
      mkdirSync(stagedCloudDir, { recursive: true });
      mkdirSync(localToolsDir, { recursive: true });

      writeGatewayConfig({
        configPath,
        extensionsDir: extDir,
        merchantExtensionPaths: [stagedCloudDir, localToolsDir],
      });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      const paths = config.plugins.load.paths as string[];
      expect(paths).toContain(extDir);
      expect(paths).toContain(stagedCloudDir);
      expect(paths).toContain(localToolsDir);
      expect(paths).not.toContain(siblingMerchantDir);
    });

    it("removes stale managed merchant extension paths from previous installs", () => {
      const configPath = join(tmpDir, "openclaw.json");
      const extDir = join(tmpDir, "extensions");
      const currentMerchantDir = join(tmpDir, "extensions-merchant");
      const stagedCloudDir = join(tmpDir, "runtime-extensions", "rivonclaw-cloud-tools");
      const currentCsDir = join(currentMerchantDir, "rivonclaw-cs");
      const oldInstallDir = "/Applications/RivonClaw.app/Contents/Resources/extensions-merchant";
      mkdirSync(extDir, { recursive: true });
      mkdirSync(stagedCloudDir, { recursive: true });
      mkdirSync(currentCsDir, { recursive: true });
      writeFileSync(
        configPath,
        JSON.stringify(
          {
            plugins: {
              load: {
                paths: [
                  join(oldInstallDir, "rivonclaw-cloud-tools"),
                  join(oldInstallDir, "rivonclaw-cs"),
                  "/custom/plugin",
                ],
              },
            },
          },
          null,
          2,
        ),
      );

      writeGatewayConfig({
        configPath,
        extensionsDir: extDir,
        merchantExtensionPaths: [stagedCloudDir, currentCsDir],
      });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      const paths = config.plugins.load.paths as string[];
      expect(paths).toContain(extDir);
      expect(paths).toContain(stagedCloudDir);
      expect(paths).toContain(currentCsDir);
      expect(paths).toContain("/custom/plugin");
      expect(paths).not.toContain(join(oldInstallDir, "rivonclaw-cloud-tools"));
      expect(paths).not.toContain(join(oldInstallDir, "rivonclaw-cs"));
    });
  });

  describe("ensureGatewayConfig", () => {
    it("creates default config when no file exists", () => {
      const configPath = join(tmpDir, "openclaw.json");
      const result = ensureGatewayConfig({ configPath, gatewayPort: 18789 });

      expect(result).toBe(configPath);
      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.gateway.port).toBe(18789);
      expect(config.skills.load.extraDirs).toEqual([]);
    });

    it("uses custom port when provided", () => {
      const configPath = join(tmpDir, "openclaw.json");
      ensureGatewayConfig({ configPath, gatewayPort: 9999 });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.gateway.port).toBe(9999);
    });

    it("does not persist the dynamic port sentinel when no port is provided", () => {
      const configPath = join(tmpDir, "openclaw.json");
      ensureGatewayConfig({ configPath });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.gateway.port).toBeUndefined();
    });

    it("does not overwrite existing config", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeFileSync(configPath, JSON.stringify({ gateway: { port: 1234 } }));

      ensureGatewayConfig({ configPath });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      // Existing fields are preserved while required auth is repaired.
      expect(config.gateway.port).toBe(1234);
      expect(config.gateway.auth.mode).toBe("token");
      expect(config.gateway.auth.token).toMatch(/^[0-9a-f]{64}$/);
    });

    it("returns config path even when file already exists", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeFileSync(configPath, "{}");

      const result = ensureGatewayConfig({ configPath });
      expect(result).toBe(configPath);
    });
  });

  describe("writeGatewayConfig - auth token", () => {
    it("writes gateway auth token", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeGatewayConfig({
        configPath,
        gatewayToken: "my-secret-token",
      });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.gateway.auth).toEqual({
        mode: "token",
        token: "my-secret-token",
      });
    });

    it("writes port and token together", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeGatewayConfig({
        configPath,
        gatewayPort: 9999,
        gatewayToken: "tok123",
      });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.gateway.port).toBe(9999);
      expect(config.gateway.mode).toBe("local");
      expect(config.gateway.auth.token).toBe("tok123");
    });

    it("preserves existing auth fields when updating token", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeFileSync(
        configPath,
        JSON.stringify({
          gateway: {
            port: 1234,
            auth: { mode: "token", token: "old", password: "keep" },
          },
        }),
      );

      writeGatewayConfig({
        configPath,
        gatewayToken: "new-token",
      });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.gateway.port).toBe(1234);
      expect(config.gateway.auth.token).toBe("new-token");
      expect(config.gateway.auth.password).toBe("keep");
    });
  });

  describe("generateGatewayToken", () => {
    it("returns a 64-character hex string", () => {
      const token = generateGatewayToken();
      expect(token).toMatch(/^[0-9a-f]{64}$/);
    });

    it("generates unique tokens", () => {
      const t1 = generateGatewayToken();
      const t2 = generateGatewayToken();
      expect(t1).not.toBe(t2);
    });
  });

  describe("ensureGatewayConfig - auto token", () => {
    it("generates auth token in default config", () => {
      const configPath = join(tmpDir, "openclaw.json");
      ensureGatewayConfig({ configPath });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.gateway.auth.mode).toBe("token");
      expect(config.gateway.auth.token).toMatch(/^[0-9a-f]{64}$/);
    });

    it("repairs an existing config with a missing auth token", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeFileSync(configPath, JSON.stringify({ gateway: { port: 4567 } }));

      ensureGatewayConfig({ configPath });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.gateway.port).toBe(4567);
      expect(config.gateway.auth.mode).toBe("token");
      expect(config.gateway.auth.token).toMatch(/^[0-9a-f]{64}$/);
    });

    it("preserves an existing auth token", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeFileSync(
        configPath,
        JSON.stringify({ gateway: { auth: { mode: "token", token: "stable-token" } } }),
      );

      ensureGatewayConfig({ configPath });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.gateway.auth.token).toBe("stable-token");
    });
  });

  describe("DEFAULT_GATEWAY_PORT", () => {
    it("is 0 (OS-assigned at runtime)", () => {
      expect(DEFAULT_GATEWAY_PORT).toBe(0);
    });
  });

  describe("writeGatewayConfig - extraProviders", () => {
    it("persists provider-level request headers", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeGatewayConfig({
        configPath,
        extraProviders: {
          "rivonclaw-pro": {
            baseUrl: "https://api.rivonclaw.com/llm/v1",
            api: "openai-completions",
            headers: { "X-Device-Id": "a".repeat(64) },
            models: [{ id: "rivonclaw-flagship", name: "RivonClaw Flagship" }],
          },
        },
      });

      writeGatewayConfig({
        configPath,
        extraProviders: {
          "rivonclaw-pro": {
            baseUrl: "https://api.rivonclaw.com/llm/v1",
            api: "openai-completions",
            headers: { "X-Device-Id": "a".repeat(64) },
            models: [{ id: "gpt-image-2", name: "GPT Image 2" }],
          },
        },
        overlayProviderKeys: ["rivonclaw-pro"],
      });

      const config = JSON.parse(readFileSync(configPath, "utf8"));
      expect(config.models.providers["rivonclaw-pro"].headers).toEqual({
        "X-Device-Id": "a".repeat(64),
      });
      expect(
        config.models.providers["rivonclaw-pro"].models.map((model: { id: string }) => model.id),
      ).toEqual(["rivonclaw-flagship", "gpt-image-2"]);
    });

    it("merges overlay provider models by ID without replacing Vendor rows", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeFileSync(
        configPath,
        JSON.stringify({
          models: {
            mode: "merge",
            providers: {
              openai: {
                baseUrl: "https://api.openai.com/v1",
                api: "openai-responses",
                models: [{ id: "gpt-5.5", name: "GPT-5.5" }],
              },
            },
          },
        }),
      );

      writeGatewayConfig({
        configPath,
        extraProviders: {
          openai: {
            baseUrl: "https://api.openai.com/v1",
            api: "openai-responses",
            models: [
              {
                id: "gpt-5.6-terra",
                name: "GPT-5.6 Terra",
                api: "openai-chatgpt-responses",
              },
            ],
          },
        },
        overlayProviderKeys: ["openai"],
      });

      const config = JSON.parse(readFileSync(configPath, "utf8"));
      expect(
        config.models.providers.openai.models.map((model: { id: string }) => model.id),
      ).toEqual(["gpt-5.5", "gpt-5.6-terra"]);
    });

    it("writes models.providers section with extra providers", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeGatewayConfig({
        configPath,
        extraProviders: {
          zhipu: {
            baseUrl: "https://open.bigmodel.cn/api/paas/v4",
            api: "openai-completions",
            models: [
              {
                id: "glm-4.7-flash",
                name: "GLM-4.7-Flash",
                reasoning: false,
                input: ["text"],
                cost: { input: 0, output: 0, cacheRead: 0, cacheWrite: 0 },
                contextWindow: 128000,
                contextTokens: 96000,
                maxTokens: 8192,
              },
            ],
          },
        },
      });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.models.providers.zhipu).toBeDefined();
      expect(config.models.providers.zhipu.baseUrl).toBe("https://open.bigmodel.cn/api/paas/v4");
      expect(config.models.providers.zhipu.api).toBe("openai-completions");
      expect(config.models.providers.zhipu.models).toHaveLength(1);
      expect(config.models.providers.zhipu.models[0].id).toBe("glm-4.7-flash");
      expect(config.models.providers.zhipu.models[0].contextTokens).toBe(96000);
    });

    it("sets mode to merge by default", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeGatewayConfig({
        configPath,
        extraProviders: {
          test: { baseUrl: "http://test", models: [] },
        },
      });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.models.mode).toBe("merge");
    });

    it("preserves existing models.providers when adding extra", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeFileSync(
        configPath,
        JSON.stringify({
          models: {
            mode: "merge",
            providers: {
              existing: { baseUrl: "http://existing", models: [] },
            },
          },
        }),
      );

      writeGatewayConfig({
        configPath,
        extraProviders: {
          zhipu: { baseUrl: "https://open.bigmodel.cn/api/paas/v4", models: [] },
        },
      });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.models.providers.existing).toBeDefined();
      expect(config.models.providers.zhipu).toBeDefined();
    });

    it("does not write models section when extraProviders is empty", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeGatewayConfig({
        configPath,
        extraProviders: {},
      });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.models).toBeUndefined();
    });

    it("does not write models section when extraProviders is omitted", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeGatewayConfig({
        configPath,
        gatewayPort: 18789,
      });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.models).toBeUndefined();
    });

    it("cleans a stale managed image provider even when no extra providers remain", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeFileSync(
        configPath,
        JSON.stringify({
          models: {
            mode: "merge",
            providers: {
              openai: { baseUrl: "https://api.rivonclaw.com/llm/v1", models: [] },
              existing: { baseUrl: "https://example.test/v1", models: [] },
            },
          },
        }),
      );

      writeGatewayConfig({
        configPath,
        extraProviders: {},
        managedProviderKeys: ["openai"],
      });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.models.providers.openai).toBeUndefined();
      expect(config.models.providers.existing).toBeDefined();
    });
  });

  describe("writeGatewayConfig - image generation model", () => {
    it("writes and clears the managed image generation route", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeGatewayConfig({
        configPath,
        imageGenerationModel: {
          primary: "openai/gpt-image-2",
          timeoutMs: 300_000,
        },
      });

      let config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.agents.defaults.mediaModels.image).toEqual({
        primary: "openai/gpt-image-2",
        timeoutMs: 300_000,
      });
      expect(config.agents.defaults.imageGenerationModel).toBeUndefined();

      writeGatewayConfig({ configPath, imageGenerationModel: null });
      config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.agents.defaults.imageGenerationModel).toBeUndefined();
      expect(config.agents.defaults.mediaModels).toBeUndefined();
    });
  });

  describe("buildExtraProviderConfigs", () => {
    it("returns configs for all EXTRA_MODELS providers", () => {
      const configs = buildExtraProviderConfigs();
      expect(configs.volcengine).toBeDefined();
      expect(configs.zhipu).toBeDefined();
    });

    it("defaults api to openai-completions unless provider declares otherwise", () => {
      const configs = buildExtraProviderConfigs();
      expect(configs.volcengine.api).toBe("openai-completions");
      expect(configs.zhipu.api).toBe("openai-completions");
      // moonshot-coding declares api: "anthropic-messages" in its subscription plan
      expect(configs["moonshot-coding"].api).toBe("anthropic-messages");
    });

    it("uses correct base URLs from PROVIDER_BASE_URLS", () => {
      const configs = buildExtraProviderConfigs();
      expect(configs.volcengine.baseUrl).toBe("https://ark.cn-beijing.volces.com/api/v3");
      expect(configs.zhipu.baseUrl).toBe("https://open.bigmodel.cn/api/paas/v4");
    });

    it("includes all models from EXTRA_MODELS", () => {
      const configs = buildExtraProviderConfigs();
      expect(configs.volcengine.models.length).toBeGreaterThan(0);
      expect(configs.zhipu.models.length).toBeGreaterThan(0);
      expect(configs.zhipu.models.some((m) => m.id === "glm-4.7")).toBe(true);
      expect(configs.volcengine.models.some((m) => m.id === "doubao-seed-1-8-251228")).toBe(true);
    });

    it("sets input to include image for vision-capable models", () => {
      const configs = buildExtraProviderConfigs();
      // Vision models should have ["text", "image"]
      const glm46v = configs.zhipu.models.find((m) => m.id === "glm-4.6v");
      expect(glm46v?.input).toEqual(["text", "image"]);
      const glm45v = configs.zhipu.models.find((m) => m.id === "glm-4.5v");
      expect(glm45v?.input).toEqual(["text", "image"]);
      const doubao18 = configs.volcengine.models.find((m) => m.id === "doubao-seed-1-8-251228");
      expect(doubao18?.input).toEqual(["text", "image"]);
      const doubao20Lite = configs.volcengine.models.find(
        (m) => m.id === "doubao-seed-2-0-lite-260215",
      );
      expect(doubao20Lite?.input).toEqual(["text", "image"]);
      // qwen-coding vision models
      const qwen35plus = configs["qwen-coding"].models.find((m) => m.id === "qwen3.5-plus");
      expect(qwen35plus?.input).toEqual(["text", "image"]);
      const kimiK25Coding = configs["qwen-coding"].models.find((m) => m.id === "kimi-k2.5");
      expect(kimiK25Coding?.input).toEqual(["text", "image"]);
    });

    it("sets input to text-only for non-vision models", () => {
      const configs = buildExtraProviderConfigs();
      const glm5code = configs.zhipu.models.find((m) => m.id === "glm-5-code");
      expect(glm5code?.input).toEqual(["text"]);
      // GLM text models without V suffix should be text-only
      const glm5 = configs.zhipu.models.find((m) => m.id === "glm-5");
      expect(glm5?.input).toEqual(["text"]);
      const glm47 = configs.zhipu.models.find((m) => m.id === "glm-4.7");
      expect(glm47?.input).toEqual(["text"]);
      const glm45 = configs.zhipu.models.find((m) => m.id === "glm-4.5");
      expect(glm45?.input).toEqual(["text"]);
    });

    it("does not create a legacy openai-codex provider override", () => {
      const configs = buildExtraProviderConfigs();
      expect(configs["openai-codex"]).toBeUndefined();
    });

    it("preserves Volcengine native, effective input, and output limits", () => {
      const configs = buildExtraProviderConfigs();
      const doubao20Pro = configs.volcengine.models.find(
        (m) => m.id === "doubao-seed-2-0-pro-260215",
      );
      expect(doubao20Pro).toMatchObject({
        contextWindow: 256000,
        contextTokens: 224000,
        maxTokens: 128000,
      });

      const doubao18 = configs.volcengine.models.find((m) => m.id === "doubao-seed-1-8-251228");
      expect(doubao18).toMatchObject({
        contextWindow: 256000,
        contextTokens: 224000,
        maxTokens: 32000,
      });

      const arkCodeLatest = configs["volcengine-coding"].models.find(
        (m) => m.id === "ark-code-latest",
      );
      expect(arkCodeLatest).toMatchObject({
        contextWindow: 256000,
        maxTokens: 32000,
      });
      expect(arkCodeLatest).not.toHaveProperty("contextTokens");
    });
  });

  describe("writeGatewayConfig - nested unknown key sanitisation", () => {
    it("migrates single-account channel keys into accounts.default", () => {
      // Since vendor v2026.4.1, channel configs are validated via a schema
      // transform (not static object keys).  Unknown keys in a channel config
      // cause fixSemanticErrors to remove the entire channel entry.  This test
      // verifies the migration path for a channel with only valid keys.
      const configPath = join(tmpDir, "openclaw.json");
      writeFileSync(
        configPath,
        JSON.stringify({
          channels: {
            telegram: {
              botToken: "123:ABC",
              dmPolicy: "open",
              allowFrom: ["*"],
            },
          },
        }),
      );

      writeGatewayConfig({ configPath, gatewayPort: 18789 });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      // botToken, dmPolicy, allowFrom are migrated into accounts.default
      expect(config.channels.telegram.accounts.default.botToken).toBe("123:ABC");
      expect(config.channels.telegram.accounts.default.dmPolicy).toBe("open");
    });

    it("strips deeply nested unrecognised keys", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeFileSync(
        configPath,
        JSON.stringify({
          gateway: {
            port: 9999,
            auth: {
              mode: "token",
              bogusKey: true,
            },
          },
        }),
      );

      writeGatewayConfig({ configPath, gatewayPort: 18789 });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.gateway.auth.mode).toBe("token");
      expect(config.gateway.auth.bogusKey).toBeUndefined();
    });

    it("strips unknown keys at both top-level and nested levels", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeFileSync(
        configPath,
        JSON.stringify({
          topLevelJunk: true,
          gateway: {
            port: 9999,
            nestedJunk: "remove me",
          },
        }),
      );

      writeGatewayConfig({ configPath, gatewayPort: 18789 });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.topLevelJunk).toBeUndefined();
      expect(config.gateway.nestedJunk).toBeUndefined();
      expect(config.gateway.port).toBe(18789);
    });

    it("preserves valid nested keys", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeFileSync(
        configPath,
        JSON.stringify({
          channels: {
            telegram: { botToken: "123:ABC", dmPolicy: "open", allowFrom: ["*"] },
            discord: { token: "discord-tok", dmPolicy: "open", allowFrom: ["*"] },
          },
          gateway: { port: 7777, auth: { mode: "none" } },
        }),
      );

      writeGatewayConfig({ configPath, gatewayPort: 18789 });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      // Single-account format is migrated into accounts.default
      expect(config.channels.telegram.accounts.default.botToken).toBe("123:ABC");
      expect(config.channels.telegram.accounts.default.dmPolicy).toBe("open");
      expect(config.channels.discord.accounts.default.token).toBe("discord-tok");
      expect(config.gateway.auth.mode).toBe("none");
    });
  });

  describe("writeGatewayConfig - semantic validation fix", () => {
    it("preserves channel config even when it has semantic errors", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeFileSync(
        configPath,
        JSON.stringify({
          channels: {
            telegram: { botToken: "123:ABC", dmPolicy: "allowlist" },
          },
        }),
      );

      writeGatewayConfig({ configPath, gatewayPort: 18789 });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      // Channel configs are protected — fixSemanticErrors must never delete
      // user channel data, even if it has validation issues.
      // Single-account format is migrated into accounts.default.
      expect(config.channels.telegram.accounts.default.botToken).toBe("123:ABC");
      expect(config.gateway.port).toBe(18789);
    });

    it("preserves all channel configs including ones with errors", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeFileSync(
        configPath,
        JSON.stringify({
          channels: {
            telegram: { botToken: "123:ABC", dmPolicy: "allowlist" },
            discord: { token: "discord-tok" },
          },
        }),
      );

      writeGatewayConfig({ configPath, gatewayPort: 18789 });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      // Single-account format is migrated into accounts.default
      expect(config.channels.telegram.accounts.default.botToken).toBe("123:ABC");
      expect(config.channels.discord.accounts.default.token).toBe("discord-tok");
    });

    it("does not delete RivonClaw-managed keys on semantic errors", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeGatewayConfig({ configPath, gatewayPort: 18789 });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      // All managed keys should survive validation
      expect(config.gateway).toBeDefined();
      expect(config.gateway.port).toBe(18789);
    });

    it("keeps valid config when no semantic errors exist", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeFileSync(
        configPath,
        JSON.stringify({
          channels: {
            telegram: { botToken: "123:ABC", dmPolicy: "open", allowFrom: ["*"] },
          },
        }),
      );

      writeGatewayConfig({ configPath, gatewayPort: 18789 });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      // Single-account format is migrated into accounts.default
      expect(config.channels.telegram.accounts.default.botToken).toBe("123:ABC");
      expect(config.channels.telegram.accounts.default.dmPolicy).toBe("open");
    });
  });

  describe("writeGatewayConfig - browserMode", () => {
    it("writes standalone browser config", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeGatewayConfig({ configPath, browserMode: "standalone" });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.browser.defaultProfile).toBe("openclaw");
      expect(config.browser.profiles.chrome.driver).toBe("clawd");
      expect(config.browser.profiles.chrome.cdpPort).toBe(DEFAULT_GATEWAY_PORT + 12);
    });

    it("writes CDP browser config with default port", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeGatewayConfig({ configPath, browserMode: "cdp" });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.browser.defaultProfile).toBe("openclaw");
      expect(config.browser.attachOnly).toBe(true);
      expect(config.browser.profiles.openclaw.cdpUrl).toBe("http://127.0.0.1:9222");
      expect(config.browser.profiles.openclaw.color).toBeUndefined();
    });

    it("writes CDP browser config with custom port", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeGatewayConfig({ configPath, browserMode: "cdp", browserCdpPort: 9333 });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.browser.profiles.openclaw.cdpUrl).toBe("http://127.0.0.1:9333");
      expect(config.browser.profiles.openclaw.color).toBeUndefined();
    });

    it("backward compat: forceStandaloneBrowser maps to standalone", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeGatewayConfig({ configPath, forceStandaloneBrowser: true });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.browser.defaultProfile).toBe("openclaw");
      expect(config.browser.profiles.chrome.driver).toBe("clawd");
    });

    it("switching from CDP to standalone clears stale keys", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeGatewayConfig({ configPath, browserMode: "cdp" });

      // Verify CDP mode was written
      let config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.browser.attachOnly).toBe(true);
      expect(config.browser.profiles.openclaw.cdpUrl).toBeDefined();

      // Switch to standalone
      writeGatewayConfig({ configPath, browserMode: "standalone" });

      config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.browser.defaultProfile).toBe("openclaw");
      expect(config.browser.attachOnly).toBeUndefined();
      // CDP openclaw profile should be replaced by standalone chrome profile
      expect(config.browser.profiles.chrome.driver).toBe("clawd");
    });

    it("preserves existing browser fields when setting mode", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeFileSync(
        configPath,
        JSON.stringify({
          browser: { remoteCdpTimeoutMs: 3000 },
        }),
      );

      writeGatewayConfig({ configPath, browserMode: "standalone" });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.browser.remoteCdpTimeoutMs).toBeUndefined();
      expect(config.browser.defaultProfile).toBe("openclaw");
    });

    it("always sets ssrfPolicy.dangerouslyAllowPrivateNetwork in standalone mode", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeGatewayConfig({ configPath, browserMode: "standalone" });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.browser.ssrfPolicy).toEqual({ dangerouslyAllowPrivateNetwork: true });
    });

    it("always sets ssrfPolicy.dangerouslyAllowPrivateNetwork in CDP mode", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeGatewayConfig({ configPath, browserMode: "cdp" });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.browser.ssrfPolicy).toEqual({ dangerouslyAllowPrivateNetwork: true });
    });

    it("ssrfPolicy overrides any pre-existing value", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeFileSync(
        configPath,
        JSON.stringify({
          browser: {
            ssrfPolicy: {
              dangerouslyAllowPrivateNetwork: false,
              allowedHostnames: ["example.com"],
            },
          },
        }),
      );

      writeGatewayConfig({ configPath, browserMode: "standalone" });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      // Our explicit setting should override the spread of cleanBrowser
      expect(config.browser.ssrfPolicy).toEqual({ dangerouslyAllowPrivateNetwork: true });
    });
  });

  describe("fixSemanticErrors guard tests", () => {
    it("default config from ensureGatewayConfig passes OpenClaw schema validation", () => {
      // If this test fails, vendor (OpenClaw) schema changed and our default
      // config is no longer valid. Update writeGatewayConfig/ensureGatewayConfig
      // to produce config that satisfies the new schema.
      const configPath = join(tmpDir, "openclaw.json");
      ensureGatewayConfig({ configPath });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      const result = OpenClawSchema.safeParse(config);
      if (!result.success) {
        const messages = result.error.issues.map(
          (i) => `  ${(i as any).path.join(".")}: ${(i as any).message}`,
        );
        expect.fail(
          `Default config fails OpenClaw schema validation:\n${messages.join("\n")}\n` +
            "The vendor schema likely changed. Update ensureGatewayConfig to match.",
        );
      }
    });

    it("full config from writeGatewayConfig passes OpenClaw schema validation", () => {
      // If this test fails, a config shape we produce is rejected by the
      // vendor schema. Fix writeGatewayConfig to produce valid config.
      const configPath = join(tmpDir, "openclaw.json");
      writeGatewayConfig({
        configPath,
        gatewayPort: 18789,
        gatewayToken: "abc123",
        enableChatCompletions: true,
        commandsRestart: true,
        plugins: { entries: {} },
        extraSkillDirs: ["/tmp/skills"],
        skipBootstrap: true,
        browserMode: "standalone",
        extraProviders: {
          volcengine: buildExtraProviderConfigs().volcengine,
        },
      });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.models.providers.volcengine.models[0]).toMatchObject({
        contextWindow: 256000,
        contextTokens: 224000,
        maxTokens: 128000,
      });
      const result = OpenClawSchema.safeParse(config);
      if (!result.success) {
        const messages = result.error.issues
          .filter((i) => (i as any).code !== "unrecognized_keys")
          .map((i) => `  ${(i as any).path.join(".")}: ${(i as any).message}`);
        if (messages.length > 0) {
          expect.fail(
            `writeGatewayConfig output fails OpenClaw schema validation:\n${messages.join("\n")}\n` +
              "Fix writeGatewayConfig to produce valid config.",
          );
        }
      }
    });
  });

  describe("writeGatewayConfig - retired mobile chat plugin", () => {
    it("strips retired mobile plugin entries and allow ids and writes no mobile channel marker", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeFileSync(
        configPath,
        JSON.stringify({
          plugins: {
            allow: ["rivonclaw-mobile-chat-channel", "mobile-chat-channel", "rivonclaw-event-bridge"],
            entries: {
              "rivonclaw-mobile-chat-channel": { enabled: true },
              "mobile-chat-channel": { enabled: true },
            },
          },
        }),
      );

      writeGatewayConfig({
        configPath,
        gatewayPort: 18789,
        plugins: {
          entries: {
            "rivonclaw-mobile-chat-channel": { enabled: true },
          },
        },
      });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.plugins.entries["rivonclaw-mobile-chat-channel"]).toBeUndefined();
      expect(config.plugins.entries["mobile-chat-channel"]).toBeUndefined();
      expect(config.plugins.allow).not.toContain("rivonclaw-mobile-chat-channel");
      expect(config.plugins.allow).not.toContain("mobile-chat-channel");
      expect(config.channels.mobile).toBeUndefined();
    });
  });

  describe("writeGatewayConfig - Telegram streaming normalization", () => {
    it("normalizes streaming: 'off' to 'block' on Telegram accounts", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeFileSync(
        configPath,
        JSON.stringify({
          channels: {
            telegram: {
              accounts: {
                default: { botToken: "tok1", streaming: "off" },
              },
            },
          },
        }),
      );

      writeGatewayConfig({ configPath, gatewayPort: 18789 });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.channels.telegram.accounts.default.streaming).toEqual({ mode: "block" });
    });

    it("normalizes streaming: 'partial' to 'block' on Telegram accounts", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeFileSync(
        configPath,
        JSON.stringify({
          channels: {
            telegram: {
              accounts: {
                mybot: { botToken: "tok2", streaming: "partial" },
              },
            },
          },
        }),
      );

      writeGatewayConfig({ configPath, gatewayPort: 18789 });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.channels.telegram.accounts.mybot.streaming).toEqual({ mode: "block" });
    });

    it("sets streaming to 'block' on Telegram accounts that lack it", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeFileSync(
        configPath,
        JSON.stringify({
          channels: {
            telegram: {
              accounts: {
                default: { botToken: "tok3" },
              },
            },
          },
        }),
      );

      writeGatewayConfig({ configPath, gatewayPort: 18789 });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.channels.telegram.accounts.default.streaming).toEqual({ mode: "block" });
    });

    it("normalizes multiple Telegram accounts at once", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeFileSync(
        configPath,
        JSON.stringify({
          channels: {
            telegram: {
              accounts: {
                bot1: { botToken: "t1", streaming: "off" },
                bot2: { botToken: "t2", streaming: "partial" },
                bot3: { botToken: "t3" },
              },
            },
          },
        }),
      );

      writeGatewayConfig({ configPath, gatewayPort: 18789 });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.channels.telegram.accounts.bot1.streaming).toEqual({ mode: "block" });
      expect(config.channels.telegram.accounts.bot2.streaming).toEqual({ mode: "block" });
      expect(config.channels.telegram.accounts.bot3.streaming).toEqual({ mode: "block" });
    });

    it("does not affect non-Telegram channel accounts", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeFileSync(
        configPath,
        JSON.stringify({
          channels: {
            telegram: {
              accounts: {
                default: { botToken: "tg-tok", streaming: "off" },
              },
            },
            feishu: {
              accounts: {
                default: { appId: "fs-app", streaming: "off" },
              },
            },
          },
        }),
      );

      writeGatewayConfig({ configPath, gatewayPort: 18789 });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      // Telegram gets normalized
      expect(config.channels.telegram.accounts.default.streaming).toEqual({ mode: "block" });
      // Feishu is untouched
      expect(config.channels.feishu.accounts.default.streaming).toBe("off");
    });

    it("is a no-op when no telegram channel exists", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeFileSync(
        configPath,
        JSON.stringify({
          channels: {
            feishu: {
              accounts: {
                default: { appId: "fs-app", streaming: "off" },
              },
            },
          },
        }),
      );

      writeGatewayConfig({ configPath, gatewayPort: 18789 });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.channels.feishu.accounts.default.streaming).toBe("off");
    });
  });

  describe("writeGatewayConfig - session maintenance", () => {
    it("writes long-lived session.maintenance with enforce mode", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeGatewayConfig({ configPath, gatewayPort: 18789 });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.session.maintenance).toEqual({
        mode: "enforce",
        pruneAfter: "1095d",
        maxEntries: 10000,
      });
    });

    it("preserves session.reset alongside maintenance", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeGatewayConfig({ configPath, gatewayPort: 18789 });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.session.reset).toEqual({
        mode: "idle",
        idleMinutes: 1576800,
      });
      expect(config.session.maintenance.mode).toBe("enforce");
    });

    it("forces fully isolated DM scope while preserving unmanaged session fields", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeFileSync(
        configPath,
        JSON.stringify({
          session: { dmScope: "main", scope: "global" },
        }),
      );

      writeGatewayConfig({ configPath, gatewayPort: 18789 });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.session.dmScope).toBe("per-account-channel-peer");
      expect(config.session.scope).toBe("global");
      expect(config.session.maintenance.mode).toBe("enforce");
      expect(config.session.reset.mode).toBe("idle");
    });
  });

  describe("writeGatewayConfig - compaction defaults", () => {
    it("writes resilient compaction defaults", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeGatewayConfig({ configPath, gatewayPort: 18789 });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.agents.defaults.compaction.notifyUser).toBe(false);
      expect(config.agents.defaults.compaction.timeoutSeconds).toBe(360);
      expect(config.agents.defaults.compaction.reserveTokensFloor).toBeUndefined();
      expect(config.agents.defaults.compaction.maxHistoryShare).toBeUndefined();
      expect(config.agents.defaults.compaction.midTurnPrecheck.enabled).toBe(true);
      expect(config.agents.defaults.compaction.model).toBeUndefined();
    });

    it("uses Flagship for cloud compaction without changing the primary model", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeGatewayConfig({
        configPath,
        gatewayPort: 18789,
        defaultModel: { provider: "rivonclaw-pro", modelId: "rivonclaw-flagship" },
      });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.agents.defaults.model.primary).toBe("rivonclaw-pro/rivonclaw-flagship");
      expect(config.agents.defaults.compaction.model).toBe("rivonclaw-pro/rivonclaw-flagship");
    });

    it("migrates the managed Luna compaction model to Flagship", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeFileSync(
        configPath,
        JSON.stringify({
          agents: {
            defaults: {
              compaction: {
                model: "rivonclaw-pro/gpt-5.6-luna",
                timeoutSeconds: 180,
              },
            },
          },
        }),
      );

      writeGatewayConfig({
        configPath,
        defaultModel: { provider: "rivonclaw-pro", modelId: "rivonclaw-flagship" },
      });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.agents.defaults.compaction.model).toBe("rivonclaw-pro/rivonclaw-flagship");
      expect(config.agents.defaults.compaction.timeoutSeconds).toBe(360);
    });

    it("enforces Flagship for cloud compaction over a stale custom override", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeFileSync(
        configPath,
        JSON.stringify({
          agents: {
            defaults: {
              compaction: { model: "openai/gpt-4o-mini" },
            },
          },
        }),
      );

      writeGatewayConfig({
        configPath,
        defaultModel: { provider: "rivonclaw-pro", modelId: "rivonclaw-flagship" },
      });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.agents.defaults.compaction.model).toBe("rivonclaw-pro/rivonclaw-flagship");
      expect(config.agents.defaults.compaction.timeoutSeconds).toBe(360);
    });

    it("removes a legacy managed cloud compaction model when leaving the cloud provider", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeFileSync(
        configPath,
        JSON.stringify({
          agents: {
            defaults: {
              compaction: { model: "rivonclaw-pro/gpt-5.6-luna" },
            },
          },
        }),
      );

      writeGatewayConfig({
        configPath,
        defaultModel: { provider: "openai", modelId: "gpt-4o" },
      });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.agents.defaults.compaction.model).toBeUndefined();
    });

    it("preserves existing compaction fields alongside notifyUser", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeFileSync(
        configPath,
        JSON.stringify({
          agents: {
            defaults: {
              compaction: {
                mode: "safeguard",
                recentTurnsPreserve: 5,
                reserveTokensFloor: 80_000,
                maxHistoryShare: 0.25,
                midTurnPrecheck: { enabled: false },
                model: "openai/gpt-4o-mini",
                timeoutSeconds: 600,
              },
            },
          },
        }),
      );

      writeGatewayConfig({ configPath, gatewayPort: 18789 });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.agents.defaults.compaction.notifyUser).toBe(false);
      expect(config.agents.defaults.compaction.mode).toBe("safeguard");
      expect(config.agents.defaults.compaction.recentTurnsPreserve).toBe(5);
      expect(config.agents.defaults.compaction.reserveTokensFloor).toBeUndefined();
      expect(config.agents.defaults.compaction.maxHistoryShare).toBeUndefined();
      expect(config.agents.defaults.compaction.midTurnPrecheck.enabled).toBe(false);
      expect(config.agents.defaults.compaction.model).toBe("openai/gpt-4o-mini");
      expect(config.agents.defaults.compaction.timeoutSeconds).toBe(600);
    });

    it("overwrites pre-existing notifyUser value", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeFileSync(
        configPath,
        JSON.stringify({
          agents: {
            defaults: {
              compaction: {
                notifyUser: true,
              },
            },
          },
        }),
      );

      writeGatewayConfig({ configPath, gatewayPort: 18789 });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.agents.defaults.compaction.notifyUser).toBe(false);
    });

    it("preserves other agents.defaults fields alongside compaction", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeGatewayConfig({
        configPath,
        defaultModel: { provider: "openai", modelId: "gpt-4o" },
      });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.agents.defaults.model.primary).toBe("openai/gpt-4o");
      expect(config.agents.defaults.blockStreamingDefault).toBe("on");
      expect(config.agents.defaults.compaction.notifyUser).toBe(false);
    });
  });

  describe("writeGatewayConfig - background agent defaults", () => {
    it("disables unrequested autonomous background work for a new config", () => {
      const configPath = join(tmpDir, "openclaw.json");

      writeGatewayConfig({ configPath, gatewayPort: 18789 });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.agents.defaults.heartbeat.every).toBe("0m");
      expect(config.plugins.entries["memory-core"].config.dreaming.enabled).toBe(false);
      expect(config.skills.workshop.autonomous.mode).toBe("off");
    });

    it("adds disabled defaults to an existing config that has no explicit choice", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeFileSync(
        configPath,
        JSON.stringify({
          agents: { defaults: { heartbeat: { target: "none" } } },
          plugins: {
            entries: {
              "memory-core": { config: { dreaming: { frequency: "0 4 * * *" } } },
            },
          },
          skills: { workshop: { approvalPolicy: "pending" } },
        }),
      );

      writeGatewayConfig({ configPath, gatewayPort: 18789 });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.agents.defaults.heartbeat).toMatchObject({ every: "0m", target: "none" });
      expect(config.plugins.entries["memory-core"].config.dreaming).toEqual({
        enabled: false,
        frequency: "0 4 * * *",
      });
      expect(config.skills.workshop).toEqual({
        approvalPolicy: "pending",
        autonomous: { mode: "off" },
      });
    });

    it("preserves explicit background-work settings", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeFileSync(
        configPath,
        JSON.stringify({
          agents: { defaults: { heartbeat: { every: "2h", lightContext: true } } },
          plugins: {
            entries: {
              "memory-core": { config: { dreaming: { enabled: true, frequency: "0 2 * * *" } } },
            },
          },
          skills: { workshop: { autonomous: { mode: "propose" } } },
        }),
      );

      writeGatewayConfig({ configPath, gatewayPort: 18789 });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.agents.defaults.heartbeat).toMatchObject({ every: "2h", lightContext: true });
      expect(config.plugins.entries["memory-core"].config.dreaming).toEqual({
        enabled: true,
        frequency: "0 2 * * *",
      });
      expect(config.skills.workshop.autonomous.mode).toBe("propose");
    });
  });

  describe("writeGatewayConfig - session access defaults", () => {
    it("preserves pre-upgrade visibility and delegation defaults for a new config", () => {
      const configPath = join(tmpDir, "openclaw.json");

      writeGatewayConfig({ configPath, gatewayPort: 18789 });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.tools.sessions.visibility).toBe("tree");
      expect(config.tools.agentToAgent.enabled).toBe(false);
      expect(config.tools.swarm).toBe(false);
      expect(config.agents.defaults.subagents.maxSpawnDepth).toBe(1);
      expect(config.tools.profile).toBe("full");
      expect(config.agents.defaults.sandbox.mode).toBe("off");
    });

    it("fills partial policies without replacing unrelated settings and is idempotent", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeFileSync(
        configPath,
        JSON.stringify({
          tools: {
            agentToAgent: { allow: ["main", "customer-service"] },
            swarm: { maxConcurrent: 3 },
          },
          agents: { defaults: { subagents: { maxConcurrent: 2 } } },
        }),
      );

      for (let attempt = 0; attempt < 2; attempt += 1) {
        writeGatewayConfig({ configPath, gatewayPort: 18789 });
        const config = JSON.parse(readFileSync(configPath, "utf-8"));
        expect(config.tools.sessions).toEqual({ visibility: "tree" });
        expect(config.tools.agentToAgent).toEqual({
          enabled: false,
          allow: ["main", "customer-service"],
        });
        expect(config.tools.swarm).toEqual({ enabled: false, maxConcurrent: 3 });
        expect(config.agents.defaults.subagents).toEqual({ maxConcurrent: 2, maxSpawnDepth: 1 });
      }
    });

    it.each([true, false, { enabled: true, maxConcurrent: 3 }, { enabled: false }])(
      "preserves explicitly configured access and swarm policy %j",
      (swarm) => {
        const configPath = join(tmpDir, "openclaw.json");
        writeFileSync(
          configPath,
          JSON.stringify({
            tools: {
              sessions: { visibility: "all" },
              agentToAgent: { enabled: true, allow: ["main", "customer-service"] },
              swarm,
            },
            agents: {
              defaults: { subagents: { maxSpawnDepth: 4, maxConcurrent: 2 } },
              entries: { main: { tools: { swarm: { enabled: true, maxConcurrent: 1 } } } },
            },
          }),
        );

        writeGatewayConfig({ configPath, gatewayPort: 18789 });

        const config = JSON.parse(readFileSync(configPath, "utf-8"));
        expect(config.tools.sessions).toEqual({ visibility: "all" });
        expect(config.tools.agentToAgent).toEqual({
          enabled: true,
          allow: ["main", "customer-service"],
        });
        expect(config.tools.swarm).toEqual(swarm);
        expect(config.agents.defaults.subagents).toEqual({ maxSpawnDepth: 4, maxConcurrent: 2 });
        expect(config.agents.entries.main.tools.swarm).toEqual({ enabled: true, maxConcurrent: 1 });
      },
    );
  });

  describe("writeGatewayConfig - retired messages policy", () => {
    it("does not write messages.suppressToolErrors", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeGatewayConfig({ configPath, gatewayPort: 18789 });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.messages?.suppressToolErrors).toBeUndefined();
    });

    it("preserves existing messages fields", () => {
      const configPath = join(tmpDir, "openclaw.json");
      writeFileSync(
        configPath,
        JSON.stringify({
          messages: {
            ackReaction: "👀",
            queue: { mode: "collect" },
          },
        }),
      );

      writeGatewayConfig({ configPath, gatewayPort: 18789 });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.messages.suppressToolErrors).toBeUndefined();
      expect(config.messages.ackReaction).toBe("👀");
      expect(config.messages.queue.mode).toBe("collect");
    });

    it.each([true, false])("removes pre-existing suppressToolErrors=%s", (suppressToolErrors) => {
      const configPath = join(tmpDir, "openclaw.json");
      writeFileSync(
        configPath,
        JSON.stringify({
          messages: {
            suppressToolErrors,
            ackReaction: "ok",
          },
        }),
      );

      writeGatewayConfig({ configPath, gatewayPort: 18789 });

      const config = JSON.parse(readFileSync(configPath, "utf-8"));
      expect(config.messages).toEqual({ ackReaction: "ok" });
    });
  });
});
