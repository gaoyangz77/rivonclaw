import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { ChannelAccount } from "@rivonclaw/storage";
import { collectChannels, type ChannelsCollectorDeps } from "../collect-channels.js";

let stateDir: string;

beforeEach(() => {
  stateDir = mkdtempSync(join(tmpdir(), "closeout-channels-"));
  mkdirSync(join(stateDir, "openclaw-weixin", "accounts"), { recursive: true });
});
afterEach(() => rmSync(stateDir, { recursive: true, force: true }));

function account(
  channelId: string,
  accountId: string,
  name: string | null,
  config: Record<string, unknown> = {},
): ChannelAccount {
  return { channelId, accountId, name, config, createdAt: 0, updatedAt: 0 };
}

function weixinFile(name: string, content: unknown) {
  writeFileSync(join(stateDir, "openclaw-weixin", "accounts", name), JSON.stringify(content));
}

function deps(
  accounts: ChannelAccount[],
  meta: Record<string, Record<string, { label: string; isOwner: boolean }>> = {},
): ChannelsCollectorDeps {
  return {
    stateDir,
    storage: {
      channelAccounts: { list: (channelId) => accounts.filter((a) => a.channelId === channelId) },
      channelRecipients: { getRecipientMeta: (channelId) => meta[channelId] ?? {} },
    },
    recipientsFor: (channelId, accountId) => ({
      allowlist: [`${channelId}:${accountId}`],
      labels: {},
      owners: {},
      pairingRequests: [],
    }),
  };
}

describe("collectChannels", () => {
  it("exports WeChat files as stored under the canonical id, from canonical and legacy filenames", async () => {
    // canonical on disk
    weixinFile("aaa-im-bot.json", { token: "t1", baseUrl: "https://x", userId: "u1" });
    weixinFile("aaa-im-bot.sync.json", { get_updates_buf: "buf1" });
    weixinFile("aaa-im-bot.context-tokens.json", { peer1: "ctx1" });
    // legacy raw id on disk, account row stored canonical
    weixinFile("bbb@im.bot.json", { token: "t2", baseUrl: "https://y", userId: "u2" });
    weixinFile("bbb@im.bot.context-tokens.json", { peer2: "ctx2" });
    writeFileSync(join(stateDir, "openclaw-weixin", "accounts.json"), JSON.stringify(["aaa@im.bot"]));

    const { channels, skipped } = await collectChannels(
      deps([
        account("openclaw-weixin", "aaa-im-bot", "Shop A"),
        account("openclaw-weixin", "bbb@im.bot", null),
      ]),
    );

    expect(Object.keys(channels.weixin.accounts)).toEqual(["aaa-im-bot", "bbb-im-bot"]);
    expect(channels.weixin.accounts["aaa-im-bot"]).toEqual({
      "aaa-im-bot.json": { token: "t1", baseUrl: "https://x", userId: "u1" },
      "aaa-im-bot.sync.json": { get_updates_buf: "buf1" },
      "aaa-im-bot.context-tokens.json": { peer1: "ctx1" },
    });
    // keys are the dash id even though the files on disk carry the raw name; absent sync is omitted
    expect(channels.weixin.accounts["bbb-im-bot"]).toEqual({
      "bbb-im-bot.json": { token: "t2", baseUrl: "https://y", userId: "u2" },
      "bbb-im-bot.context-tokens.json": { peer2: "ctx2" },
    });
    expect(skipped.weixin).toEqual([]);
    expect(channels.recipients["openclaw-weixin"]!["aaa-im-bot"]!.allowlist).toEqual([
      "openclaw-weixin:aaa-im-bot",
    ]);
    expect(channels.aliases.accounts).toEqual([
      { channelId: "openclaw-weixin", accountId: "aaa-im-bot", name: "Shop A" },
    ]);
  });

  it("lists a WeChat account with no credential file as skipped instead of exporting it", async () => {
    const { channels, skipped } = await collectChannels(
      deps([account("openclaw-weixin", "ghost-im-bot", "Ghost")]),
    );
    expect(channels.weixin.accounts).toEqual({});
    expect(skipped.weixin).toEqual(["ghost-im-bot"]);
  });

  it("fails on a credential file that exists but is not valid JSON", async () => {
    writeFileSync(join(stateDir, "openclaw-weixin", "accounts", "bad-im-bot.json"), "{not json");
    await expect(
      collectChannels(deps([account("openclaw-weixin", "bad-im-bot", null)])),
    ).rejects.toThrow();
  });

  it("exports Feishu default and named accounts, keyed by Desktop account id", async () => {
    const { channels, skipped } = await collectChannels(
      deps([
        account("feishu", "default", "Main bot", { appId: "cli_a", appSecret: "sec_a", domain: "feishu" }),
        account("feishu", "feishu-cli_b-1a2b3c4d", null, { appId: "cli_b", appSecret: "sec_b", domain: "lark" }),
        account("feishu", "broken", "No secret", { appId: "cli_c" }),
      ]),
    );
    expect(channels.feishu.accounts).toEqual({
      default: { appId: "cli_a", appSecret: "sec_a", domain: "feishu" },
      "feishu-cli_b-1a2b3c4d": { appId: "cli_b", appSecret: "sec_b", domain: "lark" },
    });
    expect(channels.feishu.default).toEqual({ appId: "cli_a", appSecret: "sec_a", domain: "feishu" });
    expect(skipped.feishu).toEqual(["broken"]);
    expect(channels.aliases.accounts).toContainEqual({
      channelId: "feishu",
      accountId: "default",
      name: "Main bot",
    });
  });

  it("omits feishu.default when there is no default account", async () => {
    const { channels } = await collectChannels(
      deps([account("feishu", "feishu-x-1", null, { appId: "a", appSecret: "b" })]),
    );
    expect(channels.feishu.default).toBeUndefined();
    expect(channels.feishu.accounts["feishu-x-1"]!.domain).toBe("feishu");
  });

  it("exports contact labels and owner flags for WeChat and Feishu only, and never the telegram account", async () => {
    const { channels } = await collectChannels(
      deps(
        [account("telegram", "rivonclaw-support", "RivonClaw Support")],
        {
          "openclaw-weixin": {
            peerA: { label: "Alice", isOwner: true },
            peerB: { label: "", isOwner: false },
          },
          feishu: { ou_1: { label: "", isOwner: true } },
          telegram: { tg1: { label: "Support operator", isOwner: true } },
        },
      ),
    );
    expect(channels.aliases.recipients).toEqual([
      { channelId: "openclaw-weixin", recipientId: "peerA", label: "Alice", isOwner: true },
      { channelId: "feishu", recipientId: "ou_1", label: "", isOwner: true },
    ]);
    expect(channels.aliases.accounts).toEqual([]);
    expect(JSON.stringify(channels)).not.toContain("rivonclaw-support");
  });
});
