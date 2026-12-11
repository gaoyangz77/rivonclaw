import { applySnapshot, cast, types, type Instance } from "mobx-state-tree";
import type { BackendChannelAccount, ChannelAssignee, BackendChannelGroup, BackendChannelPeer } from "../../../api/backend-channels.js";

/**
 * State of the backend channels page (ADR-123 decisions 12 and 13).
 *
 * Page-local: the Backend owns the accounts and contacts and answers every question again, so this
 * store is rebuilt from those answers and keyed by ids. Components read ids and primitives from it
 * and look the node up again for each action.
 */

const PLATFORMS = ["FEISHU", "WECHAT"] as const;

const peerProps = {
  channelAccountId: types.string,
  platform: types.enumeration("BackendChannelPeerPlatform", [...PLATFORMS]),
  channelAccountName: types.maybeNull(types.string),
  peerId: types.string,
  /** The name the owner gave this recipient. */
  displayName: types.maybeNull(types.string),
  /** The person it belongs to, in effect (null: unassigned). */
  assignedUserId: types.maybeNull(types.string),
  assigneeName: types.maybeNull(types.string),
  /** False when the assignee is the default (a WeChat bot's manager) rather than a choice. */
  assignedExplicitly: types.boolean,
  status: types.enumeration("BackendChannelPeerStatus", ["PENDING", "APPROVED", "REJECTED"]),
  source: types.enumeration("BackendChannelPeerSource", ["OWNER_SCAN", "FIRST_MESSAGE", "DESKTOP_IMPORT", "DESKTOP_ALLOWLIST"]),
  requestPreview: types.maybeNull(types.string),
  requestedAt: types.string,
  decidedAt: types.maybeNull(types.string),
  lastInboundAt: types.maybeNull(types.string),
  chatSessionId: types.maybeNull(types.string),
};

const PeerModel = types.model("BackendChannelPeer", { id: types.identifier, ...peerProps });

/**
 * A recipient in the member's "assigned to me" list. A separate model with a plain id: the same
 * recipient can also sit under a managed account, and identifiers must stay unique in one tree.
 */
const AssignedPeerModel = types.model("BackendAssignedChannelPeer", { id: types.string, ...peerProps });

const SETUP_STATUSES = ["OK", "NEEDS_CHANGE", "NOTICE", "NOT_CHECKED"] as const;

/** One row of the Feishu setup check. The optional fields belong to the row's key. */
const FeishuSetupItemModel = types.model("BackendFeishuSetupItem", {
  key: types.enumeration("BackendFeishuSetupItemKey", [
    "PERMISSIONS",
    "MESSAGE_EVENT",
    "CARD_CALLBACK",
    "PUBLISHED",
    "VISIBILITY",
    "SELF_MANAGE_PERMISSION",
  ]),
  status: types.enumeration("BackendFeishuSetupItemStatus", [...SETUP_STATUSES]),
  missingScopes: types.array(types.string),
  cardCallbackProblem: types.maybeNull(types.enumeration("BackendFeishuCardCallbackProblem", ["URL", "NOT_SUBSCRIBED"])),
  visiblePeople: types.maybeNull(types.number),
  visibleDepartments: types.maybeNull(types.number),
  visibleGroups: types.maybeNull(types.number),
  onlyCreator: types.maybeNull(types.boolean),
});

/** What the last check of a Feishu app's configuration found. */
const FeishuSetupModel = types
  .model("BackendFeishuSetup", {
    outcome: types.enumeration("BackendFeishuSetupOutcome", ["READY", "NEEDS_CHANGES", "BLOCKED", "FAILED"]),
    checkedAt: types.string,
    appName: types.maybeNull(types.string),
    versionLabel: types.maybeNull(types.string),
    items: types.array(FeishuSetupItemModel),
    errorCode: types.maybeNull(types.number),
    errorMessage: types.maybeNull(types.string),
  })
  .views((self) => ({
    get needsChangeCount() {
      return self.items.filter((item) => item.status === "NEEDS_CHANGE").length;
    },
    get noticeCount() {
      return self.items.filter((item) => item.status === "NOTICE").length;
    },
    /** Rows that need a change first; the Backend's fixed order otherwise. */
    get orderedItems() {
      return [
        ...self.items.filter((item) => item.status === "NEEDS_CHANGE"),
        ...self.items.filter((item) => item.status !== "NEEDS_CHANGE"),
      ];
    },
  }));

const AccountModel = types
  .model("BackendChannelAccount", {
    id: types.identifier,
    platform: types.enumeration("BackendChannelPlatform", [...PLATFORMS]),
    platformAccountId: types.string,
    displayName: types.maybeNull(types.string),
    /** Feishu only: FEISHU or LARK, which developer console the app lives in. */
    feishuDomain: types.maybeNull(types.enumeration("BackendFeishuDomain", ["FEISHU", "LARK"])),
    /** Feishu only: what the last setup check found; null before the first check. */
    feishuSetup: types.maybeNull(FeishuSetupModel),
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
    /** The person who manages the connection (on WeChat, whoever its recipient is assigned to). */
    managerUserId: types.string,
    managerName: types.maybeNull(types.string),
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

/** The Feishu bot creation by scan in progress. Its QR page is Feishu's own; the page renders it as a code. */
const FeishuRegistrationModel = types.model("BackendFeishuRegistration", {
  loginId: types.string,
  qrcodeUrl: types.string,
  /** Feishu reports WAITING, CONFIRMED, EXPIRED and FAILED; the enum is the shared login state. */
  state: types.enumeration("BackendFeishuRegistrationState", [
    "WAITING",
    "SCANNED",
    "NEEDS_VERIFY_CODE",
    "CONFIRMED",
    "EXPIRED",
    "FAILED",
  ]),
  message: types.maybeNull(types.string),
});

/** A person of the account a recipient can be assigned to. */
const AssigneeModel = types.model("BackendChannelAssignee", {
  id: types.identifier,
  name: types.maybeNull(types.string),
  email: types.string,
});

/** Who is looking: an owner (the main account) manages everything; a member sees what is theirs. */
const ViewerModel = types.model("BackendChannelsViewer", {
  userId: types.string,
  isOwner: types.boolean,
});

export type ChannelsPhase = "loading" | "ready" | "disabled" | "failed";

export const BackendChannelsStore = types
  .model("BackendChannelsStore", {
    phase: types.optional(types.enumeration("BackendChannelsPhase", ["loading", "ready", "disabled", "failed"]), "loading"),
    groups: types.array(GroupModel),
    /** The last failure of a refresh or an action, as the person reads it. */
    error: types.maybeNull(types.string),
    login: types.maybeNull(WechatLoginModel),
    /** Separate from `login`: the two dialogs never share a loop. */
    feishuRegistration: types.maybeNull(FeishuRegistrationModel),
    viewer: types.maybeNull(ViewerModel),
    /** Sub-accounts an owner can assign recipients to. Empty for a member. */
    assignees: types.array(AssigneeModel),
    /** A member's recipients, across the accounts they do not necessarily manage. Empty for an owner. */
    assignedPeers: types.array(AssignedPeerModel),
  })
  .views((self) => ({
    get isOwner() {
      return self.viewer?.isOwner ?? false;
    },
    /** Whether the viewer may rename this account and its recipients: the owner, or the account's manager. */
    canManageAccount(accountId: string) {
      if (!self.viewer) return false;
      if (self.viewer.isOwner) return true;
      for (const group of self.groups) {
        const account = group.accounts.find((candidate) => candidate.id === accountId);
        if (account) return account.managerUserId === self.viewer.userId;
      }
      return false;
    },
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
      applyGroups(
        groups: readonly BackendChannelGroup[],
        peersByAccount: ReadonlyMap<string, readonly BackendChannelPeer[]>,
        extras: { assignedPeers: readonly BackendChannelPeer[]; assignees: readonly ChannelAssignee[] },
      ) {
        applySnapshot(
          self.groups,
          groups.map((group) => ({
            platform: group.platform,
            accounts: group.accounts.map((account) => accountSnapshot(account, peersByAccount.get(account.id) ?? [])),
          })),
        );
        applySnapshot(self.assignedPeers, extras.assignedPeers.map(peerSnapshot));
        applySnapshot(
          self.assignees,
          extras.assignees.map(({ id, name, email }) => ({ id, name: name ?? null, email })),
        );
        self.phase = "ready";
      },
      setViewer(viewer: { userId: string; isOwner: boolean } | null) {
        self.viewer = viewer ? cast(viewer) : null;
      },
      applyPeer(peer: BackendChannelPeer) {
        const existing = findPeer(peer.id);
        if (existing) applySnapshot(existing, peerSnapshot(peer));
        const assigned = self.assignedPeers.find((candidate) => candidate.id === peer.id);
        if (assigned) applySnapshot(assigned, peerSnapshot(peer));
      },
      /** Take an account's own fields from the Backend's answer; its contacts stay as they are. */
      applyAccount(account: BackendChannelAccount) {
        const existing = self.accountById(account.id);
        if (!existing) return;
        const { id: _id, peers: _peers, ...fields } = accountSnapshot(account, []);
        Object.assign(existing, fields);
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
      setFeishuRegistration(registration: { loginId: string; qrcodeUrl: string } | null) {
        self.feishuRegistration = registration
          ? cast({ loginId: registration.loginId, qrcodeUrl: registration.qrcodeUrl, state: "WAITING", message: null })
          : null;
      },
      updateFeishuRegistration(update: {
        state: Instance<typeof FeishuRegistrationModel>["state"];
        qrcodeUrl?: string | null;
        message?: string | null;
      }) {
        if (!self.feishuRegistration) return;
        self.feishuRegistration.state = update.state;
        if (update.qrcodeUrl) self.feishuRegistration.qrcodeUrl = update.qrcodeUrl;
        self.feishuRegistration.message = update.message ?? null;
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
    platform: peer.platform,
    channelAccountName: peer.channelAccountName ?? null,
    peerId: peer.peerId,
    displayName: peer.displayName ?? null,
    assignedUserId: peer.assignedUserId ?? null,
    assigneeName: peer.assigneeName ?? null,
    assignedExplicitly: peer.assignedExplicitly,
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
    feishuDomain: account.feishuDomain ?? null,
    feishuSetup: account.feishuSetup
      ? {
          outcome: account.feishuSetup.outcome,
          checkedAt: account.feishuSetup.checkedAt,
          appName: account.feishuSetup.appName ?? null,
          versionLabel: account.feishuSetup.versionLabel ?? null,
          errorCode: account.feishuSetup.errorCode ?? null,
          errorMessage: account.feishuSetup.errorMessage ?? null,
          items: account.feishuSetup.items.map((item) => ({
            key: item.key,
            status: item.status,
            missingScopes: [...item.missingScopes],
            cardCallbackProblem: item.cardCallbackProblem ?? null,
            visiblePeople: item.visiblePeople ?? null,
            visibleDepartments: item.visibleDepartments ?? null,
            visibleGroups: item.visibleGroups ?? null,
            onlyCreator: item.onlyCreator ?? null,
          })),
        }
      : null,
    status: account.status,
    statusMessage: account.statusMessage ?? null,
    lastConnectedAt: account.lastConnectedAt ?? null,
    lastInboundAt: account.lastInboundAt ?? null,
    pausedUntil: account.pausedUntil ?? null,
    contactPolicy: account.contactPolicy,
    managerUserId: account.managerUserId,
    managerName: account.managerName ?? null,
    createdAt: account.createdAt,
    peers: peers.map(peerSnapshot),
  };
}

export type IBackendChannelsStore = Instance<typeof BackendChannelsStore>;

export function createBackendChannelsStore(): IBackendChannelsStore {
  return BackendChannelsStore.create({});
}
