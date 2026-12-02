/**
 * ADR-134 hard cutover: this build is a migration tool, not a runtime.
 *
 * Every shop is hosted by the backend by code, and the closeout Desktop only signs in and
 * hands its WeChat/Feishu channels and scheduled tasks to the web version. So it must not
 * start, and must not be able to start, any service that acts for a seller:
 *
 *  - the customer-service bridge and its cloud subscriptions,
 *  - the Affiliate agent, its work-item subscription and its sweeps,
 *  - the OpenClaw channel plugins (WeChat, Feishu and the rest) and the Feishu callback setup,
 *  - the OpenClaw cron scheduler (stored jobs stay readable for the upload, none fires).
 *
 * The code of those services stays in the tree (it is a rollback aid); the startup seams
 * that would run them read this flag. It is a constant, not a setting: nothing the user or
 * the backend can change at runtime may switch a retired Desktop's services back on.
 */
export const DESKTOP_RUNS_BUSINESS_SERVICES = false;
