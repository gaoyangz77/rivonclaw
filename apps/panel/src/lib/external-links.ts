import { getFirstPartyDomainRoute } from "@rivonclaw/core";

const GLOBAL_WEBSITE_ORIGIN = "https://www.tkcopilot.com";
const CN_WEBSITE_ORIGIN = "https://www.tkjiang.cn";
// The browser version of this Panel (ADR-123). Mainland China is served from the CN website origin.
const GLOBAL_WEB_APP_ORIGIN = "https://app.tkcopilot.com";

function firstPartyWebUrl(path: string): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const origin =
    getFirstPartyDomainRoute() === "cn-relay" ? CN_WEBSITE_ORIGIN : GLOBAL_WEBSITE_ORIGIN;
  return new URL(normalizedPath, origin).toString();
}

function webAppOrigin(): string {
  return getFirstPartyDomainRoute() === "cn-relay" ? CN_WEBSITE_ORIGIN : GLOBAL_WEB_APP_ORIGIN;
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
    return new URL("/", webAppOrigin()).toString();
  },
  /** Terms of Service page */
  get termsOfService() {
    return firstPartyWebUrl("/terms/");
  },
  /** Privacy Policy page */
  get privacyPolicy() {
    return firstPartyWebUrl("/privacy");
  },
} as const;
