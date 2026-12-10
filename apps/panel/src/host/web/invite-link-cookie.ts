/**
 * Agent invite links (ADR-152): `https://www.tkcopilot.com/?invite=<CODE>`.
 * The Panel only writes the cookie; the sign-up page (server/web) reads and clears it.
 */
export const INVITE_COOKIE_NAME = "tkc_invite";
const INVITE_COOKIE_MAX_AGE_SECONDS = 30 * 24 * 60 * 60;
const INVITE_CODE_PATTERN = /^[A-Z0-9]{6}$/;
const SHARED_COOKIE_DOMAIN = "tkcopilot.com";

export interface InviteCaptureEnv {
  location: { hostname: string; protocol: string; search: string };
  /** Assigning a string sets one cookie, as `document.cookie` does. */
  document: { cookie: string };
}

/** Stores a valid `?invite=` code in the cookie shared by every `*.tkcopilot.com` host. Leaves the address bar alone. */
export function captureInviteCode(env: InviteCaptureEnv = window): void {
  const raw = new URLSearchParams(env.location.search).get("invite");
  if (raw === null) return;
  const code = raw.trim().toUpperCase();
  if (!INVITE_CODE_PATTERN.test(code)) return;

  const { hostname, protocol } = env.location;
  const shared = hostname === SHARED_COOKIE_DOMAIN || hostname.endsWith(`.${SHARED_COOKIE_DOMAIN}`);
  const attributes = [
    `${INVITE_COOKIE_NAME}=${code}`,
    ...(shared ? [`Domain=.${SHARED_COOKIE_DOMAIN}`] : []),
    "Path=/",
    `Max-Age=${INVITE_COOKIE_MAX_AGE_SECONDS}`,
    "SameSite=Lax",
    ...(protocol === "https:" ? ["Secure"] : []),
  ];
  env.document.cookie = attributes.join("; ");
}
