import { isRoutableOnHost } from "../../routes.js";

/**
 * Whether the onboarding may offer a jump to this route: a known route the installed host can
 * serve. Before a host is installed (or in a test without one) nothing is offered, so the guide
 * never links to a page that would not open.
 */
export function onboardingRouteAvailable(path: string): boolean {
  try {
    return isRoutableOnHost(path);
  } catch {
    return false;
  }
}
