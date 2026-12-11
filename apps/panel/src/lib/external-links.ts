import { getFirstPartyDomainRoute } from "@rivonclaw/core";

const GLOBAL_WEBSITE_ORIGIN = "https://www.tkcopilot.com";
const CN_WEBSITE_ORIGIN = "https://www.tkjiang.cn";
// The browser version of this Panel (ADR-123). One address for every region (owner, 2026-12-02).
const WEB_APP_ORIGIN = "https://app.tkcopilot.com";

function firstPartyWebUrl(path: string): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const origin =
    getFirstPartyDomainRoute() === "cn-relay" ? CN_WEBSITE_ORIGIN : GLOBAL_WEBSITE_ORIGIN;
  return new URL(normalizedPath, origin).toString();
}

/**
 * Where an agent's invite link lands: the website home page (product and prices first) or the
 * browser app, which sends a signed-out visitor straight to sign-in and sign-up.
 */
export type AgentInviteLinkTarget = "website" | "app";

/**
 * An agent's invite link (ADR-152). Always a global `*.tkcopilot.com` host: the cookie it sets is
 * scoped to `.tkcopilot.com`, and the domestic route serves the same host names. Both the website
 * and the app capture `?invite=` before anything else, so either link credits the agent.
 */
export function agentInviteLink(inviteCode: string, target: AgentInviteLinkTarget): string {
  const url = new URL("/", target === "app" ? WEB_APP_ORIGIN : GLOBAL_WEBSITE_ORIGIN);
  url.searchParams.set("invite", inviteCode);
  return url.toString();
}

/**
 * Centralized external links configuration.
 * All outbound URLs should be managed here for easy maintenance.
 */
export const EXTERNAL_LINKS = {
  /** Project homepage / GitHub repo */
  get homepage() {
    return firstPartyWebUrl("/");
  },
  /** The web version of the app: where a retired Desktop sends people. */
  get webApp() {
    return new URL("/", WEB_APP_ORIGIN).toString();
  },
  /** Terms of Service page */
  get termsOfService() {
    return firstPartyWebUrl("/terms/");
  },
  /** Privacy Policy page */
  get privacyPolicy() {
    return firstPartyWebUrl("/privacy");
  },
  /** Official user manual in Chinese or English */
  manual(locale = "en"): string {
    const manualLocale = locale.toLowerCase().startsWith("zh") ? "zh" : "en";
    return firstPartyWebUrl(`/manual/${manualLocale}/`);
  },
} as const;
