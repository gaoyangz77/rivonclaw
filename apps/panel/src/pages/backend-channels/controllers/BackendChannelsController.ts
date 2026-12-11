import { GQL } from "@rivonclaw/core";
import {
  isChannelsDisabledError,
  type BackendChannelPeer,
  type BackendChannelsApi,
  type ConnectFeishuInput,
  type FeishuRegistrationProgress,
  type WechatLoginProgress,
} from "../../../api/backend-channels.js";
import type { IBackendChannelsStore } from "../store/backend-channels-store.js";

/** How long the Feishu registration loop waits between two reads: the Backend answers at once, Feishu is asked about every 2 s. */
export const FEISHU_REGISTRATION_POLL_INTERVAL_MS = 2_000;

/** How often the account list refreshes while the page is open: status is live, not pushed. */
export const REFRESH_INTERVAL_MS = 15_000;

function blankToNull(name: string): string | null {
  const trimmed = name.trim();
  return trimmed === "" ? null : trimmed;
}

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export interface Viewer {
  userId: string;
  /** The main account of the business; every other login is a member. */
  isOwner: boolean;
}

export interface BackendChannelsControllerOptions {
  store: IBackendChannelsStore;
  api: BackendChannelsApi;
  /** Who is looking; null until the signed-in user is known. The page shows the member view meanwhile. */
  viewer?: Viewer | null;
  /** Where failures are reported besides the page's own banner. */
  reportError?: (what: string, error: unknown) => void;
  /** Wait between two Feishu registration reads; tests shorten it. */
  feishuRegistrationPollIntervalMs?: number;
}

/**
 * Drives the backend channels page: loads accounts and contacts, connects a Feishu app, runs the
 * WeChat QR login, disconnects, and decides on pending contacts.
 *
 * Only ids and primitives cross async boundaries; the MST store is read and written through its own
 * views and actions at the moment of use.
 */
export class BackendChannelsController {
  private readonly store: IBackendChannelsStore;
  private readonly api: BackendChannelsApi;
  private readonly reportError: (what: string, error: unknown) => void;
  private timer: ReturnType<typeof setInterval> | null = null;
  private stopped = false;
  /** Identifies the login the poll loop belongs to; a new login or a cancel invalidates the old loop. */
  private loginToken = 0;
  /** The same for the Feishu registration loop, which is independent of the WeChat login. */
  private registrationToken = 0;
  private readonly registrationPollIntervalMs: number;

  constructor(options: BackendChannelsControllerOptions) {
    this.store = options.store;
    this.api = options.api;
    this.reportError = options.reportError ?? ((what, error) => console.error(`[backend-channels] ${what}`, error));
    this.registrationPollIntervalMs = options.feishuRegistrationPollIntervalMs ?? FEISHU_REGISTRATION_POLL_INTERVAL_MS;
    this.store.setViewer(options.viewer ?? null);
  }

  /**
   * The signed-in user became known or changed. The owner and a member see different lists, so
   * a change of who is looking loads the page again.
   */
  async setViewer(viewer: Viewer | null): Promise<void> {
    const current = this.store.viewer;
    if (current?.userId === viewer?.userId && current?.isOwner === viewer?.isOwner) return;
    this.store.setViewer(viewer);
    if (!this.stopped && this.store.phase !== "loading") await this.refresh();
  }

  async start(): Promise<void> {
    this.stopped = false;
    await this.refresh();
    if (this.stopped || this.store.phase === "disabled") return;
    this.timer = setInterval(() => void this.refresh(), REFRESH_INTERVAL_MS);
  }

  stop(): void {
    this.stopped = true;
    this.loginToken++;
    this.registrationToken++;
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
  }

  /**
   * Load the accounts grouped by channel and the contacts of each account. The owner also gets the
   * people a contact can be assigned to; a member also gets the contacts assigned to them, which
   * can sit on accounts they do not manage.
   */
  async refresh(): Promise<void> {
    try {
      const isOwner = this.store.viewer?.isOwner ?? false;
      const [groups, assignedPeers, assignees] = await Promise.all([
        this.api.groups(),
        isOwner ? Promise.resolve([]) : this.api.assignedPeers(),
        isOwner ? this.api.assignees() : Promise.resolve([]),
      ]);
      const accountIds = groups.flatMap((group) => group.accounts.map((account) => account.id));
      const lists = await Promise.all(accountIds.map((id) => this.api.peers(id)));
      if (this.stopped) return;
      const peers = new Map<string, readonly BackendChannelPeer[]>(accountIds.map((id, index) => [id, lists[index]]));
      this.store.applyGroups(groups, peers, { assignedPeers, assignees });
      this.store.setError(null);
    } catch (error) {
      this.fail("refresh", error);
    }
  }

  /** Throws the Backend's refusal (bad secret, app id taken) so the form can show it. */
  async connectFeishu(input: ConnectFeishuInput): Promise<void> {
    try {
      await this.api.connectFeishu(input);
    } catch (error) {
      this.noteDisabled(error);
      throw error;
    }
    await this.refresh();
  }

  /**
   * Start creating a Feishu bot by scan and follow it until it ends. Throws when it cannot start
   * (a plan refusal included) so the dialog can show it; a start the person has since cancelled
   * or replaced is dropped silently.
   */
  async startFeishuRegistration(): Promise<void> {
    const token = ++this.registrationToken;
    this.store.setFeishuRegistration(null);
    try {
      const started = await this.api.startFeishuRegistration();
      if (token !== this.registrationToken) return;
      this.store.setFeishuRegistration({ loginId: started.loginId, qrcodeUrl: started.qrcodeUrl });
    } catch (error) {
      if (token !== this.registrationToken) return;
      this.noteDisabled(error);
      throw error;
    }
    await this.pollFeishuRegistration(token);
  }

  /** Stop following the registration (the dialog closed, or the person chose the manual form). */
  cancelFeishuRegistration(): void {
    this.registrationToken++;
    this.store.setFeishuRegistration(null);
  }

  /** Read until the registration ends, waiting between reads; a cancel or restart ends the loop. */
  private async pollFeishuRegistration(token: number): Promise<void> {
    while (token === this.registrationToken) {
      const loginId = this.store.feishuRegistration?.loginId;
      if (!loginId) return;
      let progress: FeishuRegistrationProgress;
      try {
        progress = await this.api.pollFeishuRegistration(loginId);
      } catch (error) {
        if (token !== this.registrationToken) return;
        this.noteDisabled(error);
        this.store.updateFeishuRegistration({ state: GQL.ChannelLoginState.Failed, message: messageOf(error) });
        this.reportError("pollFeishuRegistration", error);
        return;
      }
      if (token !== this.registrationToken) return;
      this.store.updateFeishuRegistration({ state: progress.state, qrcodeUrl: progress.qrcodeUrl, message: progress.message });
      if (progress.state === GQL.ChannelLoginState.Confirmed) {
        await this.refresh();
        return;
      }
      if (progress.state === GQL.ChannelLoginState.Expired || progress.state === GQL.ChannelLoginState.Failed) return;
      await new Promise<void>((resolve) => setTimeout(resolve, this.registrationPollIntervalMs));
    }
  }

  /** Start a login and follow it until it ends or needs the person. Throws when it cannot start. */
  async startWechatLogin(): Promise<void> {
    const token = ++this.loginToken;
    this.store.setLogin(null);
    try {
      const started = await this.api.startWechatLogin();
      if (token !== this.loginToken) return;
      this.store.setLogin({ loginId: started.loginId, qrcodeUrl: started.qrcodeUrl });
    } catch (error) {
      this.noteDisabled(error);
      throw error;
    }
    await this.pollLogin(token, null);
  }

  /** The number the phone shows, for a login in NEEDS_VERIFY_CODE. */
  async submitVerifyCode(code: string): Promise<void> {
    this.store.setVerifying(true);
    await this.pollLogin(this.loginToken, code);
  }

  /** Stop following the login (the person closed the dialog). */
  cancelWechatLogin(): void {
    this.loginToken++;
    this.store.setLogin(null);
  }

  /** Poll until the login ends or needs the person; each call waits on the Backend for up to ~8 s. */
  private async pollLogin(token: number, verifyCode: string | null): Promise<void> {
    let code = verifyCode;
    while (token === this.loginToken) {
      const loginId = this.store.login?.loginId;
      if (!loginId) return;
      let progress: WechatLoginProgress;
      try {
        progress = await this.api.pollWechatLogin(loginId, code);
      } catch (error) {
        if (token !== this.loginToken) return;
        this.noteDisabled(error);
        this.store.updateLogin({ state: GQL.ChannelLoginState.Failed, message: messageOf(error) });
        this.reportError("pollWechatLogin", error);
        return;
      }
      if (token !== this.loginToken) return;
      code = null;
      this.store.updateLogin({ state: progress.state, qrcodeUrl: progress.qrcodeUrl, message: progress.message });
      if (progress.state === GQL.ChannelLoginState.Confirmed) {
        await this.refresh();
        return;
      }
      if (
        progress.state === GQL.ChannelLoginState.NeedsVerifyCode ||
        progress.state === GQL.ChannelLoginState.Expired ||
        progress.state === GQL.ChannelLoginState.Failed
      ) {
        return;
      }
    }
  }

  async disconnect(accountId: string): Promise<void> {
    try {
      await this.api.disconnect(accountId);
    } catch (error) {
      this.fail("disconnect", error);
      return;
    }
    await this.refresh();
  }

  async approvePeer(peerRecordId: string): Promise<void> {
    await this.decide("approvePeer", () => this.api.approvePeer(peerRecordId));
  }

  async rejectPeer(peerRecordId: string): Promise<void> {
    await this.decide("rejectPeer", () => this.api.rejectPeer(peerRecordId));
  }

  /** Name (or, with a blank name, un-name) an account. True when the Backend accepted it. */
  async renameAccount(accountId: string, name: string): Promise<boolean> {
    return this.change("renameAccount", async () => {
      this.store.applyAccount(await this.api.renameAccount(accountId, blankToNull(name)));
    });
  }

  /**
   * Read a Feishu app's setup from Feishu again. The Backend stores the result on the account and answers
   * it, so the account's own fields are taken from the answer. True when the Backend accepted it (a check
   * that finds the app blocked or failed is still a result, not a refusal).
   */
  async checkFeishuSetup(accountId: string): Promise<boolean> {
    return this.change("checkFeishuSetup", async () => {
      this.store.applyAccount(await this.api.checkFeishuSetup(accountId));
    });
  }

  /** Name a contact. True when the Backend accepted it. */
  async renamePeer(peerRecordId: string, name: string): Promise<boolean> {
    return this.change("renamePeer", async () => {
      this.store.applyPeer(await this.api.renamePeer(peerRecordId, blankToNull(name)));
    });
  }

  /**
   * Assign a contact to a person of the account (null: nobody). Owner only. On WeChat the account's
   * manager follows the assignee, so the accounts are read again.
   */
  async assignPeer(peerRecordId: string, userId: string | null): Promise<boolean> {
    return this.change("assignPeer", async () => {
      const peer = await this.api.assignPeer(peerRecordId, userId);
      this.store.applyPeer(peer);
      if (peer.platform === GQL.ChannelPlatform.Wechat) await this.refresh();
    });
  }

  private async change(what: string, run: () => Promise<void>): Promise<boolean> {
    try {
      await run();
      this.store.setError(null);
      return true;
    } catch (error) {
      this.fail(what, error);
      return false;
    }
  }

  private async decide(what: string, run: () => Promise<BackendChannelPeer>): Promise<void> {
    try {
      this.store.applyPeer(await run());
      this.store.setError(null);
    } catch (error) {
      this.fail(what, error);
    }
  }

  private noteDisabled(error: unknown): void {
    if (isChannelsDisabledError(error)) this.store.setPhase("disabled");
  }

  private fail(what: string, error: unknown): void {
    if (isChannelsDisabledError(error)) {
      this.store.setPhase("disabled");
      return;
    }
    this.reportError(what, error);
    if (this.store.phase === "loading") this.store.setPhase("failed");
    this.store.setError(messageOf(error));
  }
}
