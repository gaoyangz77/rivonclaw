import { normalizeWeixinAccountId } from "@rivonclaw/core";
import type { ChannelAccount } from "@rivonclaw/storage";
import { readIndexedWeixinAccountIds, readWeixinStoredAccountFile } from "../channels/weixin-account-dedupe.js";
import {
  FEISHU_CHANNEL_ID,
  WEIXIN_CHANNEL_ID,
  type ChannelsExport,
  type ExportedRecipientsSnapshot,
  type FeishuExportAccount,
  type SkippedAccounts,
} from "./closeout-types.js";

/** Only these channels travel; every other channel type (and the app-managed Telegram account) stays. */
export const CLOSEOUT_CHANNEL_IDS = [WEIXIN_CHANNEL_ID, FEISHU_CHANNEL_ID] as const;

export interface ChannelsCollectorDeps {
  storage: {
    channelAccounts: { list(channelId: string): ChannelAccount[] };
    channelRecipients: {
      getRecipientMeta(channelId: string): Record<string, { label: string; isOwner: boolean }>;
    };
  };
  stateDir: string;
  /** Read-only recipients snapshot (`ChannelManager.buildAccountRecipientsSnapshot`). */
  recipientsFor(channelId: string, accountId: string): ExportedRecipientsSnapshot;
}

export interface ChannelsCollection {
  channels: ChannelsExport;
  skipped: SkippedAccounts;
}

function readFeishuCredentials(account: ChannelAccount): FeishuExportAccount | null {
  const { appId, appSecret, domain } = account.config as Record<string, unknown>;
  if (typeof appId !== "string" || !appId.trim()) return null;
  if (typeof appSecret !== "string" || !appSecret.trim()) return null;
  return { appId, appSecret, domain: domain === "lark" ? "lark" : "feishu" };
}

/**
 * Build the `channelsJson` export: WeChat credential files as stored, Feishu
 * credentials from SQLite, the names Desktop gave accounts and contacts, and
 * each account's recipients snapshot.
 *
 * An account whose credentials are missing or incomplete cannot be imported by
 * the backend; it is listed in `skipped` (ids only) instead of failing the
 * whole closeout. A credential file that exists but is unreadable throws.
 */
export async function collectChannels(deps: ChannelsCollectorDeps): Promise<ChannelsCollection> {
  const { storage, stateDir } = deps;
  const skipped: SkippedAccounts = { weixin: [], feishu: [] };
  const channels: ChannelsExport = {
    weixin: { accounts: {} },
    feishu: { accounts: {} },
    aliases: { accounts: [], recipients: [] },
    recipients: { [WEIXIN_CHANNEL_ID]: {}, [FEISHU_CHANNEL_ID]: {} },
  };

  // ── WeChat ──
  const weixinRows = storage.channelAccounts.list(WEIXIN_CHANNEL_ID);
  const weixinNames = new Map<string, string | null>();
  for (const row of weixinRows) weixinNames.set(normalizeWeixinAccountId(row.accountId), row.name);
  const weixinIds = new Set<string>(weixinNames.keys());
  for (const id of await readIndexedWeixinAccountIds(stateDir)) weixinIds.add(id);

  for (const accountId of [...weixinIds].sort()) {
    const account = await readWeixinStoredAccountFile(stateDir, accountId, "account");
    if (account === undefined) {
      skipped.weixin.push(accountId);
      continue;
    }
    const files: Record<string, unknown> = { [`${accountId}.json`]: account };
    const sync = await readWeixinStoredAccountFile(stateDir, accountId, "sync");
    if (sync !== undefined) files[`${accountId}.sync.json`] = sync;
    const contextTokens = await readWeixinStoredAccountFile(stateDir, accountId, "contextTokens");
    if (contextTokens !== undefined) files[`${accountId}.context-tokens.json`] = contextTokens;
    channels.weixin.accounts[accountId] = files;
    channels.recipients[WEIXIN_CHANNEL_ID]![accountId] = deps.recipientsFor(
      WEIXIN_CHANNEL_ID,
      accountId,
    );
    const name = weixinNames.get(accountId);
    if (name) channels.aliases.accounts.push({ channelId: WEIXIN_CHANNEL_ID, accountId, name });
  }

  // ── Feishu ──
  for (const row of storage.channelAccounts.list(FEISHU_CHANNEL_ID)) {
    const credentials = readFeishuCredentials(row);
    if (!credentials) {
      skipped.feishu.push(row.accountId);
      continue;
    }
    channels.feishu.accounts[row.accountId] = credentials;
    if (row.accountId === "default") channels.feishu.default = credentials;
    channels.recipients[FEISHU_CHANNEL_ID]![row.accountId] = deps.recipientsFor(
      FEISHU_CHANNEL_ID,
      row.accountId,
    );
    if (row.name) {
      channels.aliases.accounts.push({
        channelId: FEISHU_CHANNEL_ID,
        accountId: row.accountId,
        name: row.name,
      });
    }
  }

  // ── Contact names and owner flags (per channel, not per account) ──
  for (const channelId of CLOSEOUT_CHANNEL_IDS) {
    const meta = storage.channelRecipients.getRecipientMeta(channelId);
    for (const [recipientId, { label, isOwner }] of Object.entries(meta)) {
      if (label === "" && !isOwner) continue;
      channels.aliases.recipients.push({ channelId, recipientId, label, isOwner });
    }
  }

  return { channels, skipped };
}
