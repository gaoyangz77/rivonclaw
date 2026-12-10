import type { HostEvents } from "../../../host/index.js";
import {
  MAX_CHAT_UPLOAD_BYTES,
  type AgentChatApi,
  type AgentChatEvent,
  type AgentChatFile,
  type AgentChatSessionInfo,
} from "../../../api/agent-chat.js";
import { WorkspaceFileUnavailableError } from "../../../api/workspace-file-unavailable.js";
import { graphQLErrorCode } from "../../../lib/graphql-error-code.js";
import { loadPreview, startDownload, type PreviewDeps } from "../agent-chat-preview.js";
import type { IChatStore } from "../store/agent-chat-store.js";

const SESSION_PAGE_SIZE = 30;
const HISTORY_TURNS = 20;
const EVENTS_PAGE = 1000;
/** Turns the reconciliation read covers: the run that just ended is the newest. */
const RECONCILE_TURNS = 2;

export interface AgentChatControllerDeps {
  store: IChatStore;
  api: AgentChatApi;
  events: Pick<HostEvents, "subscribe">;
  newId?: () => string;
  timeZone?: () => string;
  /** Where a failure nobody awaits (a live event that could not be applied) is logged. */
  reportError?: (code: AgentChatErrorCode, error: unknown) => void;
}

/** What failed; the page translates it (`agentChat.error.<code>`). */
export type AgentChatErrorCode =
  | "loadChats"
  | "loadMoreChats"
  | "startChat"
  | "loadChat"
  | "loadOlder"
  | "rename"
  | "pin"
  | "archive"
  | "delete"
  | "send"
  | "channelReadOnly"
  | "abort"
  | "download"
  | "fileUnavailable"
  | "applyEvent"
  | "resume";

/** The reason a failed or load failed, as the person reads it. Thrown values keep their message. */
function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

/**
 * Drives the backend chat page: loads sessions and history, sends messages, follows run events
 * and keeps them gap-free.
 *
 * Everything crosses async boundaries as ids and primitives; the MST store is read and written only
 * through its own views and actions at the moment of use.
 */
export class AgentChatController {
  private readonly store: IChatStore;
  private readonly api: AgentChatApi;
  private readonly events: Pick<HostEvents, "subscribe">;
  private readonly newId: () => string;
  private readonly timeZone: () => string;
  private readonly reportError: (code: AgentChatErrorCode, error: unknown) => void;
  private unsubscribe: Array<() => void> = [];
  /** Runs whose replay is in flight, with the live events that arrived meanwhile. */
  private readonly catchingUp = new Map<string, AgentChatEvent[]>();
  /** Incremented per opened chat, so a slow history of the chat left behind is dropped. */
  private openToken = 0;

  constructor(deps: AgentChatControllerDeps) {
    this.store = deps.store;
    this.api = deps.api;
    this.events = deps.events;
    this.newId = deps.newId ?? (() => crypto.randomUUID());
    this.timeZone = deps.timeZone ?? (() => Intl.DateTimeFormat().resolvedOptions().timeZone);
    this.reportError = deps.reportError ?? ((code, error) => console.error(`[agent-chat] ${code}`, error));
  }

  // --- Lifecycle -------------------------------------------------------------------------------

  /** `linkedSessionId`: the chat the page's address names; it is opened first when it is among the listed ones. */
  async start(linkedSessionId: string | null = null): Promise<void> {
    this.stop();
    this.unsubscribe.push(
      this.events.subscribe("agent-chat-event", (payload) => this.onLiveEvent(payload as AgentChatEvent)),
    );
    // The web host announces `entity-snapshot` after a dropped connection came back, and replays the
    // latest one to a new subscriber: the replay is not a reconnect.
    let subscribing = true;
    this.unsubscribe.push(
      this.events.subscribe("entity-snapshot", () => {
        if (!subscribing) void this.recover();
      }),
    );
    subscribing = false;
    await this.loadSessions();
    if (this.store.activeSessionId === null && this.store.orderedSessions.length > 0) {
      const linked = this.store.orderedSessions.find((session) => session.id === linkedSessionId);
      await this.openSession((linked ?? this.store.orderedSessions[0]).id);
    }
  }

  stop(): void {
    for (const dispose of this.unsubscribe) dispose();
    this.unsubscribe = [];
  }

  /** After a dropped connection: the events published meanwhile were missed, so replay every run followed. */
  async recover(): Promise<void> {
    try {
      await Promise.all([...this.store.runs.keys()].map((runId) => this.catchUp(runId)));
      await this.refreshSessions();
    } catch (error) {
      this.fail("resume", error);
    }
  }

  // --- Sessions --------------------------------------------------------------------------------

  async loadSessions(): Promise<void> {
    const view = this.store.sessionsView;
    this.store.setSessionsLoading(true);
    try {
      const page = await this.api.listSessions({ archived: view === "ARCHIVED", limit: SESSION_PAGE_SIZE });
      if (this.store.sessionsView === view) this.store.receiveSessions(page.sessions, page.nextCursor ?? null, true);
    } catch (error) {
      this.fail("loadChats", error);
    } finally {
      this.store.setSessionsLoading(false);
    }
  }

  /** The first page again, merged into what is listed (a chat was named, or moved to the top). */
  async refreshSessions(): Promise<void> {
    const view = this.store.sessionsView;
    const page = await this.api.listSessions({ archived: view === "ARCHIVED", limit: SESSION_PAGE_SIZE });
    if (this.store.sessionsView === view) {
      for (const session of page.sessions) this.store.upsertSession(session);
    }
  }

  async loadMoreSessions(): Promise<void> {
    const cursor = this.store.sessionsNextCursor;
    if (!cursor || this.store.sessionsLoading) return;
    const view = this.store.sessionsView;
    this.store.setSessionsLoading(true);
    try {
      const page = await this.api.listSessions({ archived: view === "ARCHIVED", cursor, limit: SESSION_PAGE_SIZE });
      if (this.store.sessionsView === view) this.store.receiveSessions(page.sessions, page.nextCursor ?? null, false);
    } catch (error) {
      this.fail("loadMoreChats", error);
    } finally {
      this.store.setSessionsLoading(false);
    }
  }

  async showSessions(view: "ACTIVE" | "ARCHIVED"): Promise<void> {
    if (this.store.sessionsView === view) return;
    this.store.setSessionsView(view);
    await this.loadSessions();
  }

  async newChat(): Promise<string | null> {
    // An empty chat is already a new chat.
    const active = this.store.activeSession;
    if (active && !active.channel && this.store.messages.length === 0 && this.store.historyLoaded) return active.id;
    try {
      const session = await this.api.createSession();
      if (this.store.sessionsView === "ARCHIVED") this.store.setSessionsView("ACTIVE");
      this.store.upsertSession(session);
      await this.openSession(session.id);
      return session.id;
    } catch (error) {
      this.fail("startChat", error);
      return null;
    }
  }

  async rename(sessionId: string, title: string): Promise<void> {
    await this.mutateSession(() => this.api.renameSession(sessionId, title.trim()), "rename");
  }

  async setPinned(sessionId: string, pinned: boolean): Promise<void> {
    await this.mutateSession(() => this.api.setPinned(sessionId, pinned), "pin");
  }

  async setArchived(sessionId: string, archived: boolean): Promise<void> {
    const wasActive = this.store.activeSessionId === sessionId;
    const session = await this.mutateSession(() => this.api.setArchived(sessionId, archived), "archive");
    if (session && wasActive) await this.openFirstOrNone();
  }

  async remove(sessionId: string): Promise<void> {
    const wasActive = this.store.activeSessionId === sessionId;
    try {
      await this.api.deleteSession(sessionId);
    } catch (error) {
      this.fail("delete", error);
      return;
    }
    this.store.removeSession(sessionId);
    if (wasActive) await this.openFirstOrNone();
  }

  private async mutateSession(run: () => Promise<AgentChatSessionInfo>, failure: AgentChatErrorCode): Promise<AgentChatSessionInfo | null> {
    try {
      const session = await run();
      this.store.upsertSession(session);
      return session;
    } catch (error) {
      this.fail(failure, error);
      return null;
    }
  }

  private async openFirstOrNone(): Promise<void> {
    if (this.store.activeSessionId !== null && this.store.sessions.some((session) => session.id === this.store.activeSessionId)) return;
    const next = this.store.orderedSessions[0];
    if (next) await this.openSession(next.id);
    else this.store.clearActive();
  }

  // --- The open chat ---------------------------------------------------------------------------

  async openSession(sessionId: string): Promise<void> {
    if (this.store.activeSessionId === sessionId && this.store.historyLoaded) return;
    const token = ++this.openToken;
    this.store.beginSession(sessionId);
    try {
      const history = await this.api.history({ sessionId, limit: HISTORY_TURNS });
      if (token !== this.openToken) return;
      const active = history.activeRun ?? null;
      if (active) this.store.trackRun(active.runId, sessionId, active.state);
      // The transcript of a run that is going is not final: its side of the chat is rebuilt from its
      // events, from the first one (events that arrived while the history loaded were built into a
      // list this page replaces).
      const going = this.store.runIdsOfSession(sessionId);
      this.store.receiveHistory(sessionId, history.messages, history.hasMore, history.nextBefore ?? null, going);
      for (const runId of going) this.store.restartRun(runId);
      await Promise.all(going.map((runId) => this.catchUp(runId)));
    } catch (error) {
      if (token !== this.openToken) return;
      this.store.setHistoryLoading(false);
      this.fail("loadChat", error);
    }
  }

  /**
   * Open a chat another page asked for. It is listed first (a chat that a scheduled task just wrote
   * to is newer than the page's list), and the list shows the active chats, where it belongs.
   */
  async openRequestedSession(sessionId: string): Promise<void> {
    try {
      await this.showSessions("ACTIVE");
      await this.refreshSessions();
    } catch (error) {
      this.fail("loadChats", error);
    }
    await this.openSession(sessionId);
  }

  async loadOlder(): Promise<void> {
    const sessionId = this.store.activeSessionId;
    const before = this.store.nextBefore;
    if (!sessionId || !before || !this.store.hasMore || this.store.historyLoading) return;
    this.store.setHistoryLoading(true);
    try {
      const history = await this.api.history({ sessionId, before, limit: HISTORY_TURNS });
      this.store.receiveOlderHistory(sessionId, history.messages, history.hasMore, history.nextBefore ?? null);
    } catch (error) {
      this.store.setHistoryLoading(false);
      this.fail("loadOlder", error);
    }
  }

  // --- Attachments and sending -----------------------------------------------------------------

  async attachFiles(files: readonly File[]): Promise<void> {
    if (this.store.activeChannel) return;
    const sessionId = await this.ensureSession();
    if (!sessionId) return;
    await Promise.all(
      files.map(async (file) => {
        const id = this.newId();
        this.store.addAttachment(id, file.name, file.size);
        if (file.size > MAX_CHAT_UPLOAD_BYTES) {
          this.store.attachmentFailed(id, "TOO_LARGE");
          return;
        }
        try {
          this.store.attachmentReady(id, await this.api.upload(sessionId, file));
        } catch (error) {
          this.store.attachmentFailed(id, messageOf(error));
        }
      }),
    );
  }

  removeAttachment(id: string): void {
    this.store.removeAttachment(id);
  }

  /**
   * Send a message with the attachments that finished uploading. False means it was not sent and the
   * caller keeps the draft; the reason is in `store.error`.
   */
  async send(text: string): Promise<boolean> {
    const trimmed = text.trim();
    const paths = this.store.readyAttachmentPaths;
    if ((trimmed === "" && paths.length === 0) || this.store.hasUploadsInFlight) return false;
    if (this.store.activeRun) return false;
    // A conversation with a messaging app can only be answered in that app.
    if (this.store.activeChannel) return false;
    const sessionId = await this.ensureSession();
    if (!sessionId) return false;

    const attached: AgentChatFile[] = this.store.attachments.flatMap((attachment) =>
      attachment.status === "READY" && attachment.path
        ? [{ path: attachment.path, name: attachment.name, contentType: attachment.contentType ?? "application/octet-stream", sizeBytes: attachment.sizeBytes }]
        : [],
    );
    const idempotencyKey = this.newId();
    const localId = `local:${idempotencyKey}`;
    this.store.setError(null);
    this.store.addPendingUserMessage(localId, trimmed, attached);
    try {
      const result = await this.api.send({
        sessionId,
        text: trimmed,
        attachmentPaths: paths,
        idempotencyKey,
        timeZone: this.timeZone(),
      });
      this.store.upsertSession(result.session);
      if (this.store.activeSessionId === sessionId) {
        this.store.acceptPendingUserMessage(localId, result.runId, sessionId);
        // Events published before the send returned may have been missed: fill from the backend.
        this.catchUp(result.runId).catch((error) => this.fail("resume", error));
      } else {
        this.store.trackRun(result.runId, sessionId, "QUEUED");
      }
      return true;
    } catch (error) {
      this.store.removeMessage(localId);
      if (graphQLErrorCode(error) === "CHANNEL_SESSION_READ_ONLY") {
        // This page did not know the chat belongs to a messaging app (a stale list): learn it.
        this.fail("channelReadOnly", error);
        await this.refreshSessions().catch((refreshError) => this.fail("loadChats", refreshError));
      } else {
        this.fail("send", error);
      }
      return false;
    }
  }

  async abort(): Promise<void> {
    const run = this.store.activeRun;
    if (!run || this.store.activeChannel) return;
    const runId = run.runId;
    this.store.setRunAborting(runId, true);
    try {
      await this.api.abort(runId);
      // The run's own FINAL ends it. A run that had already finished, or that never started, may have
      // published it before this client looked: ask for what was missed.
      await this.catchUp(runId);
    } catch (error) {
      this.store.setRunAborting(runId, false);
      this.fail("abort", error);
    }
  }

  // --- Run events ------------------------------------------------------------------------------

  private onLiveEvent(event: AgentChatEvent): void {
    const buffered = this.catchingUp.get(event.runId);
    if (buffered) {
      buffered.push(event);
      return;
    }
    this.handle(event).catch((error) => this.fail("applyEvent", error));
  }

  private async handle(event: AgentChatEvent): Promise<void> {
    const result = this.store.applyEvent(event);
    if (result === "gap") await this.catchUp(event.runId, event);
    else if (result === "final") await this.runEnded(event);
  }

  /**
   * Read the events of a run that this client has not applied and apply them, then the live events
   * that arrived meanwhile. `liveEvent` is the event that revealed a gap.
   */
  private async catchUp(runId: string, liveEvent?: AgentChatEvent): Promise<void> {
    if (this.catchingUp.has(runId)) return;
    const buffer: AgentChatEvent[] = liveEvent ? [liveEvent] : [];
    this.catchingUp.set(runId, buffer);
    try {
      let page: AgentChatEvent[];
      do {
        page = await this.api.runEvents({ runId, afterSequence: this.store.runLastSequence(runId), limit: EVENTS_PAGE });
        for (const event of page) await this.applyReplayed(event);
      } while (page.length >= EVENTS_PAGE);
    } finally {
      this.catchingUp.delete(runId);
    }
    for (const event of buffer) await this.handle(event);
  }

  private async applyReplayed(event: AgentChatEvent): Promise<void> {
    const result = this.store.applyEvent(event);
    if (result === "gap") throw new Error(`Run ${event.runId} replay skipped to sequence ${event.sequence}`);
    if (result === "final") await this.runEnded(event);
  }

  /** The run finished: the server's rows replace the ones built from its events, the list learns the new order. */
  private async runEnded(event: AgentChatEvent): Promise<void> {
    const sessionId = event.sessionId;
    const reconcile = this.store.activeSessionId === sessionId
      ? this.api.history({ sessionId, limit: RECONCILE_TURNS }).then((history) => {
          this.store.replaceRunMessages(sessionId, event.runId, history.messages);
        })
      : Promise.resolve();
    await Promise.all([reconcile, this.refreshSessions()]);
  }

  // --- Files -----------------------------------------------------------------------------------

  preview(sessionId: string, path: string, deps?: PreviewDeps) {
    return loadPreview(this.api, sessionId, path, deps);
  }

  async download(sessionId: string, path: string, name: string): Promise<void> {
    try {
      startDownload(await this.api.downloadUrl(sessionId, path), name);
    } catch (error) {
      if (error instanceof WorkspaceFileUnavailableError) this.store.setError("fileUnavailable");
      else this.fail("download", error);
    }
  }

  // --- Helpers ---------------------------------------------------------------------------------

  private async ensureSession(): Promise<string | null> {
    return this.store.activeSessionId ?? (await this.newChat());
  }

  private fail(code: AgentChatErrorCode, error: unknown): void {
    this.reportError(code, error);
    this.store.setError(code, messageOf(error));
  }
}
