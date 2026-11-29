import type { HostAdapter, HostCapability } from "./host-adapter.js";

export * from "./host-adapter.js";

let installed: HostAdapter | null = null;

/**
 * Install the host this Panel session runs on. Called once at startup, before
 * anything renders. Tests call it again to swap hosts.
 */
export function installHost(host: HostAdapter): void {
  installed = host;
}

/** The installed host. Throws before `installHost()`: no code path may guess a host. */
export function getHost(): HostAdapter {
  if (!installed) {
    throw new Error("Host adapter not installed - installHost() must run before the Panel starts");
  }
  return installed;
}

/** True when the installed host provides every listed capability. */
export function hostSupports(...required: readonly HostCapability[]): boolean {
  const { capabilities } = getHost();
  return required.every((capability) => capabilities.has(capability));
}

/**
 * The capabilities the host has right now, as one comparable string. A host whose capabilities
 * change at runtime (the web host, per signed-in person) keeps them in an observable set, so an
 * `observer` that reads this re-renders on a change; a `useMemo`/`useCallback` that depends on
 * `hostSupports()` lists this as a dependency to be recomputed.
 */
export function hostCapabilitySignature(): string {
  return [...getHost().capabilities].sort().join(",");
}
