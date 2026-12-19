import { applySnapshot, cast, getSnapshot, types, type Instance } from "mobx-state-tree";
import type { AgentChatEvent, AgentChatFile, AgentChatMessage, AgentChatSessionInfo } from "../../../api/agent-chat.js";

/**
 * State of the backend chat page (ADR-123 phase 4).
 *
 * Page-local: the chat has no authoritative copy outside the backend, and the backend answers every
 * question again (session list, history, active run, event replay), so this store is rebuilt from
 * those answers and keyed by ids. It holds the session list, the messages of the open chat, the runs
 * going now, and the attachments waiting for the next send.
 *
 * The run events of a run apply here ({@link ChatStore.applyEvent}): they carry gap-free sequences,
 * so a duplicate is dropped and a hole is reported to the controller, which fills it from the
 * backend's event replay.
 */

export type RunEventResult =
  /** The event changed the store. */
  | "applied"
  /** The store had already seen this sequence (a replay overlapping the live stream). */
  | "duplicate"
  /** A sequence is missing before this event: replay the run first. */
  | "gap"
  /** The run ended with this event. */
  | "final";

const MAX_FINISHED_RUNS = 50;

const FileModel = types.model("AgentChatFile", {
  path: types.string,
  name: types.string,
  sizeBytes: types.maybeNull(types.number),
  contentType: types.string,
});

const MessageModel = types
  .model("AgentChatMessage", {
    id: types.identifier,
    runId: types.string,
    role: types.enumeration("AgentChatMessageRole", ["USER", "ASSISTANT", "TOOL"]),
    text: types.string,
    toolName: types.maybeNull(types.string),
    toolCallId: types.maybeNull(types.string),
    files: types.array(FileModel),
    /** RUNNING: still being produced by a run going now. */
    status: types.enumeration("AgentChatMessageState", ["COMPLETED", "FAILED", "ABORTED", "RUNNING"]),
    errorClass: types.maybeNull(types.string),
    createdAt: types.string,
    /** Built here from run events or the optimistic send; replaced by the server's rows after the run. */
    live: false,
  })
  .actions((self) => ({
    appendText(fragment: string) {
      self.text += fragment;
    },
    setText(text: string) {
      self.text = text;
    },
    setStatus(status: Instance<typeof MessageModel>["status"], errorClass: string | null = null) {
      self.status = status;
      if (errorClass) self.errorClass = errorClass;
    },
    setFiles(files: readonly AgentChatFile[]) {
      self.files = cast(files.map(fileSnapshot));
    },
    setRunId(runId: string) {
      self.runId = runId;
    },
  }));

const SessionModel = types.model("AgentChatSession", {
  id: types.identifier,
  title: types.string,
  pinned: types.boolean,
  archivedAt: types.maybeNull(types.string),
  /** Set for a conversation with the person's Feishu or WeChat bot: the page only shows it. */
  channel: types.maybeNull(types.enumeration<"FEISHU" | "WECHAT">("AgentChatChannel", ["FEISHU", "WECHAT"])),
  lastMessageAt: types.string,
  createdAt: types.string,
  updatedAt: types.string,
});

const RunModel = types
  .model("AgentChatRun", {
    runId: types.identifier,
    sessionId: types.string,
    /** QUEUED until the first event arrives. */
    state: types.enumeration("AgentChatRunStateValue", ["QUEUED", "ACTIVE"]),
    /** The highest event sequence applied; the next one must be this plus one. */
    lastSequence: 0,
    aborting: false,
    openTextId: types.maybeNull(types.string),
    itemCount: 0,
    errorClass: types.maybeNull(types.string),
  })
  .actions((self) => ({
    setState(state: "QUEUED" | "ACTIVE") {
      self.state = state;
    },
    setAborting(aborting: boolean) {
      self.aborting = aborting;
    },
  }));

const AttachmentModel = types
  .model("AgentChatAttachment", {
    id: types.identifier,
    name: types.string,
    status: types.enumeration("AgentChatAttachmentStatus", ["UPLOADING", "READY", "FAILED"]),
    path: types.maybeNull(types.string),
    contentType: types.maybeNull(types.string),
    sizeBytes: types.maybeNull(types.number),
    error: types.maybeNull(types.string),
  })
  .actions((self) => ({
    ready(file: AgentChatFile) {
      self.status = "READY";
      self.path = file.path;
      self.contentType = file.contentType;
      self.sizeBytes = file.sizeBytes ?? self.sizeBytes;
    },
    fail(error: string) {
      self.status = "FAILED";
      self.error = error;
    },
  }));

function fileSnapshot(file: AgentChatFile) {
  return { path: file.path, name: file.name, sizeBytes: file.sizeBytes ?? null, contentType: file.contentType };
}

function sessionSnapshot(session: AgentChatSessionInfo) {
  return {
    id: session.id,
    title: session.title,
    pinned: session.pinned,
    archivedAt: session.archivedAt ?? null,
    channel: session.channel ?? null,
    lastMessageAt: session.lastMessageAt,
    createdAt: session.createdAt,
    updatedAt: session.updatedAt,
  };
}

function messageSnapshot(message: AgentChatMessage) {
  return {
    id: message.id,
    runId: message.runId,
    role: message.role,
    text: message.text,
    toolName: message.toolName ?? null,
    files: message.files.map(fileSnapshot),
    status: message.status,
    errorClass: message.errorClass ?? null,
    createdAt: message.createdAt,
  };
}

export const ChatStoreModel = types
  .model("AgentChatStore", {
    sessions: types.array(SessionModel),
    /** Which list `sessions` holds. */
    sessionsView: types.optional(types.enumeration("AgentChatSessionsView", ["ACTIVE", "ARCHIVED"]), "ACTIVE"),
    sessionsNextCursor: types.maybeNull(types.string),
    sessionsLoaded: false,
    sessionsLoading: false,
    activeSessionId: types.maybeNull(types.string),
    messages: types.array(MessageModel),
    historyLoading: false,
    historyLoaded: false,
    hasMore: false,
    nextBefore: types.maybeNull(types.string),
    runs: types.map(RunModel),
    finishedRunIds: types.array(types.string),
    attachments: types.array(AttachmentModel),
    /** What failed, as a code the page translates (`send`, `loadChat`, ...). */
    error: types.maybeNull(types.string),
    /** The reason the backend or network gave, shown beside the translated code. */
    errorDetail: types.maybeNull(types.string),
    /** Unsent draft text requested by a command-deck card or cross-page prefill handoff. */
    pendingPrefill: types.maybeNull(types.string),
    prefillNonce: 0,
  })
  .views((self) => ({
    /** Pinned chats first, then the latest message first, as the backend lists them. */
    get orderedSessions() {
      return [...self.sessions].sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return b.lastMessageAt.localeCompare(a.lastMessageAt);
      });
    },
    get activeSession() {
      return self.sessions.find((session) => session.id === self.activeSessionId) ?? null;
    },
    /** The messaging app the open chat belongs to; such a chat is read-only here. */
    get activeChannel() {
      return self.sessions.find((session) => session.id === self.activeSessionId)?.channel ?? null;
    },
    /** The run going in the open chat, if any. */
    get activeRun() {
      for (const run of self.runs.values()) if (run.sessionId === self.activeSessionId) return run;
      return null;
    },
    /** Chats with a run going, for the list. */
    get runningSessionIds(): Set<string> {
      return new Set([...self.runs.values()].map((run) => run.sessionId));
    },
    get hasUploadsInFlight() {
      return self.attachments.some((attachment) => attachment.status === "UPLOADING");
    },
    get readyAttachmentPaths(): string[] {
      return self.attachments.flatMap((attachment) =>
        attachment.status === "READY" && attachment.path ? [attachment.path] : [],
      );
    },
  }))
  .views((self) => ({
    runLastSequence(runId: string): number {
      return self.runs.get(runId)?.lastSequence ?? 0;
    },
    runIdsOfSession(sessionId: string): string[] {
      return [...self.runs.values()].filter((run) => run.sessionId === sessionId).map((run) => run.runId);
    },
  }))
  .actions((self) => {
    function nextItemId(run: Instance<typeof RunModel>): string {
      run.itemCount += 1;
      return `live:${run.runId}:${run.itemCount}`;
    }

    function closeOpenText(run: Instance<typeof RunModel>): void {
      if (!run.openTextId) return;
      self.messages.find((message) => message.id === run.openTextId)?.setStatus("COMPLETED");
      run.openTextId = null;
    }

    function pushLive(run: Instance<typeof RunModel>, fields: Partial<Instance<typeof MessageModel>> & Pick<Instance<typeof MessageModel>, "role">) {
      const message = MessageModel.create({
        id: nextItemId(run),
        runId: run.runId,
        text: "",
        status: "RUNNING",
        createdAt: new Date().toISOString(),
        live: true,
        ...(fields as object),
      } as never);
      self.messages.push(message);
      return message;
    }

    function openText(run: Instance<typeof RunModel>) {
      const open = run.openTextId ? self.messages.find((message) => message.id === run.openTextId) : undefined;
      if (open) return open;
      const created = pushLive(run, { role: "ASSISTANT" });
      run.openTextId = created.id;
      return created;
    }

    function clearActive(): void {
      self.activeSessionId = null;
      self.messages.clear();
      self.hasMore = false;
      self.nextBefore = null;
      self.historyLoaded = false;
      self.historyLoading = false;
      self.attachments.clear();
    }

    function trackRun(runId: string, sessionId: string, state: "QUEUED" | "ACTIVE"): void {
      if (self.finishedRunIds.includes(runId) || self.runs.has(runId)) return;
      self.runs.set(runId, { runId, sessionId, state });
    }

    function finishRun(run: Instance<typeof RunModel>, event: AgentChatEvent): void {
      closeOpenText(run);
      const errorClass = event.errorClass ?? run.errorClass;
      if (event.text) {
        const last = [...self.messages].reverse().find((message) => message.runId === run.runId && message.role !== "USER");
        if (last && last.role === "ASSISTANT") last.setText(event.text);
        else pushLive(run, { role: "ASSISTANT", text: event.text, status: "COMPLETED" });
      }
      const ended = event.outcome === "FAILED" ? "FAILED" : event.outcome === "ABORTED" ? "ABORTED" : null;
      if (ended) {
        const last = [...self.messages].reverse().find((message) => message.runId === run.runId && message.role === "ASSISTANT");
        if (last) last.setStatus(ended, errorClass ?? null);
        else pushLive(run, { role: "ASSISTANT", status: ended, errorClass: errorClass ?? null });
      }
      // A tool still marked as running when the run ends will never report back.
      for (const message of self.messages) {
        if (message.runId === run.runId && message.status === "RUNNING") message.setStatus(ended ?? "COMPLETED");
      }
      forgetRun(run.runId);
    }

    /** Remove a run that ended and remember its id, so a late duplicate of its events is not mistaken for a new run. */
    function forgetRun(runId: string): void {
      self.runs.delete(runId);
      self.finishedRunIds.push(runId);
      if (self.finishedRunIds.length > MAX_FINISHED_RUNS) self.finishedRunIds.splice(0, self.finishedRunIds.length - MAX_FINISHED_RUNS);
    }

    return {
      setError(error: string | null, detail: string | null = null) {
        self.error = error;
        self.errorDetail = error ? detail : null;
      },

      // --- Sessions ---------------------------------------------------------------------------

      setSessionsView(view: "ACTIVE" | "ARCHIVED") {
        self.sessionsView = view;
        self.sessions.clear();
        self.sessionsNextCursor = null;
        self.sessionsLoaded = false;
      },
      setSessionsLoading(loading: boolean) {
        self.sessionsLoading = loading;
      },
      /** Add the sessions of a listed page. `replace` is the first page of a fresh load. */
      receiveSessions(sessions: readonly AgentChatSessionInfo[], nextCursor: string | null, replace: boolean) {
        if (replace) {
          const kept = new Set(sessions.map((session) => session.id));
          for (const session of self.sessions.slice()) if (!kept.has(session.id)) self.sessions.remove(session);
        }
        for (const session of sessions) upsert(session);
        if (replace || nextCursor !== null || self.sessionsNextCursor !== null) self.sessionsNextCursor = nextCursor;
        self.sessionsLoaded = true;
      },
      /** Put one session into the list (create, rename, pin, a send that named it). */
      upsertSession(session: AgentChatSessionInfo) {
        const archived = session.archivedAt != null;
        const belongs = self.sessionsView === "ARCHIVED" ? archived : !archived;
        if (!belongs) {
          const existing = self.sessions.find((item) => item.id === session.id);
          if (existing) self.sessions.remove(existing);
          return;
        }
        upsert(session);
      },
      removeSession(sessionId: string) {
        const existing = self.sessions.find((session) => session.id === sessionId);
        if (existing) self.sessions.remove(existing);
        if (self.activeSessionId === sessionId) clearActive();
        for (const run of Array.from(self.runs.values())) if (run.sessionId === sessionId) self.runs.delete(run.runId);
      },

      // --- The open chat ----------------------------------------------------------------------

      /** Open a chat: clear everything that belonged to the previous one. */
      beginSession(sessionId: string) {
        self.activeSessionId = sessionId;
        self.messages.clear();
        self.hasMore = false;
        self.nextBefore = null;
        self.historyLoaded = false;
        self.historyLoading = true;
        self.attachments.clear();
        self.error = null;
        self.errorDetail = null;
      },
      clearActive,
      setHistoryLoading(loading: boolean) {
        self.historyLoading = loading;
      },
      /**
       * The newest page of a chat. While a run is going its transcript is not final: the user
       * message stays, and the agent's side is rebuilt from the run's events by the caller.
       */
      receiveHistory(sessionId: string, messages: readonly AgentChatMessage[], hasMore: boolean, nextBefore: string | null, liveRunIds: readonly string[]) {
        if (self.activeSessionId !== sessionId) return;
        const kept = messages.filter((message) => !liveRunIds.includes(message.runId) || message.role === "USER");
        self.messages.replace(kept.map((message) => MessageModel.create(messageSnapshot(message))));
        self.hasMore = hasMore;
        self.nextBefore = nextBefore;
        self.historyLoaded = true;
        self.historyLoading = false;
      },
      /** An older page: put it before what is shown, skipping what is already there. */
      receiveOlderHistory(sessionId: string, messages: readonly AgentChatMessage[], hasMore: boolean, nextBefore: string | null) {
        if (self.activeSessionId !== sessionId) return;
        const have = new Set(self.messages.map((message) => message.id));
        const older = messages.filter((message) => !have.has(message.id)).map((message) => MessageModel.create(messageSnapshot(message)));
        self.messages.unshift(...older);
        self.hasMore = hasMore;
        self.nextBefore = nextBefore;
        self.historyLoading = false;
      },
      /** The server's rows of a run that ended replace what was built live from its events. */
      replaceRunMessages(sessionId: string, runId: string, messages: readonly AgentChatMessage[]) {
        if (self.activeSessionId !== sessionId) return;
        const mine = messages.filter((message) => message.runId === runId);
        if (!mine.some((message) => message.role === "ASSISTANT")) return;
        const firstIndex = self.messages.findIndex((message) => message.runId === runId);
        const rest = self.messages.filter((message) => message.runId !== runId).map((message) => getSnapshot(message));
        const at = firstIndex < 0 ? rest.length : firstIndex;
        applySnapshot(self.messages, [...rest.slice(0, at), ...mine.map(messageSnapshot), ...rest.slice(at)]);
      },

      // --- Sending ----------------------------------------------------------------------------

      /** Show the sent message at once, before the backend has accepted it. */
      addPendingUserMessage(localId: string, text: string, files: readonly AgentChatFile[]) {
        self.messages.push(
          MessageModel.create({
            id: localId,
            runId: "",
            role: "USER",
            text,
            files: files.map(fileSnapshot),
            status: "COMPLETED",
            createdAt: new Date().toISOString(),
            live: true,
          }),
        );
      },
      removeMessage(messageId: string) {
        const message = self.messages.find((item) => item.id === messageId);
        if (message) self.messages.remove(message);
      },
      /** The backend accepted the message: it belongs to this run, which has not produced events yet. */
      acceptPendingUserMessage(localId: string, runId: string, sessionId: string) {
        self.messages.find((message) => message.id === localId)?.setRunId(runId);
        trackRun(runId, sessionId, "QUEUED");
        self.attachments.clear();
      },

      // --- Runs -------------------------------------------------------------------------------

      /** Start following a run (idempotent: a run that events already introduced keeps its position). */
      trackRun,
      /** Forget what was built from a run's events, so replaying it from the start rebuilds the same thing once. */
      restartRun(runId: string) {
        const run = self.runs.get(runId);
        if (!run) return;
        run.lastSequence = 0;
        run.openTextId = null;
        run.itemCount = 0;
        for (const message of self.messages.slice()) {
          if (message.runId === runId && message.role !== "USER") self.messages.remove(message);
        }
      },
      setRunAborting(runId: string, aborting: boolean) {
        self.runs.get(runId)?.setAborting(aborting);
      },
      dropRun(runId: string) {
        self.runs.delete(runId);
      },

      /**
       * Apply one run event. Sequences are gap-free per run from 1, so the next event of a run is
       * `lastSequence + 1`: lower is a duplicate (dropped), higher means events were missed.
       */
      applyEvent(event: AgentChatEvent): RunEventResult {
        if (self.finishedRunIds.includes(event.runId)) return "duplicate";
        let run = self.runs.get(event.runId);
        if (!run) {
          self.runs.set(event.runId, { runId: event.runId, sessionId: event.sessionId, state: "ACTIVE" });
          run = self.runs.get(event.runId)!;
        }
        if (event.sequence <= run.lastSequence) return "duplicate";
        if (event.sequence > run.lastSequence + 1) return "gap";
        run.lastSequence = event.sequence;
        run.state = "ACTIVE";

        // Other chats only track the run (the list shows it running); their messages load when opened.
        const shown = run.sessionId === self.activeSessionId;
        switch (event.type) {
          case "TEXT_TOKEN":
            if (shown) openText(run).appendText(event.text ?? "");
            break;
          case "TEXT_DELTA":
            if (shown) {
              if (event.text) openText(run).setText(event.text);
              closeOpenText(run);
            }
            break;
          case "TOOL_START":
            if (shown) {
              closeOpenText(run);
              pushLive(run, { role: "TOOL", toolName: event.toolName ?? "tool", toolCallId: event.toolCallId ?? null });
            }
            break;
          case "TOOL_END":
            if (shown) {
              const tool = [...self.messages]
                .reverse()
                .find(
                  (message) =>
                    message.runId === run.runId &&
                    message.role === "TOOL" &&
                    message.status === "RUNNING" &&
                    (event.toolCallId ? message.toolCallId === event.toolCallId : message.toolName === event.toolName),
                );
              if (tool) {
                tool.setStatus(event.success === false ? "FAILED" : "COMPLETED");
                tool.setFiles(event.files ?? []);
              }
            }
            break;
          case "LIFECYCLE_END":
            if (shown) closeOpenText(run);
            break;
          case "ERROR":
            run.errorClass = event.errorClass ?? run.errorClass;
            break;
          case "FINAL":
            if (shown) finishRun(run, event);
            else forgetRun(run.runId);
            return "final";
        }
        return "applied";
      },

      // --- Attachments ------------------------------------------------------------------------

      addAttachment(id: string, name: string, sizeBytes: number) {
        self.attachments.push({ id, name, status: "UPLOADING", sizeBytes });
      },
      attachmentReady(id: string, file: AgentChatFile) {
        self.attachments.find((attachment) => attachment.id === id)?.ready(file);
      },
      attachmentFailed(id: string, error: string) {
        self.attachments.find((attachment) => attachment.id === id)?.fail(error);
      },
      removeAttachment(id: string) {
        const attachment = self.attachments.find((item) => item.id === id);
        if (attachment) self.attachments.remove(attachment);
      },
      requestPrefill(prompt: string) {
        const trimmed = prompt.trim();
        if (!trimmed) return;
        self.pendingPrefill = trimmed;
        self.prefillNonce += 1;
      },
      clearPendingPrefill() {
        self.pendingPrefill = null;
      },
    };

    function upsert(session: AgentChatSessionInfo): void {
      const existing = self.sessions.find((item) => item.id === session.id);
      if (existing) {
        existing.title = session.title;
        existing.pinned = session.pinned;
        existing.archivedAt = session.archivedAt ?? null;
        existing.channel = session.channel ?? null;
        existing.lastMessageAt = session.lastMessageAt;
        existing.updatedAt = session.updatedAt;
      } else {
        self.sessions.push(sessionSnapshot(session));
      }
    }
  });

export type IChatStore = Instance<typeof ChatStoreModel>;

export function createAgentChatStore(): IChatStore {
  return ChatStoreModel.create({});
}
