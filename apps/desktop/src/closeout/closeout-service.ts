import { createLogger } from "@rivonclaw/logger";
import type { AuthSessionManager } from "../auth/session.js";
import { normalizeWeixinAccountId } from "@rivonclaw/core";
import { collectChannels, type ChannelsCollectorDeps } from "./collect-channels.js";
import { collectScheduledTasks, type CronRpc } from "./collect-scheduled-tasks.js";
import { DESKTOP_CLOSEOUT_STATUS_QUERY } from "./closeout-queries.js";
import {
  buildSubmitInput,
  uploadCloseout,
  type CloseoutSubmission,
} from "./closeout-upload.js";
import {
  CloseoutError,
  FEISHU_CHANNEL_ID,
  WEIXIN_CHANNEL_ID,
  type CloseoutReason,
  type CloseoutSnapshot,
  type CloseoutSubmitResult,
  type DesktopCloseoutCommand,
  type DesktopCloseoutReceipt,
  type DesktopCloseoutStatus,
} from "./closeout-types.js";

const log = createLogger("closeout");

/** Local copy of "this device has submitted"; the backend answer overrides it once reachable. */
export const CLOSEOUT_SUBMITTED_SETTING_KEY = "_internal.desktop_closeout_submitted_at";

/** Waits between attempts to report a finished release. */
const DEFAULT_RELEASE_UPLOAD_RETRY_DELAYS_MS = [2_000, 10_000, 30_000];

export interface CloseoutStatusSink {
  setCloseoutEnabled(enabled: boolean): void;
  setCloseoutSubmittedAt(submittedAt: string): void;
  setCloseoutLastReleasedAt(releasedAt: string): void;
}

export interface CloseoutServiceDeps {
  authSession: Pick<AuthSessionManager, "graphqlFetch" | "getAccessToken">;
  locale: string;
  deviceId: string;
  appVersion: string;
  settings: {
    get(key: string): string | undefined;
    set(key: string, value: string): void;
    delete(key: string): boolean;
  };
  status: CloseoutStatusSink;
  getStateDir(): string;
  /** The gateway RPC client, or null while the gateway is not connected. */
  getRpc(): CronRpc | null;
  channels: Pick<ChannelsCollectorDeps, "storage" | "recipientsFor"> & {
    removeAccountAndWait(channelId: string, accountId: string): Promise<void>;
  };
  now?: () => Date;
  releaseUploadRetryDelaysMs?: readonly number[];
  sleep?: (ms: number) => Promise<void>;
}

interface PendingRelease {
  snapshot: CloseoutSnapshot;
  targets: Array<{ channelId: string; accountId: string }>;
  /** Set once every target is removed; the upload retries reuse it. */
  releasedAt?: string;
}

/** "2026-12-02T10:00:00.000Z" -> "2026-12-02T10:00:00.000+00:00" (explicit offset). */
function toOffsetIso(date: Date): string {
  return date.toISOString().replace(/Z$/, "+00:00");
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export class CloseoutService {
  private tail: Promise<unknown> = Promise.resolve();
  private readonly releasesInFlight = new Map<string, Promise<void>>();
  private readonly releasesCompleted = new Set<string>();
  private readonly pendingReleases = new Map<string, PendingRelease>();

  constructor(private readonly deps: CloseoutServiceDeps) {}

  /** Serialize collection, upload and removal: a release must not remove files a submit is reading. */
  private enqueue<T>(job: () => Promise<T>): Promise<T> {
    const run = this.tail.then(job, job);
    this.tail = run.catch(() => undefined);
    return run;
  }

  /**
   * Turn the gate on and read what this device already knows: a device that
   * submitted before starts in deprecated mode without a network round trip.
   */
  start(): void {
    this.deps.status.setCloseoutEnabled(true);
    const submittedAt = this.deps.settings.get(CLOSEOUT_SUBMITTED_SETTING_KEY);
    if (submittedAt) this.deps.status.setCloseoutSubmittedAt(submittedAt);
    log.info("Closeout gate started", { submittedLocally: Boolean(submittedAt) });
  }

  /**
   * Ask the backend whether this device has submitted. The backend is
   * authoritative (a reinstall loses the local flag); an unreachable backend
   * leaves the local answer in place.
   */
  async confirmWithBackend(): Promise<void> {
    if (!this.deps.authSession.getAccessToken()) return;
    const data = await this.deps.authSession.graphqlFetch<{
      desktopCloseoutStatus: DesktopCloseoutStatus;
    }>(DESKTOP_CLOSEOUT_STATUS_QUERY, { deviceId: this.deps.deviceId });
    const status = data.desktopCloseoutStatus;
    if (!status) throw new Error("desktopCloseoutStatus returned no status");
    if (status.submitted && status.submittedAt) {
      this.deps.settings.set(CLOSEOUT_SUBMITTED_SETTING_KEY, status.submittedAt);
      this.deps.status.setCloseoutSubmittedAt(status.submittedAt);
    } else {
      this.deps.settings.delete(CLOSEOUT_SUBMITTED_SETTING_KEY);
      this.deps.status.setCloseoutSubmittedAt("");
    }
    if (status.lastReleasedAt) this.deps.status.setCloseoutLastReleasedAt(status.lastReleasedAt);
    if (status.lastReleaseRequestId) this.releasesCompleted.add(status.lastReleaseRequestId);
    log.info("Closeout status confirmed with backend", {
      submitted: status.submitted,
      lastReleaseRequestId: status.lastReleaseRequestId,
    });
  }

  /**
   * `confirmWithBackend` for callers with nobody to report to (startup, a new
   * sign-in): a failure is logged and the local answer stays in force.
   */
  confirmWithBackendInBackground(): void {
    this.confirmWithBackend().catch((error: unknown) => {
      log.warn("Could not confirm closeout status with the backend", {
        error: errorMessage(error),
      });
    });
  }

  /** Collect everything this device holds for the backend. */
  async collectSnapshot(): Promise<CloseoutSnapshot> {
    if (!this.deps.deviceId || this.deps.deviceId === "unknown") {
      throw new CloseoutError("DEVICE_ID_UNKNOWN", "This device has no identity to submit under");
    }
    const rpc = this.deps.getRpc();
    if (!rpc) {
      throw new CloseoutError(
        "GATEWAY_NOT_READY",
        "The gateway is not connected, so scheduled tasks cannot be read",
      );
    }
    const { channels, skipped } = await collectChannels({
      storage: this.deps.channels.storage,
      stateDir: this.deps.getStateDir(),
      recipientsFor: this.deps.channels.recipientsFor,
    });
    const { scheduledTasks, files, filesOverTotalCap } = await collectScheduledTasks(rpc);
    log.info("Closeout snapshot collected", {
      weixinAccounts: Object.keys(channels.weixin.accounts).length,
      feishuAccounts: Object.keys(channels.feishu.accounts).length,
      skippedWeixin: skipped.weixin,
      skippedFeishu: skipped.feishu,
      scheduledTasks: scheduledTasks.cronJobs.length,
      files: files.length,
      filesOverTotalCap,
    });
    return { channels, skipped, scheduledTasks, files, filesOverTotalCap };
  }

  private async upload(submission: CloseoutSubmission): Promise<DesktopCloseoutReceipt> {
    if (!this.deps.authSession.getAccessToken()) {
      throw new CloseoutError("NOT_SIGNED_IN", "Sign in before migrating to the web version");
    }
    const input = buildSubmitInput(submission);
    try {
      return await uploadCloseout(this.deps.authSession, this.deps.locale, input);
    } catch (error) {
      throw new CloseoutError("UPLOAD_FAILED", errorMessage(error), { cause: error });
    }
  }

  private markSubmitted(submittedAt: string): void {
    this.deps.settings.set(CLOSEOUT_SUBMITTED_SETTING_KEY, submittedAt);
    this.deps.status.setCloseoutSubmittedAt(submittedAt);
  }

  /** The "Migrate to the web version" click: collect, upload, then enter deprecated mode. */
  submitUserMigration(): Promise<CloseoutSubmitResult> {
    return this.enqueue(async () => {
      if (!this.deps.authSession.getAccessToken()) {
        throw new CloseoutError("NOT_SIGNED_IN", "Sign in before migrating to the web version");
      }
      const snapshot = await this.collectSnapshot();
      const receipt = await this.upload({
        snapshot,
        deviceId: this.deps.deviceId,
        appVersion: this.deps.appVersion,
        reason: "USER_MIGRATION" satisfies CloseoutReason,
      });
      this.markSubmitted(receipt.submittedAt);
      log.info("Closeout submitted", {
        wechatAccounts: receipt.wechatAccounts,
        feishuAccounts: receipt.feishuAccounts,
        scheduledTasks: receipt.scheduledTasks,
        files: receipt.files,
      });
      return {
        receipt,
        skipped: snapshot.skipped,
        filesOverTotalCap: snapshot.filesOverTotalCap,
      };
    });
  }

  /**
   * Answer a backend "release channels" command: snapshot, remove the listed
   * accounts (waiting until their files are gone), then report the instant the
   * removal finished. A repeated `requestId` does nothing once done and joins
   * the run while one is in flight.
   */
  handleReleaseCommand(command: DesktopCloseoutCommand): Promise<void> {
    if (command.kind !== "RELEASE_CHANNELS") {
      log.warn("Ignoring unknown closeout command", { requestId: command.requestId, kind: command.kind });
      return Promise.resolve();
    }
    if (this.releasesCompleted.has(command.requestId)) {
      log.info("Release command already handled", { requestId: command.requestId });
      return Promise.resolve();
    }
    const running = this.releasesInFlight.get(command.requestId);
    if (running) return running;
    const run = this.enqueue(() => this.runRelease(command)).finally(() => {
      this.releasesInFlight.delete(command.requestId);
    });
    this.releasesInFlight.set(command.requestId, run);
    return run;
  }

  private async runRelease(command: DesktopCloseoutCommand): Promise<void> {
    const { requestId } = command;
    let pending = this.pendingReleases.get(requestId);
    if (!pending) {
      const snapshot = await this.collectSnapshot();
      pending = { snapshot, targets: selectReleaseTargets(snapshot, command.channelAccountIds) };
      this.pendingReleases.set(requestId, pending);
    }

    if (!pending.releasedAt) {
      for (const target of pending.targets) {
        try {
          await this.deps.channels.removeAccountAndWait(target.channelId, target.accountId);
        } catch (error) {
          log.error("Could not remove channel account for release", {
            requestId,
            channelId: target.channelId,
            accountId: target.accountId,
            error: errorMessage(error),
          });
          throw new CloseoutError("RELEASE_FAILED", errorMessage(error), { cause: error });
        }
      }
      pending.releasedAt = toOffsetIso((this.deps.now ?? (() => new Date()))());
      log.info("Channel accounts released locally", {
        requestId,
        accounts: pending.targets.length,
      });
    }

    const receipt = await this.uploadReleaseWithRetry(requestId, pending);
    this.pendingReleases.delete(requestId);
    this.releasesCompleted.add(requestId);
    this.deps.status.setCloseoutLastReleasedAt(pending.releasedAt);
    this.markSubmitted(receipt.submittedAt);
    log.info("Release reported", { requestId, releasedAt: pending.releasedAt });
  }

  private async uploadReleaseWithRetry(
    requestId: string,
    pending: PendingRelease,
  ): Promise<DesktopCloseoutReceipt> {
    const delays = this.deps.releaseUploadRetryDelaysMs ?? DEFAULT_RELEASE_UPLOAD_RETRY_DELAYS_MS;
    const sleep = this.deps.sleep ?? ((ms: number) => new Promise<void>((r) => setTimeout(r, ms)));
    for (let attempt = 0; ; attempt++) {
      try {
        return await this.upload({
          snapshot: pending.snapshot,
          deviceId: this.deps.deviceId,
          appVersion: this.deps.appVersion,
          reason: "RELEASE_REQUEST",
          releaseRequestId: requestId,
          releasedAt: pending.releasedAt,
        });
      } catch (error) {
        const delay = delays[attempt];
        log.error("Could not report the release to the backend", {
          requestId,
          attempt: attempt + 1,
          willRetry: delay !== undefined,
          error: errorMessage(error),
        });
        // The accounts are already gone from this machine and the snapshot exists only in
        // memory (it holds secrets, so it is never written down): keep it for the next attempt.
        if (delay === undefined) throw error;
        await sleep(delay);
      }
    }
  }
}

/**
 * The exported accounts a command names; an empty list means every exported
 * WeChat and Feishu account. Accounts that could not be exported stay put.
 */
export function selectReleaseTargets(
  snapshot: CloseoutSnapshot,
  channelAccountIds: readonly string[],
): Array<{ channelId: string; accountId: string }> {
  const all = [
    ...Object.keys(snapshot.channels.weixin.accounts).map((accountId) => ({
      channelId: WEIXIN_CHANNEL_ID,
      accountId,
    })),
    ...Object.keys(snapshot.channels.feishu.accounts).map((accountId) => ({
      channelId: FEISHU_CHANNEL_ID,
      accountId,
    })),
  ];
  if (channelAccountIds.length === 0) return all;
  const wanted = new Set(channelAccountIds.map((id) => id.trim()));
  const wantedNormalized = new Set(channelAccountIds.map((id) => normalizeWeixinAccountId(id.trim())));
  const targets = all.filter((target) =>
    target.channelId === WEIXIN_CHANNEL_ID
      ? wantedNormalized.has(target.accountId)
      : wanted.has(target.accountId),
  );
  const matched = new Set(targets.map((t) => t.accountId));
  const unknown = [...wanted].filter(
    (id) => !matched.has(id) && !matched.has(normalizeWeixinAccountId(id)),
  );
  if (unknown.length > 0) log.warn("Release command names accounts this device does not hold", { unknown });
  return targets;
}
