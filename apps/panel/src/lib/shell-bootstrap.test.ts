import { describe, expect, it } from "vitest";
import { shellBootstrapReady, shouldStartSignInForProtectedAddress } from "./shell-bootstrap.js";

const settled = { showWelcome: false, workspaceTabsEnabled: false, snapshotReceived: true, authBootstrapLoading: false } as const;

describe("shellBootstrapReady", () => {
  it("waits for the sign-in check even when the workspace tab strip is off", () => {
    // The web build runs with the tab strip off: this is the case that bounced between the
    // sign-in page and a protected page.
    expect(shellBootstrapReady({ ...settled, authBootstrapLoading: true })).toBe(false);
    expect(shellBootstrapReady(settled)).toBe(true);
  });

  it("waits for the sign-in check and the first snapshot when the tab strip is on", () => {
    const tabs = { ...settled, workspaceTabsEnabled: true };
    expect(shellBootstrapReady({ ...tabs, authBootstrapLoading: true })).toBe(false);
    expect(shellBootstrapReady({ ...tabs, snapshotReceived: false })).toBe(false);
    expect(shellBootstrapReady(tabs)).toBe(true);
  });

  it("is not ready while the welcome check runs or the welcome page shows", () => {
    expect(shellBootstrapReady({ ...settled, showWelcome: null })).toBe(false);
    expect(shellBootstrapReady({ ...settled, showWelcome: true })).toBe(false);
  });
});

describe("shouldStartSignInForProtectedAddress", () => {
  it("sends a person with no account to sign in once the workspace is ready", () => {
    expect(shouldStartSignInForProtectedAddress({ workspaceReady: true, signedIn: false, authBootstrapStatus: "signed_out" })).toBe(true);
    expect(shouldStartSignInForProtectedAddress({ workspaceReady: false, signedIn: false, authBootstrapStatus: "signed_out" })).toBe(false);
  });

  it("never sends a signed-in person, or one whose sign-in check failed", () => {
    expect(shouldStartSignInForProtectedAddress({ workspaceReady: true, signedIn: true, authBootstrapStatus: "ready" })).toBe(false);
    expect(shouldStartSignInForProtectedAddress({ workspaceReady: true, signedIn: false, authBootstrapStatus: "error" })).toBe(false);
  });
});
