/**
 * The Backend answered NOT_FOUND for a workspace file the chat itself listed. Workspace files are
 * kept for 24 hours, and the Backend cannot tell an expired file from a deleted one, so this means
 * "no longer available", not "expired".
 */
export class WorkspaceFileUnavailableError extends Error {
  constructor(readonly path: string) {
    super(`Workspace file is no longer available: ${path}`);
    this.name = "WorkspaceFileUnavailableError";
  }
}
