import { applySnapshot, cast, types, type Instance } from "mobx-state-tree";
import type { BackendChannelAccount, BackendChannelGroup, BackendChannelPeer } from "../../../api/backend-channels.js";

/**
 * State of the backend channels page (ADR-123 decisions 12 and 13).
 *
 * Page-local: the Backend owns the accounts and contacts and answers every question again, so this
 * store is rebuilt from those answers and keyed by ids. Components read ids and primitives from it
 * and look the node up again for each action.
 */

const PLATFORMS = ["FEISHU", "WECHAT"] as const;

const PeerModel = types.model("BackendChannelPeer", {
  id: types.identifier,
  channelAccountId: types.string,
  peerId: types.string,
  displayName: types.maybeNull(types.string),
  status: types.enumeration("BackendChannelPeerStatus", ["PENDING", "APPROVED", "REJECTED"]),
  source: types.enumeration("BackendChannelPeerSource", ["OWNER_SCAN", "FIRST_MESSAGE", "DESKTOP_IMPORT"]),
  requestPreview: types.maybeNull(types.string),
  requestedAt: types.string,
  decidedAt: types.maybeNull(types.string),
  lastInboundAt: types.maybeNull(types.string),
  chatSessionId: types.maybeNull(types.string),
});

const AccountModel = types
  .model("BackendChannelAccount", {
    id: types.identifier,
    platform: types.enumeration("BackendChannelPlatform", [...PLATFORMS]),
    platformAccountId: types.string,
    displayName: types.maybeNull(types.string),
    status: types.enumeration("BackendChannelConnectionStatus", [
      "CONNECTING",
      "CONNECTED",
      "RECONNECTING",
      "PAUSED",
      "FAILED",
      "OFFLINE",
    ]),
    statusMessage: types.maybeNull(types.string),
    lastConnectedAt: types.maybeNull(types.string),
    lastInboundAt: types.maybeNull(types.string),
    pausedUntil: types.maybeNull(types.string),
    contactPolicy: types.enumeration("BackendChannelContactPolicy", ["OPEN", "APPROVAL"]),
    createdAt: types.string,
    peers: types.array(PeerModel),
  })
  .views((self) => ({
    get pendingPeers() {
      return self.peers.filter((peer) => peer.status === "PENDING");
    },
    get decidedPeers() {
      return self.peers.filter((peer) => peer.status !== "PENDING");
    },
  }));

const GroupModel = types.model("BackendChannelGroup", {
  platform: types.enumeration("BackendChannelGroupPlatform", [...PLATFORMS]),
  accounts: types.array(AccountModel),
});

/** The WeChat login in progress. Its QR page is the URL WeChat shows; the page renders it as a code. */
const WechatLoginModel = types.model("BackendWechatLogin", {
  loginId: types.string,
  qrcodeUrl: types.string,
  state: types.enumeration("BackendWechatLoginState", [
    "WAITING",
    "SCANNED",
    "NEEDS_VERIFY_CODE",
    "CONFIRMED",
    "EXPIRED",
    "FAILED",
  ]),
  message: types.maybeNull(types.string),
  /** A verify code was sent and its answer has not come back. */
  verifying: false,
});

export type ChannelsPhase = "loading" | "ready" | "disabled" | "failed";

export const BackendChannelsStore = types
  .model("BackendChannelsStore", {
    phase: types.optional(types.enumeration("BackendChannelsPhase", ["loading", "ready", "disabled", "failed"]), "loading"),
    groups: types.array(GroupModel),
    /** The last failure of a refresh or an action, as the person reads it. */
    error: types.maybeNull(types.string),
    login: types.maybeNull(WechatLoginModel),
  })
  .views((self) => ({
    /** One account, or undefined. Look it up again for each use: a refresh replaces the nodes. */
    accountById(accountId: string) {
      for (const group of self.groups) {
        const account = group.accounts.find((candidate) => candidate.id === accountId);
        if (account) return account;
      }
      return undefined;
    },
    get accountCount() {
      return self.groups.reduce((total, group) => total + group.accounts.length, 0);
    },
    get pendingCount() {
      return self.groups.reduce(
        (total, group) => total + group.accounts.reduce((sum, account) => sum + account.pendingPeers.length, 0),
        0,
      );
    },
  }))
  .actions((self) => {
    function findPeer(peerRecordId: string) {
      for (const group of self.groups) {
        for (const account of group.accounts) {
          const peer = account.peers.find((candidate) => candidate.id === peerRecordId);
          if (peer) return peer;
        }
      }
      return null;
    }
    return {
      setPhase(phase: ChannelsPhase) {
        self.phase = phase;
      },
      setError(error: string | null) {
        self.error = error;
      },
      /** Replace the whole list with the Backend's answer: accounts and their contacts. */
      applyGroups(groups: readonly BackendChannelGroup[], peersByAccount: ReadonlyMap<string, readonly BackendChannelPeer[]>) {
        applySnapshot(
          self.groups,
          groups.map((group) => ({
            platform: group.platform,
            accounts: group.accounts.map((account) => accountSnapshot(account, peersByAccount.get(account.id) ?? [])),
          })),
        );
        self.phase = "ready";
      },
      applyPeer(peer: BackendChannelPeer) {
        const existing = findPeer(peer.id);
        if (existing) applySnapshot(existing, peerSnapshot(peer));
      },
      setLogin(login: { loginId: string; qrcodeUrl: string; state?: string; message?: string | null } | null) {
        self.login = login
          ? cast({ loginId: login.loginId, qrcodeUrl: login.qrcodeUrl, state: login.state ?? "WAITING", message: login.message ?? null })
          : null;
      },
      updateLogin(update: { state: Instance<typeof WechatLoginModel>["state"]; qrcodeUrl?: string | null; message?: string | null }) {
        if (!self.login) return;
        self.login.state = update.state;
        if (update.qrcodeUrl) self.login.qrcodeUrl = update.qrcodeUrl;
        self.login.message = update.message ?? null;
        self.login.verifying = false;
      },
      setVerifying(verifying: boolean) {
        if (self.login) self.login.verifying = verifying;
      },
    };
  });

function peerSnapshot(peer: BackendChannelPeer) {
  return {
    id: peer.id,
    channelAccountId: peer.channelAccountId,
    peerId: peer.peerId,
    displayName: peer.displayName ?? null,
    status: peer.status,
    source: peer.source,
    requestPreview: peer.requestPreview ?? null,
    requestedAt: peer.requestedAt,
    decidedAt: peer.decidedAt ?? null,
    lastInboundAt: peer.lastInboundAt ?? null,
    chatSessionId: peer.chatSessionId ?? null,
  };
}

function accountSnapshot(account: BackendChannelAccount, peers: readonly BackendChannelPeer[]) {
  return {
    id: account.id,
    platform: account.platform,
    platformAccountId: account.platformAccountId,
    displayName: account.displayName ?? null,
    status: account.status,
    statusMessage: account.statusMessage ?? null,
    lastConnectedAt: account.lastConnectedAt ?? null,
    lastInboundAt: account.lastInboundAt ?? null,
    pausedUntil: account.pausedUntil ?? null,
    contactPolicy: account.contactPolicy,
    createdAt: account.createdAt,
    peers: peers.map(peerSnapshot),
  };
}

export type IBackendChannelsStore = Instance<typeof BackendChannelsStore>;

export function createBackendChannelsStore(): IBackendChannelsStore {
  return BackendChannelsStore.create({});
}
