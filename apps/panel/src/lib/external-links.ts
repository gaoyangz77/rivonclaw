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
 * An agent's invite link (ADR-152). Always the global website: the cookie it sets is scoped to
 * `.tkcopilot.com`, and the domestic route serves the same host names.
 */
export function agentInviteLink(inviteCode: string): string {
  const url = new URL("/", GLOBAL_WEBSITE_ORIGIN);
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
