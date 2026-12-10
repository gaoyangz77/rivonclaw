import { describe, expect, it, vi } from "vitest";
import type { AgentChatApi, AgentChatEvent, AgentChatMessage, AgentChatSessionInfo } from "../../../api/agent-chat.js";
import { WorkspaceFileUnavailableError } from "../../../api/workspace-file-unavailable.js";
import type { HostEventName } from "../../../host/index.js";
import { createAgentChatStore } from "../store/agent-chat-store.js";
import { AgentChatController } from "./AgentChatController.js";

const NOW = "2026-11-28T10:00:00.000Z";

function session(id: string, overrides: Partial<AgentChatSessionInfo> = {}): AgentChatSessionInfo {
  return { id, title: id, pinned: false, archivedAt: null, lastMessageAt: NOW, createdAt: NOW, updatedAt: NOW, ...overrides };
}

function message(id: string, runId: string, role: AgentChatMessage["role"], text: string, overrides: Partial<AgentChatMessage> = {}): AgentChatMessage {
  return { id, runId, role, text, files: [], status: "COMPLETED", createdAt: NOW, ...overrides } as AgentChatMessage;
}

function event(runId: string, sequence: number, type: AgentChatEvent["type"], extra: Partial<AgentChatEvent> = {}): AgentChatEvent {
  return { sessionId: "s1", runId, sequence, type, ...extra } as AgentChatEvent;
}

/** The host seen from the page: a bus the test pushes events into. */
function fakeHost() {
  const handlers = new Map<string, Set<(payload: unknown) => void>>();
  return {
    events: {
      subscribe(name: HostEventName, handler: (payload: unknown) => void) {
        if (!handlers.has(name)) handlers.set(name, new Set());
        handlers.get(name)!.add(handler);
        return () => handlers.get(name)!.delete(handler);
      },
    },
    emit(name: HostEventName, payload: unknown) {
      for (const handler of handlers.get(name) ?? []) handler(payload);
    },
    live(e: AgentChatEvent) {
      this.emit("agent-chat-event", e);
    },
    /** What the web host emits when the socket came back. */
    reconnected() {
      this.emit("entity-snapshot", null);
    },
  };
}

function fakeApi(overrides: Partial<AgentChatApi> = {}) {
  const calls = { upload: [] as Array<[string, string]> };
  const api: AgentChatApi = {
    listSessions: vi.fn(async () => ({ sessions: [session("s1")], nextCursor: null })),
    createSession: vi.fn(async () => session("new")),
    renameSession: vi.fn(async (id, title) => session(id, { title })),
    setPinned: vi.fn(async (id, pinned) => session(id, { pinned })),
    setArchived: vi.fn(async (id, archived) => session(id, { archivedAt: archived ? NOW : null })),
    deleteSession: vi.fn(async () => undefined),
    history: vi.fn(async () => ({ messages: [], hasMore: false, nextBefore: null, activeRun: null })),
    runEvents: vi.fn(async () => []),
    send: vi.fn(async ({ sessionId }) => ({ runId: "r1", replayed: false, session: session(sessionId, { title: "Hello" }) })),
    abort: vi.fn(async () => "ABORT_REQUESTED" as const),
    upload: vi.fn(async (sessionId, file) => {
      calls.upload.push([sessionId, file.name]);
      return { path: `uploads/${sessionId}/${file.name}`, name: file.name, sizeBytes: file.size, contentType: "text/csv" };
    }),
    preview: vi.fn(),
    downloadUrl: vi.fn(async () => "https://files.example/x"),
    ...overrides,
  } as AgentChatApi;
  return { api, calls };
}

async function started(overrides: Partial<AgentChatApi> = {}, linkedSessionId: string | null = null) {
  const host = fakeHost();
  const { api, calls } = fakeApi(overrides);
  const store = createAgentChatStore();
  let n = 0;
  const controller = new AgentChatController({
    store,
    api,
    events: host.events,
    newId: () => `id${++n}`,
    timeZone: () => "Asia/Shanghai",
    reportError: () => {},
  });
  await controller.start(linkedSessionId);
  return { host, api, calls, store, controller };
}

const texts = (store: ReturnType<typeof createAgentChatStore>) => store.messages.map((m) => `${m.role}:${m.text}`);

describe("AgentChatController", () => {
  it("tells the person a file is no longer available instead of a generic download failure", async () => {
    const { store, controller } = await started({
      downloadUrl: vi.fn(async () => {
        throw new WorkspaceFileUnavailableError("outputs/a.csv");
      }),
    });
    await controller.download("s1", "outputs/a.csv", "a.csv");
    expect(store.error).toBe("fileUnavailable");
    expect(store.errorDetail).toBeNull();
  });

  it("lists the chats and opens the newest with its history", async () => {
    const { store, api } = await started({
      history: vi.fn(async () => ({
        messages: [message("r0:1", "r0", "USER", "earlier"), message("r0:2", "r0", "ASSISTANT", "answer")],
        hasMore: false,
        nextBefore: null,
        activeRun: null,
      })),
    });
    expect(api.listSessions).toHaveBeenCalledWith({ archived: false, limit: 30 });
    expect(store.activeSessionId).toBe("s1");
    expect(texts(store)).toEqual(["USER:earlier", "ASSISTANT:answer"]);
    expect(store.activeRun).toBeNull();
  });

  it("opens the chat the address names instead of the newest, when it is one of the listed chats", async () => {
    const listSessions = vi.fn(async () => ({ sessions: [session("s1"), session("s2")], nextCursor: null }));
    const linked = await started({ listSessions }, "s2");
    expect(linked.store.activeSessionId).toBe("s2");
    expect(linked.api.history).toHaveBeenCalledWith({ sessionId: "s2", limit: 20 });

    // A chat that is not among the person's listed chats is not asked for: the newest opens.
    const unknown = await started({ listSessions }, "someone-elses");
    expect(unknown.store.activeSessionId).toBe("s1");
    expect(unknown.api.history).not.toHaveBeenCalledWith(expect.objectContaining({ sessionId: "someone-elses" }));
  });

  it("opens a chat another page asked for, listed even when the first page did not have it", async () => {
    const listSessions = vi
      .fn()
      .mockResolvedValueOnce({ sessions: [session("s1")], nextCursor: null })
      .mockResolvedValue({ sessions: [session("task-chat", { title: "Daily digest", lastMessageAt: "2026-11-28T11:00:00.000Z" }), session("s1")], nextCursor: null });
    const { store, api, controller } = await started({ listSessions });
    expect(store.activeSessionId).toBe("s1");

    await controller.openRequestedSession("task-chat");
    expect(store.activeSessionId).toBe("task-chat");
    expect(store.activeSession?.title).toBe("Daily digest");
    expect(api.history).toHaveBeenLastCalledWith({ sessionId: "task-chat", limit: 20 });
  });

  it("streams tokens into one message, closes it on the turn text, and ends on FINAL with the server rows", async () => {
    const serverRows = [
      message("r1:1", "r1", "USER", "hi"),
      message("r1:2", "r1", "TOOL", "", { toolName: "python" }),
      message("r1:3", "r1", "ASSISTANT", "Hello there"),
    ];
    const history = vi
      .fn()
      .mockResolvedValueOnce({ messages: [], hasMore: false, nextBefore: null, activeRun: null })
      .mockResolvedValue({ messages: serverRows, hasMore: false, nextBefore: null, activeRun: null });
    const { host, store, controller, api } = await started({ history });

    expect(await controller.send("hi")).toBe(true);
    expect(api.send).toHaveBeenCalledWith({ sessionId: "s1", text: "hi", attachmentPaths: [], idempotencyKey: "id1", timeZone: "Asia/Shanghai" });
    expect(texts(store)).toEqual(["USER:hi"]);
    expect(store.activeRun?.runId).toBe("r1");

    host.live(event("r1", 1, "TEXT_TOKEN", { text: "Hel" }));
    host.live(event("r1", 2, "TEXT_TOKEN", { text: "lo" }));
    expect(texts(store)).toEqual(["USER:hi", "ASSISTANT:Hello"]);
    expect(store.messages[1].status).toBe("RUNNING");

    // The whole turn text replaces the streamed fragments and closes the message.
    host.live(event("r1", 3, "TEXT_DELTA", { text: "Hello there" }));
    expect(texts(store)).toEqual(["USER:hi", "ASSISTANT:Hello there"]);
    expect(store.messages[1].status).toBe("COMPLETED");

    host.live(event("r1", 4, "TOOL_START", { toolName: "python", toolCallId: "c1" }));
    expect(store.messages[2]).toMatchObject({ role: "TOOL", status: "RUNNING", toolName: "python" });
    host.live(event("r1", 5, "TOOL_END", { toolName: "python", toolCallId: "c1", success: true }));
    expect(store.messages[2].status).toBe("COMPLETED");

    host.live(event("r1", 6, "TEXT_DELTA", { text: "Done." }));
    host.live(event("r1", 7, "LIFECYCLE_END"));
    host.live(event("r1", 8, "FINAL", { text: "Done.", outcome: "REPLIED" }));
    await vi.waitFor(() => expect(store.activeRun).toBeNull());

    // The server's rows of the run replaced the ones built from events.
    await vi.waitFor(() => expect(texts(store)).toEqual(["USER:hi", "TOOL:", "ASSISTANT:Hello there"]));
    expect(store.messages.every((m) => !m.live)).toBe(true);
    expect(api.history).toHaveBeenLastCalledWith({ sessionId: "s1", limit: 2 });
  });

  it("keeps what it built when the server has no assistant row for the run yet", async () => {
    const history = vi
      .fn()
      .mockResolvedValueOnce({ messages: [], hasMore: false, nextBefore: null, activeRun: null })
      .mockResolvedValue({ messages: [message("r1:user", "r1", "USER", "hi")], hasMore: false, nextBefore: null, activeRun: null });
    const { host, store, controller } = await started({ history });
    await controller.send("hi");
    host.live(event("r1", 1, "TEXT_DELTA", { text: "Quick answer" }));
    host.live(event("r1", 2, "FINAL", { text: "Quick answer", outcome: "REPLIED" }));
    await vi.waitFor(() => expect(store.activeRun).toBeNull());
    expect(texts(store)).toEqual(["USER:hi", "ASSISTANT:Quick answer"]);
  });

  it("shows the files a tool produced on TOOL_END, with their sizes", async () => {
    const { host, store, controller } = await started();
    await controller.send("make a report");
    host.live(event("r1", 1, "TOOL_START", { toolName: "write_file", toolCallId: "c1" }));
    host.live(
      event("r1", 2, "TOOL_END", {
        toolName: "write_file",
        toolCallId: "c1",
        success: true,
        files: [{ path: "outputs/report.xlsx", name: "report.xlsx", sizeBytes: 2048, contentType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }],
      }),
    );
    const tool = store.messages.find((m) => m.role === "TOOL")!;
    expect(tool.files.map((f) => [f.path, f.name, f.sizeBytes])).toEqual([["outputs/report.xlsx", "report.xlsx", 2048]]);
  });

  it("marks a failed tool, and a failed run with its error class", async () => {
    const { host, store, controller } = await started();
    await controller.send("x");
    host.live(event("r1", 1, "TOOL_START", { toolName: "python", toolCallId: "c1" }));
    host.live(event("r1", 2, "TOOL_END", { toolName: "python", toolCallId: "c1", success: false }));
    host.live(event("r1", 3, "ERROR", { errorClass: "MODEL_ERROR" }));
    host.live(event("r1", 4, "FINAL", { outcome: "FAILED" }));
    await vi.waitFor(() => expect(store.activeRun).toBeNull());
    expect(store.messages.find((m) => m.role === "TOOL")!.status).toBe("FAILED");
    const last = store.messages[store.messages.length - 1];
    expect(last).toMatchObject({ role: "ASSISTANT", status: "FAILED", errorClass: "MODEL_ERROR" });
  });

  it("stops a run: asks the backend, disables the button, and ends on the text-free FINAL", async () => {
    const { host, store, controller, api } = await started();
    await controller.send("long task");
    host.live(event("r1", 1, "TEXT_TOKEN", { text: "Working on" }));

    const aborting = controller.abort();
    expect(store.activeRun?.aborting).toBe(true);
    await aborting;
    expect(api.abort).toHaveBeenCalledWith("r1");

    host.live(event("r1", 2, "FINAL", { outcome: "ABORTED" }));
    await vi.waitFor(() => expect(store.activeRun).toBeNull());
    // What the agent had said is kept, marked as cut off.
    const last = store.messages[store.messages.length - 1];
    expect(last).toMatchObject({ role: "ASSISTANT", text: "Working on", status: "ABORTED" });
  });

  it("re-enables the button when stopping is refused", async () => {
    const { store, controller } = await started({ abort: vi.fn(async () => Promise.reject(new Error("boom"))) });
    await controller.send("x");
    await controller.abort();
    expect(store.activeRun?.aborting).toBe(false);
    expect(store.error).toBe("abort");
  });

  it("resumes after a dropped connection: replays from the last applied sequence and drops duplicates", async () => {
    const log = [
      event("r1", 1, "TEXT_TOKEN", { text: "a" }),
      event("r1", 2, "TEXT_TOKEN", { text: "b" }),
      event("r1", 3, "TEXT_TOKEN", { text: "c" }),
      event("r1", 4, "TEXT_TOKEN", { text: "d" }),
      event("r1", 5, "TEXT_DELTA", { text: "abcd" }),
      event("r1", 6, "FINAL", { text: "abcd", outcome: "REPLIED" }),
    ];
    let published = 0;
    // A sloppy backend: it also returns the event at the sequence asked for, which the page already has.
    const runEvents = vi.fn(async ({ afterSequence }: { afterSequence: number }) => log.slice(Math.max(afterSequence - 1, 0), published));
    const { host, store, controller } = await started({ runEvents });
    await controller.send("go");

    published = 2;
    host.live(log[0]);
    host.live(log[1]);
    host.live(log[1]); // a duplicate from the live stream
    expect(texts(store)).toEqual(["USER:go", "ASSISTANT:ab"]);

    // The socket dropped; events 3 to 6 were published meanwhile.
    published = 6;
    runEvents.mockClear();
    host.reconnected();
    await vi.waitFor(() => expect(store.activeRun).toBeNull());
    expect(runEvents).toHaveBeenCalledWith({ runId: "r1", afterSequence: 2, limit: 1000 });
    expect(store.messages.find((m) => m.role === "ASSISTANT")!.text).toBe("abcd");
    // Nothing was applied twice.
    expect(store.messages.filter((m) => m.role === "ASSISTANT")).toHaveLength(1);
  });

  it("fills a hole in the live stream from the backend, then carries on", async () => {
    const log = [1, 2, 3, 4].map((n) => event("r1", n, "TEXT_TOKEN", { text: String(n) }));
    let published = 0;
    const runEvents = vi.fn(async ({ afterSequence }: { afterSequence: number }) => log.filter((e) => e.sequence > afterSequence && e.sequence <= published));
    const { host, store, controller } = await started({ runEvents });
    await controller.send("go");
    runEvents.mockClear();

    published = 4;
    host.live(log[0]);
    host.live(log[3]); // 2 and 3 were missed
    await vi.waitFor(() => expect(store.runLastSequence("r1")).toBe(4));
    expect(runEvents).toHaveBeenCalledWith({ runId: "r1", afterSequence: 1, limit: 1000 });
    expect(texts(store)).toEqual(["USER:go", "ASSISTANT:1234"]);
  });

  it("applies a live event that arrives while the replay is in flight, once", async () => {
    let release!: () => void;
    const gate = new Promise<void>((resolve) => (release = resolve));
    const log = [1, 2, 3].map((n) => event("r1", n, "TEXT_TOKEN", { text: String(n) }));
    let published = 0;
    let gated = false;
    const runEvents = vi.fn(async ({ afterSequence }: { afterSequence: number }) => {
      if (gated) await gate;
      return log.filter((e) => e.sequence > afterSequence && e.sequence <= published);
    });
    const { host, store, controller } = await started({ runEvents });
    await controller.send("go");
    published = 1;
    host.live(log[0]);

    gated = true;
    host.reconnected(); // starts a replay that waits on the gate
    await vi.waitFor(() => expect(runEvents).toHaveBeenCalledTimes(2));
    published = 3;
    host.live(log[1]); // arrives meanwhile: held until the replay is done
    expect(store.runLastSequence("r1")).toBe(1);
    release();
    await vi.waitFor(() => expect(store.runLastSequence("r1")).toBe(3));
    expect(texts(store)).toEqual(["USER:go", "ASSISTANT:123"]);
  });

  it("opens a chat that has a run going: user message from history, the rest rebuilt from the run's events", async () => {
    const log = [
      event("r9", 1, "TEXT_DELTA", { text: "First part." }),
      event("r9", 2, "TOOL_START", { toolName: "read", toolCallId: "c1" }),
      event("r9", 3, "TOOL_END", { toolName: "read", toolCallId: "c1", success: true }),
      event("r9", 4, "TEXT_TOKEN", { text: "Sec" }),
    ];
    const runEvents = vi.fn(async ({ afterSequence }: { afterSequence: number }) => log.filter((e) => e.sequence > afterSequence));
    const { host, store } = await started({
      runEvents,
      history: vi.fn(async () => ({
        // The transcript already holds a finished model turn of the running run: it must not show twice.
        messages: [message("r8:1", "r8", "USER", "old"), message("r8:2", "r8", "ASSISTANT", "old answer"), message("r9:1", "r9", "USER", "do it"), message("r9:2", "r9", "ASSISTANT", "First part.")],
        hasMore: false,
        nextBefore: null,
        activeRun: { runId: "r9", state: "ACTIVE" as const, lastSequence: 4 },
      })),
    });
    expect(runEvents).toHaveBeenCalledWith({ runId: "r9", afterSequence: 0, limit: 1000 });
    expect(texts(store)).toEqual(["USER:old", "ASSISTANT:old answer", "USER:do it", "ASSISTANT:First part.", "TOOL:", "ASSISTANT:Sec"]);
    expect(store.activeRun).toMatchObject({ runId: "r9", lastSequence: 4 });

    // The live stream carries on from the replay, repeating nothing.
    host.live(event("r9", 4, "TEXT_TOKEN", { text: "Sec" }));
    host.live(event("r9", 5, "TEXT_TOKEN", { text: "ond" }));
    expect(store.messages[store.messages.length - 1].text).toBe("Second");
  });

  it("pages back through history without repeating or replacing what is shown", async () => {
    const newest = { messages: [message("r2:1", "r2", "USER", "two"), message("r2:2", "r2", "ASSISTANT", "answer two")], hasMore: true, nextBefore: "r2", activeRun: null };
    const older = { messages: [message("r1:1", "r1", "USER", "one"), message("r1:2", "r1", "ASSISTANT", "answer one"), message("r2:1", "r2", "USER", "two")], hasMore: false, nextBefore: null, activeRun: null };
    const history = vi.fn().mockResolvedValueOnce(newest).mockResolvedValueOnce(older);
    const { store, controller } = await started({ history });
    expect(store.hasMore).toBe(true);

    await controller.loadOlder();
    expect(history).toHaveBeenLastCalledWith({ sessionId: "s1", before: "r2", limit: 20 });
    expect(texts(store)).toEqual(["USER:one", "ASSISTANT:answer one", "USER:two", "ASSISTANT:answer two"]);
    expect(store.hasMore).toBe(false);
    await controller.loadOlder();
    expect(history).toHaveBeenCalledTimes(2);
  });

  it("uploads attachments into the chat, then sends their paths with the message", async () => {
    const { store, controller, api, calls } = await started();
    const file = new File(["a,b\n1,2"], "data.csv", { type: "text/csv" });
    await controller.attachFiles([file]);
    expect(calls.upload).toEqual([["s1", "data.csv"]]);
    expect(store.readyAttachmentPaths).toEqual(["uploads/s1/data.csv"]);

    await controller.send("summarize this");
    expect(api.send).toHaveBeenCalledWith(expect.objectContaining({ text: "summarize this", attachmentPaths: ["uploads/s1/data.csv"] }));
    // The sent message shows the file, and the next message starts with none.
    expect(store.messages[0].files.map((f) => f.name)).toEqual(["data.csv"]);
    expect(store.attachments).toHaveLength(0);
  });

  it("refuses a file over 25 MB without uploading it, and does not send while an upload runs", async () => {
    const { store, controller, api } = await started();
    const big = new File(["x"], "big.bin");
    Object.defineProperty(big, "size", { value: 26 * 1024 * 1024 });
    await controller.attachFiles([big]);
    expect(api.upload).not.toHaveBeenCalled();
    expect(store.attachments[0]).toMatchObject({ status: "FAILED", error: "TOO_LARGE" });

    let finish!: () => void;
    const slow = new Promise<void>((resolve) => (finish = resolve));
    (api.upload as ReturnType<typeof vi.fn>).mockImplementationOnce(async () => {
      await slow;
      return { path: "uploads/s1/a.txt", name: "a.txt", contentType: "text/plain" };
    });
    const uploading = controller.attachFiles([new File(["a"], "a.txt")]);
    await vi.waitFor(() => expect(store.hasUploadsInFlight).toBe(true));
    expect(await controller.send("hello")).toBe(false);
    finish();
    await uploading;
    expect(await controller.send("hello")).toBe(true);
  });

  it("creates a chat when sending with none open", async () => {
    const { store, controller, api } = await started({ listSessions: vi.fn(async () => ({ sessions: [], nextCursor: null })) });
    expect(store.activeSessionId).toBeNull();
    await controller.send("first words");
    expect(api.createSession).toHaveBeenCalled();
    expect(api.send).toHaveBeenCalledWith(expect.objectContaining({ sessionId: "new" }));
    expect(store.activeSessionId).toBe("new");
    // The send named the chat.
    expect(store.activeSession?.title).toBe("Hello");
  });

  it("takes the message back and says why when the backend refuses it", async () => {
    const { store, controller } = await started({ send: vi.fn(async () => Promise.reject(new Error("quota"))) });
    expect(await controller.send("hi")).toBe(false);
    expect(store.messages).toHaveLength(0);
    expect(store.activeRun).toBeNull();
    expect(store.error).toBe("send");
    expect(store.errorDetail).toBe("quota");
  });

  it("does not send a second message while a reply is going", async () => {
    const { controller, api } = await started();
    await controller.send("one");
    expect(await controller.send("two")).toBe(false);
    expect(api.send).toHaveBeenCalledTimes(1);
  });

  it("renames, pins, archives and deletes chats", async () => {
    const { store, controller, api } = await started({
      listSessions: vi.fn(async () => ({ sessions: [session("s1"), session("s2", { lastMessageAt: "2026-11-27T10:00:00.000Z" })], nextCursor: null })),
    });
    expect(store.orderedSessions.map((s) => s.id)).toEqual(["s1", "s2"]);

    await controller.rename("s2", "Quarterly numbers");
    expect(api.renameSession).toHaveBeenCalledWith("s2", "Quarterly numbers");
    expect(store.sessions.find((s) => s.id === "s2")!.title).toBe("Quarterly numbers");

    await controller.setPinned("s2", true);
    expect(store.orderedSessions.map((s) => s.id)).toEqual(["s2", "s1"]);

    // Archiving the open chat leaves the list and opens the next one.
    await controller.setArchived("s1", true);
    expect(store.sessions.map((s) => s.id)).toEqual(["s2"]);
    expect(store.activeSessionId).toBe("s2");

    await controller.remove("s2");
    expect(api.deleteSession).toHaveBeenCalledWith("s2");
    expect(store.sessions).toHaveLength(0);
    expect(store.activeSessionId).toBeNull();
  });

  it("switches to the archive list and back", async () => {
    const listSessions = vi.fn(async ({ archived }: { archived: boolean }) => ({
      sessions: archived ? [session("old", { archivedAt: NOW })] : [session("s1")],
      nextCursor: null,
    }));
    const { store, controller } = await started({ listSessions });
    await controller.showSessions("ARCHIVED");
    expect(listSessions).toHaveBeenLastCalledWith({ archived: true, limit: 30 });
    expect(store.sessions.map((s) => s.id)).toEqual(["old"]);
    await controller.showSessions("ACTIVE");
    expect(store.sessions.map((s) => s.id)).toEqual(["s1"]);
  });

  it("tracks a run in another chat without drawing it, and lists it as running", async () => {
    const { host, store } = await started();
    host.live({ ...event("rx", 1, "TEXT_TOKEN", { text: "hidden" }), sessionId: "s2" });
    expect(store.messages).toHaveLength(0);
    expect(store.runningSessionIds.has("s2")).toBe(true);
    host.live({ ...event("rx", 2, "FINAL", { outcome: "REPLIED" }), sessionId: "s2" });
    await vi.waitFor(() => expect(store.runningSessionIds.size).toBe(0));
  });

  describe("a chat of a messaging app", () => {
    const channelChat = () => ({ listSessions: vi.fn(async () => ({ sessions: [session("w1", { channel: "WECHAT" })], nextCursor: null })) });

    it("does not send, upload, stop, or reuse it as a new chat", async () => {
      const { api, store, controller } = await started(channelChat());
      expect(store.activeChannel).toBe("WECHAT");
      expect(await controller.send("hello")).toBe(false);
      await controller.attachFiles([new File(["a"], "a.csv")]);
      store.trackRun("r9", "w1", "ACTIVE");
      await controller.abort();
      expect(api.send).not.toHaveBeenCalled();
      expect(api.upload).not.toHaveBeenCalled();
      expect(api.abort).not.toHaveBeenCalled();
      expect(api.createSession).not.toHaveBeenCalled();
      expect(store.messages).toHaveLength(0);
      // An empty channel chat is not "already a new chat".
      expect(await controller.newChat()).toBe("new");
      expect(api.createSession).toHaveBeenCalledTimes(1);
    });

    it("keeps following its live messages", async () => {
      const { host, store } = await started(channelChat());
      host.live({ ...event("r5", 1, "TEXT_TOKEN", { text: "reply" }), sessionId: "w1" });
      expect(texts(store)).toEqual(["ASSISTANT:reply"]);
    });

    it("learns the mark and says why when the backend refuses a send with CHANNEL_SESSION_READ_ONLY", async () => {
      const refused = Object.assign(new Error("read only"), { errors: [{ extensions: { code: "CHANNEL_SESSION_READ_ONLY" } }] });
      const listSessions = vi
        .fn()
        .mockResolvedValueOnce({ sessions: [session("s1")], nextCursor: null })
        .mockResolvedValue({ sessions: [session("s1", { channel: "FEISHU" })], nextCursor: null });
      const { api, store, controller } = await started({ listSessions, send: vi.fn(async () => Promise.reject(refused)) });
      expect(await controller.send("hi")).toBe(false);
      expect(store.error).toBe("channelReadOnly");
      expect(store.messages.filter((m) => m.role === "USER")).toHaveLength(0);
      expect(store.activeChannel).toBe("FEISHU");
      expect(api.send).toHaveBeenCalledTimes(1);
    });
  });

  it("stops listening when stopped", async () => {
    const { host, store, controller } = await started();
    controller.stop();
    host.live(event("r1", 1, "TEXT_TOKEN", { text: "late" }));
    expect(store.runs.size).toBe(0);
  });
});
