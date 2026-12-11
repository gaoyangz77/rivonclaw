import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import { backendChannelsApi, type BackendChannelAccount } from "../api/backend-channels.js";
import {
  fetchAllowlist,
  fetchChannelStatus,
  type ChannelsStatusSnapshot,
} from "../api/channels.js";
import { hostSupports } from "../host/index.js";
import { backendRouteOf, findRouteAccount } from "../lib/backend-channel-routes.js";
import { buildAccountsList } from "../lib/channel-accounts.js";
import { useEntityStore } from "../store/EntityStoreProvider.js";

export interface RouteOption {
  value: string;
  label: string;
}

/** The recipients of one channel account, as read once. */
export interface LoadedRecipients {
  channel: string;
  ids: readonly string[];
  options: readonly RouteOption[];
}

export interface NoticeRoutePicker {
  /** "None", every account a notice can be sent through, and the stored one if it is none of them. */
  channelOptions: RouteOption[];
  /** The chosen account's recipients, and the stored recipient if it is not among them. */
  recipientOptions: RouteOption[];
  /** Set once the chosen account's recipients are read, a new object per read: pickers fill in from it. */
  loadedRecipients: LoadedRecipients | null;
  /** The accounts are still being read. */
  loading: boolean;
  /** The chosen account is connected and has nobody to send to yet. */
  noRecipients: boolean;
  /** Why a list could not be read, in the seller's words; null when both were. */
  error: string | null;
  /** Read the accounts and the recipients again. */
  refresh: () => void;
}

/**
 * The choices of a "send notices to a channel account and a recipient on it" picker (CS escalation,
 * per shop or account setting, and a business developer's escalations).
 *
 * On the web the accounts and their approved recipients are the backend's (`agentChannel*`), read
 * only for a person who has channels (`backendChannels`). On the desktop they are the local ones:
 * the entity store's channel accounts and their allowlists. The calling component is an `observer`.
 */
export function useNoticeRoutePicker(
  channel: string,
  recipient: string,
  { active = true }: { active?: boolean } = {},
): NoticeRoutePicker {
  const { t } = useTranslation();
  const entityStore = useEntityStore();
  const onBackend = hostSupports("backendChannels");
  const onDesktop = hostSupports("channels");

  const [revision, setRevision] = useState(0);
  const [snapshot, setSnapshot] = useState<ChannelsStatusSnapshot | null>(null);
  const [accounts, setAccounts] = useState<BackendChannelAccount[] | null>(null);
  const [accountsFailed, setAccountsFailed] = useState(false);
  const [recipients, setRecipients] = useState<LoadedRecipients | null>(null);
  const [recipientsFailed, setRecipientsFailed] = useState(false);

  // Desktop: the gateway's status only overlays names on the accounts the entity store already has.
  useEffect(() => {
    if (!onDesktop) return;
    let cancelled = false;
    fetchChannelStatus(false)
      .then((next) => {
        if (!cancelled) setSnapshot(next);
      })
      .catch(() => {
        // Channel status unavailable: the accounts still render without runtime state.
      });
    return () => {
      cancelled = true;
    };
  }, [onDesktop]);

  useEffect(() => {
    if (!onBackend || !active) return;
    let cancelled = false;
    setAccountsFailed(false);
    backendChannelsApi
      .groups()
      .then((groups) => {
        if (cancelled) return;
        setAccounts(
          groups
            .flatMap((group) => group.accounts)
            // One still waiting to be switched over from the desktop app delivers nothing.
            .filter((account) => account.status !== GQL.ChannelConnectionStatus.Imported),
        );
      })
      .catch((error) => {
        if (cancelled) return;
        console.error("[notice-routes] could not load the channel accounts", error);
        setAccountsFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [onBackend, active, revision]);

  const backendAccounts = onBackend ? accounts : null;
  const chosen = backendAccounts ? findRouteAccount(channel, backendAccounts) : null;
  const chosenId = chosen?.id ?? null;

  useEffect(() => {
    setRecipients(null);
    setRecipientsFailed(false);
    if (!active) return;

    let read: Promise<{ id: string; name?: string | null }[]>;
    if (onBackend) {
      if (!chosenId) return;
      read = backendChannelsApi
        .peers(chosenId)
        .then((peers) =>
          peers
            .filter((peer) => peer.status === GQL.ChannelPeerStatus.Approved)
            .map((peer) => ({ id: peer.peerId, name: peer.displayName })),
        );
    } else {
      const separator = channel.indexOf(":");
      if (!onDesktop || separator <= 0 || separator === channel.length - 1) return;
      read = fetchAllowlist(channel.slice(0, separator), channel.slice(separator + 1)).then(
        (data) => data.allowlist.map((id) => ({ id, name: data.labels[id] })),
      );
    }

    let cancelled = false;
    read
      .then((list) => {
        if (cancelled) return;
        setRecipients({
          channel,
          ids: list.map((entry) => entry.id),
          options: list.map(({ id, name }) => ({
            value: id,
            label: name ? `${name} (${id})` : id,
          })),
        });
      })
      .catch((error) => {
        if (cancelled) return;
        console.error("[notice-routes] could not load the recipients", error);
        setRecipientsFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [onBackend, onDesktop, active, channel, chosenId, revision]);

  const loadedRecipients = recipients?.channel === channel ? recipients : null;
  const loading = onBackend && accounts === null && !accountsFailed;

  const accountOptions: RouteOption[] = backendAccounts
    ? backendAccounts.map((account) => ({
        // The stored value stands for its account, so showing it does not rewrite it.
        value: account === chosen ? channel : backendRouteOf(account),
        label: `${t(`backendChannels.platform.${account.platform}.name`)} - ${
          account.displayName ||
          t("backendChannels.account.fallbackName", { id: account.platformAccountId })
        }`,
      }))
    : onDesktop
      ? buildAccountsList(entityStore.channelAccounts, snapshot, t).map(
          ({ channelId, channelLabel, account }) => ({
            value: `${channelId}:${account.accountId}`,
            label: `${channelLabel} - ${account.name || account.accountId}`,
          }),
        )
      : [];
  const channelOptions = [{ value: "", label: t("common.none") }, ...accountOptions];
  if (channel && !channelOptions.some((option) => option.value === channel)) {
    // It is called disconnected only once the accounts are known.
    const label = loading
      ? t("common.loading")
      : accountsFailed
        ? channel
        : `${channel} (${t("crons.channelDisconnected")})`;
    channelOptions.push({ value: channel, label });
  }

  const recipientOptions = [...(loadedRecipients?.options ?? [])];
  if (recipient && !recipientOptions.some((option) => option.value === recipient)) {
    recipientOptions.push({ value: recipient, label: recipient });
  }

  const refresh = useCallback(() => setRevision((current) => current + 1), []);

  return {
    channelOptions,
    recipientOptions,
    loadedRecipients,
    loading,
    noRecipients: Boolean(chosenId && loadedRecipients && recipientOptions.length === 0),
    error:
      onBackend && accountsFailed
        ? t("backendChannels.loadFailed")
        : recipientsFailed
          ? t("shopSettings.groups.csEscalationRoute.recipientsFailed")
          : null,
    refresh,
  };
}
