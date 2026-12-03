import { DESKTOP_VERSION_HEADER } from "@rivonclaw/core";

/**
 * ADR-134 closeout build switch (the "migration switch"). The single place that decides
 * whether this Desktop build is a normal runtime (false) or the hard-cutover migration
 * tool (true). Flip it to true on the day the closeout release ships; nothing else needs
 * to change. It is a constant, not a setting: nothing the user or the backend can change
 * at runtime may switch a retired Desktop's services back on.
 *
 * When true, this build is a migration tool, not a runtime. It only signs in and hands its
 * WeChat/Feishu channels and scheduled tasks to the web version, so it must not start any
 * service that acts for a seller:
 *
 *  - the customer-service bridge and its cloud subscriptions,
 *  - the Affiliate agent, its work-item subscription and its sweeps,
 *  - the OpenClaw channel plugins (WeChat, Feishu and the rest) and the Feishu callback setup,
 *  - the OpenClaw cron scheduler (stored jobs stay readable for the upload, none fires).
 *
 * The four effects of the switch:
 *
 *  1. Business services run only when it is false (DESKTOP_RUNS_BUSINESS_SERVICES).
 *  2. The closeout gate (blocking migration modal, deprecation banner, backend status
 *     confirmation, release-command subscription) is active only when it is true.
 *  3. The version header X-Rivonclaw-Desktop-Version is sent only when it is true.
 *  4. The service code stays in the tree either way (it is the rollback aid).
 *
 * Why the header follows the switch: the backend's retired-Desktop gate
 * (server/backend/src/auth/DesktopRetiredGate.ts) treats any request carrying the header
 * as "closeout or later Desktop" and lets it through after the hard cutover. A normal build
 * must therefore never send it, or on cutover day it would be let in and keep running
 * business services.
 */
export const DESKTOP_CLOSEOUT_BUILD = false;

export const DESKTOP_RUNS_BUSINESS_SERVICES = !DESKTOP_CLOSEOUT_BUILD;

/**
 * The version header record for a backend request: the header when this is a closeout
 * build, nothing otherwise. The flag is a parameter so tests can cover both states.
 */
export function desktopVersionHeaders(
  version: string,
  closeoutBuild: boolean = DESKTOP_CLOSEOUT_BUILD,
): Record<string, string> {
  return closeoutBuild ? { [DESKTOP_VERSION_HEADER]: version } : {};
}
