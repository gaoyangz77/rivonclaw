import { isAffiliateAccountNotOnBackend } from "../../lib/backend-executor-errors.js";

export interface OutreachRunnerContext {
  /** The host runs Desktop (a device exists to bind). */
  desktopHost: boolean;
  /** The backend can run Affiliate for this account (`viewerServiceExecutors.affiliate`). */
  cloudAvailable: boolean;
  /** The developer being saved already runs in the cloud. */
  executor: string | null | undefined;
}

/**
 * Whether saving a business developer hands its outreach to the backend runner
 * instead of a Desktop device. Only the web host can: Desktop keeps binding a
 * device. A developer already in the cloud stays there even if availability
 * flickers off.
 */
export function runsOutreachInCloud(context: OutreachRunnerContext): boolean {
  return !context.desktopHost && (context.cloudAvailable || context.executor === "BACKEND");
}

export interface AssignOutcome<T> {
  developer: T;
  /**
   * The account has no shop on the backend yet, so the developer starts once
   * Affiliate is turned on for one. Not a failure.
   */
  pendingStart: boolean;
}

/**
 * After a successful save, put an active developer that the backend does not
 * serve yet onto the backend runner. `AFFILIATE_ACCOUNT_NOT_ON_BACKEND` is the
 * quiet pending state; any other refusal propagates to the caller.
 */
export async function assignSavedDeveloperToBackend<
  T extends { id: string; archivedAt?: string | null; executor?: string | null },
>(developer: T, assign: (id: string) => Promise<T>): Promise<AssignOutcome<T>> {
  if (developer.archivedAt || developer.executor === "BACKEND") {
    return { developer, pendingStart: false };
  }
  try {
    return { developer: await assign(developer.id), pendingStart: false };
  } catch (error) {
    if (isAffiliateAccountNotOnBackend(error)) return { developer, pendingStart: true };
    throw error;
  }
}
