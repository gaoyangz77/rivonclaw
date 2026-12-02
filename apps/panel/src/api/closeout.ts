import { API, clientPath } from "@rivonclaw/core/api-contract";
import { fetchJson } from "./client.js";

export type CloseoutErrorCode =
  | "NOT_SIGNED_IN"
  | "DEVICE_ID_UNKNOWN"
  | "GATEWAY_NOT_READY"
  | "CHANNELS_TOO_LARGE"
  | "SCHEDULED_TASKS_TOO_LARGE"
  | "COLLECT_FAILED"
  | "UPLOAD_FAILED"
  | "RELEASE_FAILED";

export interface CloseoutSubmitResult {
  receipt: {
    submittedAt: string;
    wechatAccounts: number;
    feishuAccounts: number;
    scheduledTasks: number;
    files: number;
  };
  /** Accounts that could not be exported (ids only). */
  skipped: { weixin: string[]; feishu: string[] };
  /** Files whose text was withheld only because the total text cap was spent. */
  filesOverTotalCap: number;
}

/** A failed submit: the stable code the server named, plus its own message as detail. */
export class CloseoutSubmitError extends Error {
  constructor(
    readonly code: CloseoutErrorCode | null,
    message: string,
  ) {
    super(message);
  }
}

/**
 * Collect WeChat/Feishu channel data and scheduled tasks in Desktop and upload them to the
 * backend. Success arrives to the rest of the Panel through the runtime status store
 * (`closeout.submittedAt`); this call returns the receipt for the summary.
 */
export async function submitCloseout(): Promise<CloseoutSubmitResult> {
  try {
    return await fetchJson<CloseoutSubmitResult>(clientPath(API["closeout.submit"]), {
      method: "POST",
    });
  } catch (error) {
    const code = (error as Error & { code?: string }).code ?? null;
    throw new CloseoutSubmitError(code as CloseoutErrorCode | null, (error as Error).message);
  }
}
