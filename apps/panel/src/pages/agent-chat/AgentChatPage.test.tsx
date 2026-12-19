import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { applyPatch } from "mobx-state-tree";
import i18n from "i18next";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import "../../i18n/index.js";
import type { AgentChatApi, AgentChatEvent, AgentChatMessage, AgentChatSessionInfo } from "../../api/agent-chat.js";
import { WorkspaceFileUnavailableError } from "../../api/workspace-file-unavailable.js";
import type { HostEventName } from "../../host/index.js";
import type { PreviewContent } from "./agent-chat-preview.js";
import { AgentChatServices } from "./AgentChatProvider.js";
import { entityStore } from "../../store/entity-store.js";
import { runtimeStatusStore } from "../../store/runtime-status-store.js";
import { getOnboardingStateSnapshot, resetOnboardingStateForTests } from "../../lib/onboarding-state.js";
import { PENDING_CHAT_PROMPT_STORAGE_KEY, PREFILL_AGENT_CHAT_EVENT } from "./agent-chat-prefill.js";
import { AgentChatPageView } from "./AgentChatPage.js";
import { FilePreviewModal } from "./components/FilePreviewModal.js";
import { AgentChatController } from "./controllers/AgentChatController.js";
import { createAgentChatStore } from "./store/agent-chat-store.js";

const NOW = "2026-11-28T10:00:00.000Z";

beforeEach(() => {
  Object.defineProperty(HTMLElement.prototype, "scrollIntoView", { value: vi.fn(), writable: true, configurable: true });
});
afterEach(() => {
  vi.restoreAllMocks();
  runtimeStatusStore.applyLocalSettings({});
});

/** The two chat display preferences, as the browser host applies them from its storage. */
function chatDisplay(showAgentEvents: boolean, preserveToolEvents: boolean) {
  act(() =>
    runtimeStatusStore.applyLocalSettings({
      chat_show_agent_events: String(showAgentEvents),
      chat_preserve_tool_events: String(preserveToolEvents),
    }),
  );
}

function session(id: string, title: string, overrides: Partial<AgentChatSessionInfo> = {}): AgentChatSessionInfo {
  return { id, title, pinned: false, archivedAt: null, lastMessageAt: NOW, createdAt: NOW, updatedAt: NOW, ...overrides };
}
function message(id: string, runId: string, role: AgentChatMessage["role"], text: string, overrides: Partial<AgentChatMessage> = {}): AgentChatMessage {
  return { id, runId, role, text, files: [], status: "COMPLETED", createdAt: NOW, ...overrides } as AgentChatMessage;
}
function event(sequence: number, type: AgentChatEvent["type"], extra: Partial<AgentChatEvent> = {}): AgentChatEvent {
  return { sessionId: "s1", runId: "r1", sequence, type, ...extra } as AgentChatEvent;
}

async function mountPage(overrides: Partial<AgentChatApi> = {}) {
  const handlers = new Set<(payload: unknown) => void>();
  const events = {
    subscribe(name: HostEventName, handler: (payload: unknown) => void) {
      if (name === "agent-chat-event") handlers.add(handler);
      return () => handlers.delete(handler);
    },
  };
  const api = {
    listSessions: vi.fn(async () => ({ sessions: [session("s1", "Quarterly review"), session("s2", "Pricing ideas", { lastMessageAt: "2026-11-27T10:00:00.000Z" })], nextCursor: null })),
    createSession: vi.fn(),
    renameSession: vi.fn(async (id: string, title: string) => session(id, title)),
    setPinned: vi.fn(async (id: string, pinned: boolean) => session(id, "Quarterly review", { pinned })),
    setArchived: vi.fn(),
    deleteSession: vi.fn(async () => undefined),
    history: vi.fn(async () => ({
      messages: [message("r0:1", "r0", "USER", "What sold best?"), message("r0:2", "r0", "ASSISTANT", "**Candles** led the month.")],
      hasMore: false,
      nextBefore: null,
      activeRun: null,
    })),
    runEvents: vi.fn(async () => []),
    send: vi.fn(async ({ sessionId }: { sessionId: string }) => ({ runId: "r1", replayed: false, session: session(sessionId, "Quarterly review") })),
    abort: vi.fn(async () => "ABORT_REQUESTED" as const),
    upload: vi.fn(async (sessionId: string, file: File) => ({ path: `uploads/${sessionId}/${file.name}`, name: file.name, sizeBytes: file.size, contentType: "text/csv" })),
    preview: vi.fn(async (_sessionId: string, path: string) => ({
      file: { path, name: "chart.png", sizeBytes: 10, contentType: "image/png", previewKind: "IMAGE" },
      url: "https://signed.example/chart.png",
    })),
    downloadUrl: vi.fn(async () => "https://signed.example/download"),
    ...overrides,
  } as unknown as AgentChatApi;
  const store = createAgentChatStore();
  const controller = new AgentChatController({ store, api, events, newId: (() => { let n = 0; return () => `id${++n}`; })(), timeZone: () => "UTC", reportError: () => {} });
  const { container } = render(
    <AgentChatServices store={store} controller={controller}>
      <AgentChatPageView />
    </AgentChatServices>,
  );
  await act(async () => {
    await controller.start();
  });
  const live = (e: AgentChatEvent) => act(async () => handlers.forEach((handler) => handler(e)));
  return { api, store, controller, live, container };
}

describe("AgentChatPage", () => {
  it("lists the chats and shows the open chat, with Markdown rendered and no model or run controls", async () => {
    const { container } = await mountPage();
    expect(screen.getByRole("button", { name: "Quarterly review" }).getAttribute("aria-current")).toBe("true");
    expect(screen.getByRole("button", { name: "Pricing ideas" })).toBeTruthy();
    expect(await screen.findByText("What sold best?")).toBeTruthy();
    expect(screen.getByText("Candles").tagName).toBe("STRONG");
    // The status bar of the old page (run profile, thinking level, context meter, model) is not here.
    expect(container.querySelector("select")).toBeNull();
    expect(screen.queryByRole("combobox")).toBeNull();
    expect(screen.queryByText(/thinking|context|model/i)).toBeNull();
  });

  it("sends with Enter, streams the reply, shows tool activity and a produced file, and ends cleanly", async () => {
    const user = userEvent.setup();
    chatDisplay(true, true);
    const { api, live } = await mountPage();
    await screen.findByText("What sold best?");

    await user.type(screen.getByRole("textbox"), "Make a stock sheet{Enter}");
    await waitFor(() => expect(api.send).toHaveBeenCalledWith(expect.objectContaining({ sessionId: "s1", text: "Make a stock sheet" })));
    expect(await screen.findByText("Make a stock sheet")).toBeTruthy();
    // While the reply is going the person can stop it, and cannot send another.
    expect(await screen.findByRole("button", { name: "Stop" })).toBeTruthy();
    expect((screen.getByRole("button", { name: "Send" }) as HTMLButtonElement).disabled).toBe(true);

    await live(event(1, "TEXT_TOKEN", { text: "Let me build" }));
    await live(event(2, "TEXT_TOKEN", { text: " that." }));
    expect(screen.getByText("Let me build that.")).toBeTruthy();
    await live(event(3, "TEXT_DELTA", { text: "Let me build that." }));
    await live(event(4, "TOOL_START", { toolName: "write_file", toolCallId: "c1" }));
    expect(screen.getByTestId("agent-chat-tool").textContent).toContain("Running write_file");
    await live(
      event(5, "TOOL_END", {
        toolName: "write_file",
        toolCallId: "c1",
        success: true,
        files: [{ path: "outputs/stock.xlsx", name: "stock.xlsx", sizeBytes: 2048, contentType: "application/octet-stream" }],
      }),
    );
    const tool = screen.getByTestId("agent-chat-tool");
    expect(tool.textContent).toContain("Ran write_file");
    expect(within(tool).getByText("stock.xlsx")).toBeTruthy();
    expect(within(tool).getByText("2.0 KB")).toBeTruthy();

    await user.click(within(tool).getByRole("button", { name: "Download" }));
    await waitFor(() => expect(api.downloadUrl).toHaveBeenCalledWith("s1", "outputs/stock.xlsx"));

    await live(event(6, "FINAL", { text: "Let me build that.", outcome: "REPLIED" }));
    await waitFor(() => expect(screen.queryByRole("button", { name: "Stop" })).toBeNull());
  });

  describe("links to the AI's temporary files", () => {
    const reply = (text: string): Partial<AgentChatApi> => ({
      history: vi.fn(async () => ({ messages: [message("r0:2", "r0", "ASSISTANT", text)], hasMore: false, nextBefore: null, activeRun: null })),
    });

    it("downloads the file a relative link names instead of navigating to it", async () => {
      const { api } = await mountPage(reply("[报表：库存.xlsx](outputs/%E5%BA%93%E5%AD%98.xlsx)"));
      const link = await screen.findByRole("link", { name: "报表：库存.xlsx" });
      const click = new MouseEvent("click", { bubbles: true, cancelable: true });
      await act(async () => {
        link.dispatchEvent(click);
      });
      expect(click.defaultPrevented).toBe(true);
      await waitFor(() => expect(api.downloadUrl).toHaveBeenCalledWith("s1", "outputs/库存.xlsx"));
    });

    it("leaves a web link to the browser", async () => {
      const { api } = await mountPage(reply("[docs](https://example.com/a)"));
      const link = await screen.findByRole("link", { name: "docs" });
      const click = new MouseEvent("click", { bubbles: true, cancelable: true });
      await act(async () => {
        link.dispatchEvent(click);
      });
      expect(click.defaultPrevented).toBe(false);
      expect(link.getAttribute("target")).toBe("_blank");
      expect(api.downloadUrl).not.toHaveBeenCalled();
    });

    it("tells the person when the Backend refuses the path", async () => {
      const { api, store } = await mountPage({
        ...reply("[x](../secret.xlsx)"),
        downloadUrl: vi.fn(async (_sessionId: string, path: string) => {
          throw new WorkspaceFileUnavailableError(path);
        }),
      });
      const link = await screen.findByRole("link", { name: "x" });
      await act(async () => {
        link.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
      });
      await waitFor(() => expect(store.error).toBe("fileUnavailable"));
      expect(api.downloadUrl).toHaveBeenCalledWith("s1", "../secret.xlsx");
    });
  });

  describe("chat display preferences", () => {
    const FILE = { path: "outputs/stock.xlsx", name: "stock.xlsx", sizeBytes: 2048, contentType: "application/octet-stream" };

    async function runWithTool(overrides: Partial<AgentChatApi> = {}) {
      const user = userEvent.setup();
      const page = await mountPage(overrides);
      await screen.findByText("What sold best?");
      await user.type(screen.getByRole("textbox"), "Make a stock sheet{Enter}");
      await screen.findByRole("button", { name: "Stop" });
      await page.live(event(1, "TOOL_START", { toolName: "write_file", toolCallId: "c1" }));
      return page;
    }
    const endTool = (page: Awaited<ReturnType<typeof mountPage>>, files: unknown[] = []) =>
      page.live(event(2, "TOOL_END", { toolName: "write_file", toolCallId: "c1", success: true, files } as Partial<AgentChatEvent>));

    it("by default shows the tool call while it runs and drops its line when it ends", async () => {
      const page = await runWithTool();
      expect(screen.getByTestId("agent-chat-tool").textContent).toContain("Running write_file");

      await endTool(page);
      expect(screen.queryByTestId("agent-chat-tool")).toBeNull();
      expect(screen.queryByText(/write_file/)).toBeNull();
    });

    it("keeps the files a tool produced even when its line is not kept", async () => {
      const page = await runWithTool();
      await endTool(page, [FILE]);

      expect(screen.queryByTestId("agent-chat-tool")).toBeNull();
      expect(screen.queryByText(/write_file/)).toBeNull();
      expect(within(screen.getByTestId("agent-chat-tool-files")).getByText("stock.xlsx")).toBeTruthy();
    });

    it("keeps the finished tool call with the preserve preference on", async () => {
      chatDisplay(true, true);
      const page = await runWithTool();
      await endTool(page);
      expect(screen.getByTestId("agent-chat-tool").textContent).toContain("Ran write_file");
    });

    it("hides a running tool call with the agent status preference off, and still shows that the run is working", async () => {
      chatDisplay(false, false);
      const page = await runWithTool();
      expect(screen.queryByTestId("agent-chat-tool")).toBeNull();
      expect(screen.queryByText(/write_file/)).toBeNull();
      expect(document.querySelector(".agent-chat-working")).not.toBeNull();

      await endTool(page);
      expect(screen.queryByText(/write_file/)).toBeNull();
    });

    it("follows a preference changed while the chat is open", async () => {
      const page = await runWithTool();
      await endTool(page);
      expect(screen.queryByTestId("agent-chat-tool")).toBeNull();

      chatDisplay(true, true);
      expect(screen.getByTestId("agent-chat-tool").textContent).toContain("Ran write_file");
    });

    it("applies the preserve preference to tool calls loaded from history", async () => {
      const history = vi.fn(async () => ({
        messages: [
          message("r0:1", "r0", "USER", "What sold best?"),
          message("r0:2", "r0", "TOOL", "", { toolName: "query_orders" }),
          message("r0:3", "r0", "ASSISTANT", "Candles led the month."),
        ],
        hasMore: false,
        nextBefore: null,
        activeRun: null,
      }));
      await mountPage({ history } as Partial<AgentChatApi>);
      await screen.findByText("Candles led the month.");
      expect(screen.queryByTestId("agent-chat-tool")).toBeNull();

      chatDisplay(true, true);
      expect(screen.getByTestId("agent-chat-tool").textContent).toContain("query_orders");
    });

    it("shows when the person wrote and when each reply began, once per reply", async () => {
      const history = vi.fn(async () => ({
        messages: [
          message("r0:1", "r0", "USER", "What sold best?"),
          message("r0:2", "r0", "ASSISTANT", "Let me check."),
          message("r0:3", "r0", "TOOL", "", { toolName: "query_orders" }),
          message("r0:4", "r0", "ASSISTANT", "Candles led the month."),
        ],
        hasMore: false,
        nextBefore: null,
        activeRun: null,
      }));
      const { container } = await mountPage({ history } as Partial<AgentChatApi>);
      await screen.findByText("Candles led the month.");
      const times = Array.from(container.querySelectorAll("time.tk-v1-chat-turn-time"));
      expect(times.map((el) => el.getAttribute("dateTime"))).toEqual([NOW, NOW]);
      expect(times.every((el) => el.textContent !== "")).toBe(true);
    });
  });

  it("stops a reply from the Stop button", async () => {
    const user = userEvent.setup();
    const { api, live } = await mountPage();
    await screen.findByText("What sold best?");
    await user.type(screen.getByRole("textbox"), "go{Enter}");
    await live(event(1, "TEXT_TOKEN", { text: "Working" }));
    await user.click(await screen.findByRole("button", { name: "Stop" }));
    await waitFor(() => expect(api.abort).toHaveBeenCalledWith("r1"));
    await live(event(2, "FINAL", { outcome: "ABORTED" }));
    expect(await screen.findByText("Stopped before the reply finished.")).toBeTruthy();
  });

  it("attaches a file, uploads it into the chat, and sends its path with the message", async () => {
    const user = userEvent.setup();
    const { api } = await mountPage();
    await screen.findByText("What sold best?");

    fireEvent.change(screen.getByTestId("agent-chat-file-input"), { target: { files: [new File(["a,b"], "sales.csv", { type: "text/csv" })] } });
    await waitFor(() => expect(api.upload).toHaveBeenCalledWith("s1", expect.objectContaining({ name: "sales.csv" })));
    expect(await screen.findByText("sales.csv")).toBeTruthy();

    await user.type(screen.getByRole("textbox"), "summarize{Enter}");
    await waitFor(() => expect(api.send).toHaveBeenCalledWith(expect.objectContaining({ text: "summarize", attachmentPaths: ["uploads/s1/sales.csv"] })));
  });

  it("opens a chat, pins it from its menu, and deletes after confirming", async () => {
    const user = userEvent.setup();
    const { api, store } = await mountPage();
    await screen.findByText("What sold best?");

    await user.click(screen.getAllByRole("button", { name: "Chat actions" })[0]);
    await user.click(await screen.findByRole("menuitem", { name: "Pin" }));
    await waitFor(() => expect(api.setPinned).toHaveBeenCalledWith("s1", true));

    await user.click(screen.getAllByRole("button", { name: "Chat actions" })[0]);
    await user.click(await screen.findByRole("menuitem", { name: "Delete" }));
    expect(await screen.findByText(/will be deleted/)).toBeTruthy();
    expect(api.deleteSession).not.toHaveBeenCalled();
    const dialog = screen.getByRole("dialog");
    await user.click(within(dialog).getByRole("button", { name: "Delete" }));
    await waitFor(() => expect(api.deleteSession).toHaveBeenCalledWith("s1"));
    await waitFor(() => expect(store.sessions.map((s) => s.id)).toEqual(["s2"]));
  });

  it("says what failed, and lets the person dismiss it", async () => {
    const user = userEvent.setup();
    const { store } = await mountPage({ send: vi.fn(async () => Promise.reject(new Error("quota"))) });
    await screen.findByText("What sold best?");
    await user.type(screen.getByRole("textbox"), "hi{Enter}");
    expect(await screen.findByText("Your message wasn't sent")).toBeTruthy();
    expect(screen.getByText("quota")).toBeTruthy();
    // The draft stays for another try.
    expect((screen.getByRole("textbox") as HTMLTextAreaElement).value).toBe("hi");
    await user.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(store.error).toBeNull();
  });

  it("collapses and expands the desktop session rail, groups pinned sessions, and copies assistant replies", async () => {
    const user = userEvent.setup();
    const writeText = vi.fn(async () => undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });

    const { container } = await mountPage({
      listSessions: vi.fn(async () => ({
        sessions: [
          session("s1", "Quarterly review", { pinned: true }),
          session("s2", "Pricing ideas", { lastMessageAt: new Date().toISOString() }),
        ],
        nextCursor: null,
      })),
    });
    await screen.findByText("What sold best?");

    // Pinned chats lead; the rest are grouped by the day they were last active.
    expect(screen.getByRole("region", { name: "Pinned" })).toBeTruthy();
    expect(within(screen.getByRole("region", { name: "Today" })).getByRole("button", { name: "Pricing ideas" })).toBeTruthy();

    const toggleRail = screen.getByRole("button", { name: "Toggle chat list" });
    expect(toggleRail.getAttribute("aria-expanded")).toBe("true");
    await user.click(toggleRail);
    expect(toggleRail.getAttribute("aria-expanded")).toBe("false");
    expect(container.querySelector(".tk-v1-chat-canvas.is-rail-collapsed")).not.toBeNull();

    await user.click(screen.getByRole("button", { name: "Copy" }));
    expect(writeText).toHaveBeenCalledWith("**Candles** led the month.");
    expect(await screen.findByRole("button", { name: "Copied" })).toBeTruthy();
  });

  it("finds a chat by its title as the person types, and clears the search with Escape", async () => {
    const user = userEvent.setup();
    await mountPage();
    await screen.findByText("What sold best?");

    const search = screen.getByRole("searchbox", { name: "Search chats" });
    await user.type(search, "pric");
    expect(screen.getByRole("button", { name: "Pricing ideas" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Quarterly review" })).toBeNull();

    await user.type(search, "zzz");
    expect(screen.getByText("No chats match “priczzz”")).toBeTruthy();

    await user.type(search, "{Escape}");
    expect((search as HTMLInputElement).value).toBe("");
    expect(screen.getByRole("button", { name: "Quarterly review" })).toBeTruthy();
  });

  it("explains the archived list, restores a chat in one click, and keeps the open chat's name", async () => {
    const user = userEvent.setup();
    const archivedAt = "2026-11-20T10:00:00.000Z";
    const listSessions = vi.fn(async ({ archived }: { archived?: boolean }) =>
      archived
        ? { sessions: [session("a1", "Old campaign", { archivedAt })], nextCursor: null }
        : { sessions: [session("s1", "Quarterly review"), session("s2", "Pricing ideas")], nextCursor: null },
    );
    const setArchived = vi.fn(async (id: string, archived: boolean) =>
      session(id, "Old campaign", { archivedAt: archived ? archivedAt : null }),
    );
    const { api } = await mountPage({ listSessions, setArchived } as Partial<AgentChatApi>);
    await screen.findByText("What sold best?");

    await user.click(screen.getByRole("radio", { name: /Archived/ }));
    expect(await screen.findByText(/never deleted/)).toBeTruthy();
    // The header still names the chat that is open, though the list now shows another view.
    expect(screen.getByRole("heading", { level: 2, name: "Quarterly review" })).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "Restore" }));
    await waitFor(() => expect(api.setArchived).toHaveBeenCalledWith("a1", false));
    await waitFor(() => expect(screen.queryByRole("button", { name: "Old campaign" })).toBeNull());
    expect(await screen.findByText("No archived chats")).toBeTruthy();
  });

  it("attaches dropped files via the canvas dropzone", async () => {
    const { api, container } = await mountPage();
    await screen.findByText("What sold best?");

    const canvas = container.querySelector(".tk-v1-chat-canvas") as HTMLElement;
    const dropped = new File(["sku,qty"], "restock.csv", { type: "text/csv" });
    fireEvent.dragEnter(canvas, { dataTransfer: { types: ["Files"], files: [dropped] } });
    expect(screen.getByText("Drop files to attach")).toBeTruthy();
    fireEvent.drop(canvas, { dataTransfer: { types: ["Files"], files: [dropped] } });
    await waitFor(() =>
      expect(api.upload).toHaveBeenCalledWith("s1", expect.objectContaining({ name: "restock.csv" })),
    );
  });
});

describe("AgentChatPage, a chat of a messaging app", () => {
  const channelSessions = async () => ({
    sessions: [session("s1", "Quarterly review"), session("w1", "Mei Lin", { channel: "WECHAT", lastMessageAt: "2026-11-27T10:00:00.000Z" })],
    nextCursor: null,
  });

  it("marks the chat in the list and the header, and replaces the composer with a notice", async () => {
    const user = userEvent.setup();
    const { api, store } = await mountPage({ listSessions: vi.fn(channelSessions) });
    await screen.findByText("What sold best?");
    // A chat of the web page keeps its composer and has no mark.
    expect(screen.getByRole("textbox")).toBeTruthy();
    expect(within(screen.getByRole("button", { name: "Quarterly review" })).queryByText("WeChat")).toBeNull();

    const open = screen.getByRole("button", { name: /^Mei Lin\s*WeChat$/ });
    expect(within(open).getByText("WeChat")).toBeTruthy();
    await user.click(open);
    await waitFor(() => expect(api.history).toHaveBeenCalledWith(expect.objectContaining({ sessionId: "w1" })));
    expect(await screen.findByText("This conversation is from WeChat and is shown here read-only. Reply in WeChat.")).toBeTruthy();
    expect(screen.getAllByText("WeChat").length).toBeGreaterThanOrEqual(2); // list and header
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(screen.queryByRole("button", { name: "Send" })).toBeNull();
    expect(screen.queryByTestId("agent-chat-file-input")).toBeNull();
    expect(store.activeChannel).toBe("WECHAT");
  });

  it("still shows what the platform and the agent write, as it happens, without a Stop control", async () => {
    const user = userEvent.setup();
    const { live } = await mountPage({ listSessions: vi.fn(channelSessions) });
    await user.click(await screen.findByRole("button", { name: /^Mei Lin\s*WeChat$/ }));
    await screen.findByText("What sold best?");
    await live(event(1, "TEXT_TOKEN", { sessionId: "w1", runId: "r9", text: "Hello from the agent" }));
    expect(screen.getByText("Hello from the agent")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Stop" })).toBeNull();
  });

  it("learns that a chat belongs to a messaging app when the backend refuses the send", async () => {
    const user = userEvent.setup();
    const refused = Object.assign(new Error("read only"), { errors: [{ extensions: { code: "CHANNEL_SESSION_READ_ONLY" } }] });
    const listSessions = vi
      .fn()
      .mockResolvedValueOnce({ sessions: [session("s1", "Quarterly review")], nextCursor: null })
      .mockResolvedValue({ sessions: [session("s1", "Quarterly review", { channel: "FEISHU" })], nextCursor: null });
    const { api } = await mountPage({ listSessions, send: vi.fn(async () => Promise.reject(refused)) });
    await screen.findByText("What sold best?");
    await user.type(screen.getByRole("textbox"), "hi{Enter}");
    expect(await screen.findByText("This chat comes from a messaging app and can't be answered here")).toBeTruthy();
    expect(await screen.findByText(/conversation is from Lark/)).toBeTruthy();
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(api.send).toHaveBeenCalledTimes(1);
  });
});

describe("FilePreviewModal", () => {
  async function previewing(content: PreviewContent) {
    const store = createAgentChatStore();
    const controller = new AgentChatController({ store, api: {} as AgentChatApi, events: { subscribe: () => () => {} } });
    vi.spyOn(controller, "preview").mockResolvedValue({ name: "f", contentType: "x/y", content });
    render(
      <AgentChatServices store={store} controller={controller}>
        <FilePreviewModal file={{ sessionId: "s1", path: "outputs/f", name: "f" }} onClose={() => {}} />
      </AgentChatServices>,
    );
    return controller;
  }

  it("says the file is no longer available when the Backend no longer has it", async () => {
    const store = createAgentChatStore();
    const controller = new AgentChatController({ store, api: {} as AgentChatApi, events: { subscribe: () => () => {} } });
    vi.spyOn(controller, "preview").mockRejectedValue(new WorkspaceFileUnavailableError("outputs/f"));
    render(
      <AgentChatServices store={store} controller={controller}>
        <FilePreviewModal file={{ sessionId: "s1", path: "outputs/f", name: "f" }} onClose={() => {}} />
      </AgentChatServices>,
    );
    expect(await screen.findByText("This file is no longer available")).toBeTruthy();
    expect(screen.getByText(/kept for 24 hours/)).toBeTruthy();
    expect(screen.queryByText("Couldn't open the file")).toBeNull();
  });

  it("shows an image", async () => {
    await previewing({ kind: "image", url: "https://signed.example/a.png" });
    expect((await screen.findByRole("img", { name: "f" })).getAttribute("src")).toBe("https://signed.example/a.png");
  });

  it("shows a PDF in a frame", async () => {
    await previewing({ kind: "pdf", url: "https://signed.example/a.pdf" });
    expect((await screen.findByTitle("f")).getAttribute("src")).toBe("https://signed.example/a.pdf");
  });

  it("shows plain text and JSON as text", async () => {
    await previewing({ kind: "text", text: "just words" });
    expect(await screen.findByText("just words")).toBeTruthy();
    cleanup();
    await previewing({ kind: "json", text: '{\n  "a": 1\n}' });
    expect(await screen.findByText(/"a": 1/)).toBeTruthy();
  });

  it("renders Markdown", async () => {
    await previewing({ kind: "markdown", text: "# Plan\n\n- first\n- second" });
    expect(await screen.findByRole("heading", { name: "Plan" })).toBeTruthy();
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
  });

  it("draws a CSV as a table with its header row", async () => {
    await previewing({ kind: "table", sheets: [{ name: "f", rows: [["sku", "qty"], ["A-1", "3"]], truncated: false }] });
    expect(await screen.findByRole("columnheader", { name: "sku" })).toBeTruthy();
    expect(screen.getByRole("cell", { name: "A-1" })).toBeTruthy();
  });

  it("draws an xlsx workbook with one tab per sheet and a note when rows were left out", async () => {
    const user = userEvent.setup();
    await previewing({
      kind: "table",
      sheets: [
        { name: "Stock", rows: [["sku"], ["A-1"]], truncated: true },
        { name: "Totals", rows: [["total"], ["8"]], truncated: false },
      ],
    });
    expect(await screen.findByRole("cell", { name: "A-1" })).toBeTruthy();
    expect(screen.getByText(/Showing the first 500 rows/)).toBeTruthy();
    await user.click(screen.getByRole("tab", { name: "Totals" }));
    expect(screen.getByRole("cell", { name: "8" })).toBeTruthy();
  });

  it("offers only the download for a file it cannot show", async () => {
    await previewing({ kind: "download", reason: "unsupported" });
    expect(await screen.findByText(/can't be previewed here/)).toBeTruthy();
    expect(screen.getByRole("button", { name: "Download" })).toBeTruthy();
  });

  it("says when the file could not be opened", async () => {
    const store = createAgentChatStore();
    const controller = new AgentChatController({ store, api: {} as AgentChatApi, events: { subscribe: () => () => {} } });
    vi.spyOn(controller, "preview").mockRejectedValue(new Error("403"));
    render(
      <AgentChatServices store={store} controller={controller}>
        <FilePreviewModal file={{ sessionId: "s1", path: "outputs/f", name: "f" }} onClose={() => {}} />
      </AgentChatServices>,
    );
    expect(await screen.findByText("Couldn't open the file")).toBeTruthy();
    expect(screen.getByText("403")).toBeTruthy();
  });
});

describe("AgentChatPage value-discovery command deck and prefill", () => {
  const CONNECTED_SHOP = {
    __typename: "Shop",
    id: "shop-live-1",
    platform: "TIKTOK_SHOP",
    platformShopId: "p-live-1",
    shopName: "Brightloom",
    authStatus: "AUTHORIZED",
  };

  const emptyChatOverrides = (): Partial<AgentChatApi> => ({
    listSessions: vi.fn(async () => ({ sessions: [], nextCursor: null })),
    history: vi.fn(async () => ({
      messages: [],
      hasMore: false,
      nextBefore: null,
      activeRun: null,
    })),
    createSession: vi.fn(async () => session("s-new", "New chat")),
  });

  beforeEach(async () => {
    resetOnboardingStateForTests();
    window.sessionStorage.removeItem(PENDING_CHAT_PROMPT_STORAGE_KEY);
    applyPatch(entityStore, { op: "replace", path: "/shops", value: [] });
    await i18n.changeLanguage("en");
  });

  afterEach(async () => {
    window.sessionStorage.removeItem(PENDING_CHAT_PROMPT_STORAGE_KEY);
    applyPatch(entityStore, { op: "replace", path: "/shops", value: [] });
    resetOnboardingStateForTests();
    await i18n.changeLanguage("en");
  });

  it("shows unconnected trust state, routes Connect shop CTA, and prefills cards into composer when no shop is bound", async () => {
    const user = userEvent.setup();
    const openRouteEvents: Array<{ path: string }> = [];
    const onOpenRoute = (evt: Event) => {
      openRouteEvents.push((evt as CustomEvent<{ path: string }>).detail);
    };
    window.addEventListener("rivonclaw:open-route", onOpenRoute);

    try {
      const { api } = await mountPage(emptyChatOverrides());
      expect(await screen.findByRole("heading", { name: "AI Operations Copilot" })).toBeTruthy();
      expect(screen.getByText(/No shop connected yet/)).toBeTruthy();
      expect(screen.getByText(/GMV Max ads: read-only analysis/)).toBeTruthy();
      expect(screen.getByText(/High-impact write actions ask for confirmation first/)).toBeTruthy();

      await user.click(screen.getByTestId("copilot-connect-shop-cta"));
      expect(openRouteEvents).toEqual([{ path: "/commerce/tiktok-shops", view: undefined }]);

      // Even a diagnostic query card prefills the composer instead of sending blind when no shop is bound.
      await user.click(screen.getByTestId("copilot-deck-card-returnsAttribution"));
      expect(api.send).not.toHaveBeenCalled();
      const input = screen.getByRole("textbox") as HTMLTextAreaElement;
      expect(input.value).toContain("elevated 14-day return rates");
      expect(document.activeElement).toBe(input);
    } finally {
      window.removeEventListener("rivonclaw:open-route", onOpenRoute);
    }
  });

  it("renders StoreDiagnosticPromptStrip alongside the 5-tab command deck for connected shops, sending diagnostic cards and prefilling parameterized action cards", async () => {
    const user = userEvent.setup();
    entityStore.ingestGraphQLResponse({ shops: [CONNECTED_SHOP] });

    const { api } = await mountPage(emptyChatOverrides());
    expect(await screen.findByText("Live data connected · 1 shop(s)", { exact: false })).toBeTruthy();

    // Production onboarding StoreDiagnosticPromptStrip remains intact above the command deck.
    expect(screen.getByTestId("store-diagnostic-strip")).toBeTruthy();
    expect(screen.getByTestId("copilot-command-deck")).toBeTruthy();

    // Switch across the 5 capability tabs and verify read-only badges + deliverable previews.
    await user.click(screen.getByRole("tab", { name: "GMV Max Diagnostics" }));
    const gmvCard = screen.getByTestId("copilot-deck-card-creativeRetention");
    expect(within(gmvCard).getByText("Read-only analysis")).toBeTruthy();
    expect(within(gmvCard).getByText("2s/6s creative retention scorecard", { exact: false })).toBeTruthy();

    // Parameterized action cards (e.g. adding @creator to protection list, scheduled briefings) prefill draft.
    await user.click(screen.getByRole("tab", { name: "Creator Outreach & Samples" }));
    await user.click(screen.getByTestId("copilot-deck-card-protectCreator"));
    expect(api.send).not.toHaveBeenCalled();
    const input = screen.getByRole("textbox") as HTMLTextAreaElement;
    expect(input.value).toContain("@enter_creator_handle");
    expect(document.activeElement).toBe(input);

    await user.click(screen.getByRole("tab", { name: "Scheduled Briefings" }));
    await user.click(screen.getByTestId("copilot-deck-card-dailyMorningBriefing"));
    expect(api.send).not.toHaveBeenCalled();
    expect(input.value).toContain("09:00");

    // Pure diagnostic query card sends immediately when a shop is connected and records onboarding topic.
    await user.click(screen.getByRole("tab", { name: "GMV Max Diagnostics" }));
    await user.click(screen.getByTestId("copilot-deck-card-returnErodingProfit"));
    await waitFor(() =>
      expect(api.send).toHaveBeenCalledWith(
        expect.objectContaining({
          text: expect.stringContaining("GMV Max spend growth"),
        }),
      ),
    );
    expect(getOnboardingStateSnapshot().chatOnboardingTriedTopics).toContain("gmvMax");
  });

  it("consumes sessionStorage pendingChatPrompt and handles rivonclaw:prefill-agent-chat even from a read-only channel chat", async () => {
    const user = userEvent.setup();
    window.sessionStorage.setItem(
      PENDING_CHAT_PROMPT_STORAGE_KEY,
      "Check SKU-882 return rate spike",
    );

    const channelSessions = async () => ({
      sessions: [
        session("s1", "Quarterly review"),
        session("w1", "Mei Lin", { channel: "WECHAT", lastMessageAt: "2026-11-27T10:00:00.000Z" }),
      ],
      nextCursor: null,
    });

    await mountPage({ listSessions: vi.fn(channelSessions), createSession: vi.fn(async () => session("s-new", "New chat")) });
    await screen.findByText("What sold best?");

    const initialInput = screen.getByRole("textbox") as HTMLTextAreaElement;
    await waitFor(() => expect(initialInput.value).toBe("Check SKU-882 return rate spike"));
    expect(window.sessionStorage.getItem(PENDING_CHAT_PROMPT_STORAGE_KEY)).toBeNull();

    // Switch into a read-only WeChat session (composer hidden), then dispatch cross-page prefill event.
    await user.click(screen.getByRole("button", { name: /Mei Lin.*WeChat/ }));
    expect(await screen.findByText(/shown here read-only/)).toBeTruthy();
    expect(screen.queryByRole("textbox")).toBeNull();

    await act(async () => {
      window.dispatchEvent(
        new CustomEvent(PREFILL_AGENT_CHAT_EVENT, {
          detail: { prompt: "Draft a daily 09:00 Feishu morning briefing" },
        }),
      );
    });

    const reopenedInput = (await screen.findByRole("textbox")) as HTMLTextAreaElement;
    await waitFor(() =>
      expect(reopenedInput.value).toBe("Draft a daily 09:00 Feishu morning briefing"),
    );
    expect(document.activeElement).toBe(reopenedInput);
  });
});
