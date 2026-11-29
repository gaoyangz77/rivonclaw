import { GQL } from "@rivonclaw/core";
import {
  isChannelsDisabledError,
  type BackendChannelPeer,
  type BackendChannelsApi,
  type ConnectFeishuInput,
  type WechatLoginProgress,
} from "../../../api/backend-channels.js";
import type { IBackendChannelsStore } from "../store/backend-channels-store.js";

/** How often the account list refreshes while the page is open: status is live, not pushed. */
export const REFRESH_INTERVAL_MS = 15_000;

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export interface BackendChannelsControllerOptions {
  store: IBackendChannelsStore;
  api: BackendChannelsApi;
  /** Where failures are reported besides the page's own banner. */
  reportError?: (what: string, error: unknown) => void;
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

  constructor(options: BackendChannelsControllerOptions) {
    this.store = options.store;
    this.api = options.api;
    this.reportError = options.reportError ?? ((what, error) => console.error(`[backend-channels] ${what}`, error));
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
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
  }

  /** Load the accounts grouped by channel, then the contacts of each account. */
  async refresh(): Promise<void> {
    try {
      const groups = await this.api.groups();
      const accountIds = groups.flatMap((group) => group.accounts.map((account) => account.id));
      const lists = await Promise.all(accountIds.map((id) => this.api.peers(id)));
      if (this.stopped) return;
      const peers = new Map<string, readonly BackendChannelPeer[]>(accountIds.map((id, index) => [id, lists[index]]));
      this.store.applyGroups(groups, peers);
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
