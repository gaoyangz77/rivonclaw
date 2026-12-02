import { getDesktopCloseoutGraphqlUrl } from "@rivonclaw/core";
import type { AuthSessionManager } from "../auth/session.js";
import { SUBMIT_DESKTOP_CLOSEOUT_MUTATION } from "./closeout-queries.js";
import {
  CLOSEOUT_LIMITS,
  CloseoutError,
  type CloseoutReason,
  type CloseoutSnapshot,
  type DesktopCloseoutReceipt,
} from "./closeout-types.js";

export interface SubmitDesktopCloseoutInput {
  deviceId: string;
  appVersion: string;
  reason: CloseoutReason;
  releaseRequestId?: string;
  /** ISO 8601 with offset; required for RELEASE_REQUEST. */
  releasedAt?: string;
  channelsJson: string;
  scheduledTasksJson: string;
  files: CloseoutSnapshot["files"];
}

export interface CloseoutSubmission {
  snapshot: CloseoutSnapshot;
  deviceId: string;
  appVersion: string;
  reason: CloseoutReason;
  releaseRequestId?: string;
  releasedAt?: string;
}

/** Serialize a snapshot into the mutation input, refusing documents the backend would refuse. */
export function buildSubmitInput(submission: CloseoutSubmission): SubmitDesktopCloseoutInput {
  const channelsJson = JSON.stringify(submission.snapshot.channels);
  const scheduledTasksJson = JSON.stringify(submission.snapshot.scheduledTasks);
  const channelsBytes = Buffer.byteLength(channelsJson, "utf-8");
  if (channelsBytes > CLOSEOUT_LIMITS.channelsJsonBytes) {
    throw new CloseoutError(
      "CHANNELS_TOO_LARGE",
      `Channel data is ${channelsBytes} bytes; the limit is ${CLOSEOUT_LIMITS.channelsJsonBytes}`,
    );
  }
  const tasksBytes = Buffer.byteLength(scheduledTasksJson, "utf-8");
  if (tasksBytes > CLOSEOUT_LIMITS.scheduledTasksJsonBytes) {
    throw new CloseoutError(
      "SCHEDULED_TASKS_TOO_LARGE",
      `Scheduled task data is ${tasksBytes} bytes; the limit is ${CLOSEOUT_LIMITS.scheduledTasksJsonBytes}`,
    );
  }
  return {
    deviceId: submission.deviceId,
    appVersion: submission.appVersion,
    reason: submission.reason,
    ...(submission.releaseRequestId ? { releaseRequestId: submission.releaseRequestId } : {}),
    ...(submission.releasedAt ? { releasedAt: submission.releasedAt } : {}),
    channelsJson,
    scheduledTasksJson,
    files: submission.snapshot.files,
  };
}

/**
 * POST the closeout to its dedicated endpoint (`/graphql/desktop-closeout`):
 * the normal GraphQL URL caps request bodies far below a closeout. Same auth
 * and the same 401 refresh-and-retry as every other backend call.
 */
export async function uploadCloseout(
  authSession: Pick<AuthSessionManager, "graphqlFetch">,
  locale: string,
  input: SubmitDesktopCloseoutInput,
): Promise<DesktopCloseoutReceipt> {
  const data = await authSession.graphqlFetch<{ submitDesktopCloseout: DesktopCloseoutReceipt }>(
    SUBMIT_DESKTOP_CLOSEOUT_MUTATION,
    { input: input as unknown as Record<string, unknown> },
    { url: getDesktopCloseoutGraphqlUrl(locale) },
  );
  return data.submitDesktopCloseout;
}
