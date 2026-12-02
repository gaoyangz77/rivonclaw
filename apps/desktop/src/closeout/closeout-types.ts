/**
 * Desktop closeout (ADR-134): wire shapes and limits.
 *
 * The response types are deliberately local. The backend owns the business
 * types (ADR-027); these only describe the slice Desktop sends and reads.
 */

export const WEIXIN_CHANNEL_ID = "openclaw-weixin";
export const FEISHU_CHANNEL_ID = "feishu";

/** Backend caps (ADR-134 contract). Enforced here too so the failure is named before any upload. */
export const CLOSEOUT_LIMITS = {
  channelsJsonBytes: 8 * 1024 * 1024,
  scheduledTasksJsonBytes: 4 * 1024 * 1024,
  fileTextBytes: 1024 * 1024,
  totalFileTextBytes: 20 * 1024 * 1024,
} as const;

export type CloseoutErrorCode =
  | "NOT_SIGNED_IN"
  | "DEVICE_ID_UNKNOWN"
  | "GATEWAY_NOT_READY"
  | "CHANNELS_TOO_LARGE"
  | "SCHEDULED_TASKS_TOO_LARGE"
  | "COLLECT_FAILED"
  | "UPLOAD_FAILED"
  | "RELEASE_FAILED";

/** A closeout failure with a stable code the Panel can translate. */
export class CloseoutError extends Error {
  constructor(
    readonly code: CloseoutErrorCode,
    message: string,
    options?: { cause?: unknown },
  ) {
    super(message, options);
    this.name = "CloseoutError";
  }
}

export interface FeishuExportAccount {
  appId: string;
  appSecret: string;
  domain: "feishu" | "lark";
}

export interface ExportedRecipientsSnapshot {
  allowlist: string[];
  labels: Record<string, string>;
  owners: Record<string, boolean>;
  pairingRequests: unknown[];
}

/** The `channelsJson` document. */
export interface ChannelsExport {
  weixin: {
    /** accountId (canonical dash form) -> file name -> file content as stored. */
    accounts: Record<string, Record<string, unknown>>;
  };
  feishu: {
    /** Desktop account id -> credentials (the key is the id). */
    accounts: Record<string, FeishuExportAccount>;
    default?: FeishuExportAccount;
  };
  aliases: {
    accounts: Array<{ channelId: string; accountId: string; name: string }>;
    recipients: Array<{
      channelId: string;
      recipientId: string;
      label: string;
      isOwner: boolean;
    }>;
  };
  /** channelId -> accountId -> recipients snapshot. */
  recipients: Record<string, Record<string, ExportedRecipientsSnapshot>>;
}

/** Accounts the collector could not export, by id. Ids only: never secrets. */
export interface SkippedAccounts {
  weixin: string[];
  feishu: string[];
}

export interface CloseoutFile {
  jobId: string;
  path: string;
  sizeBytes: number;
  sha256: string;
  /** null for a binary file, a file over the per-file cap, or once the total cap is spent. */
  text: string | null;
}

export interface ScheduledTasksExport {
  cronJobs: unknown[];
}

export interface CloseoutSnapshot {
  channels: ChannelsExport;
  skipped: SkippedAccounts;
  scheduledTasks: ScheduledTasksExport;
  files: CloseoutFile[];
  /** Files whose text was withheld only because the total text cap was spent. */
  filesOverTotalCap: number;
}

export type CloseoutReason = "USER_MIGRATION" | "RELEASE_REQUEST";

export interface DesktopCloseoutReceipt {
  submittedAt: string;
  wechatAccounts: number;
  feishuAccounts: number;
  scheduledTasks: number;
  files: number;
}

export interface DesktopCloseoutStatus {
  submitted: boolean;
  submittedAt: string | null;
  lastReleaseRequestId: string | null;
  lastReleasedAt: string | null;
}

export interface DesktopCloseoutCommand {
  requestId: string;
  kind: "RELEASE_CHANNELS";
  channelAccountIds: string[];
  issuedAt: string;
}

/** What `POST /api/closeout/submit` returns on success. */
export interface CloseoutSubmitResult {
  receipt: DesktopCloseoutReceipt;
  skipped: SkippedAccounts;
  filesOverTotalCap: number;
}
