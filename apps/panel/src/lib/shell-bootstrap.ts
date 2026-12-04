/**
 * When the shell may decide what to show for the address it was opened at.
 *
 * It must know who is signed in first: the sign-in check (`authBootstrap`) has to be over, whether
 * or not the workspace tab strip is on. Without that, a signed-in person who opens a protected page
 * directly is sent to sign in before their account has loaded; the sign-in page finds the session
 * and sends them straight back, and the two pages bounce forever.
 */
export function shellBootstrapReady(state: {
  /** null while the welcome check is running; true when the welcome page shows instead of the shell. */
  showWelcome: boolean | null;
  workspaceTabsEnabled: boolean;
  /** The host's first state snapshot has arrived (the tab strip is restored from it). */
  snapshotReceived: boolean;
  authBootstrapLoading: boolean;
}): boolean {
  if (state.showWelcome !== false || state.authBootstrapLoading) return false;
  return !state.workspaceTabsEnabled || state.snapshotReceived;
}

/**
 * Whether a person who opened a protected address without an account should be sent to sign in.
 * Only a finished check that found nobody signed in says so: a check that failed (the network, the
 * backend) is not "signed out", and sending the person to sign in would only bounce them back.
 */
export function shouldStartSignInForProtectedAddress(state: {
  workspaceReady: boolean;
  signedIn: boolean;
  authBootstrapStatus: string | undefined;
}): boolean {
  return state.workspaceReady && !state.signedIn && state.authBootstrapStatus !== "error";
}
