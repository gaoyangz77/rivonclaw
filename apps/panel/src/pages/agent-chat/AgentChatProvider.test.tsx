import { act, cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import "../../i18n/index.js";
import { requestChatSession, takeRequestedChatSession } from "../../lib/open-chat-session.js";
import { AgentChatProvider } from "./AgentChatProvider.js";
import { TestWorkspaceTab } from "../../../test/workspace-tab.js";

const NOW = "2026-11-28T10:00:00.000Z";
const session = (id: string) => ({ id, title: id, pinned: false, archivedAt: null, lastMessageAt: NOW, createdAt: NOW, updatedAt: NOW });
const api = vi.hoisted(() => ({
  listSessions: vi.fn(),
  history: vi.fn(),
}));

vi.mock("../../api/agent-chat.js", () => ({ agentChatApi: api }));

function resetApi() {
  api.listSessions.mockReset().mockResolvedValue({ sessions: [session("s1"), session("task-chat")], nextCursor: null });
  api.history.mockReset().mockResolvedValue({ messages: [], hasMore: false, nextBefore: null, activeRun: null });
}

async function settle() {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 10));
  });
}

afterEach(() => {
  cleanup();
  takeRequestedChatSession();
});

describe("AgentChatProvider and a chat another page asked for", () => {
  it("opens it when the page is mounted by that very request (first visit)", async () => {
    resetApi();
    requestChatSession("task-chat");
    render(<TestWorkspaceTab><AgentChatProvider>{null}</AgentChatProvider></TestWorkspaceTab>);
    await settle();
    expect(api.history).toHaveBeenLastCalledWith({ sessionId: "task-chat", limit: 20 });
    expect(takeRequestedChatSession()).toBeNull();
  });

  it("opens it while the page is already running", async () => {
    resetApi();
    render(<TestWorkspaceTab><AgentChatProvider>{null}</AgentChatProvider></TestWorkspaceTab>);
    await settle();
    expect(api.history).toHaveBeenLastCalledWith({ sessionId: "s1", limit: 20 });

    requestChatSession("task-chat");
    await settle();
    expect(api.history).toHaveBeenLastCalledWith({ sessionId: "task-chat", limit: 20 });
  });

  it("stops listening when the page goes away", async () => {
    resetApi();
    const { unmount } = render(<TestWorkspaceTab><AgentChatProvider>{null}</AgentChatProvider></TestWorkspaceTab>);
    await settle();
    unmount();
    api.history.mockClear();
    requestChatSession("task-chat");
    await settle();
    expect(api.history).not.toHaveBeenCalled();
    // The request stays for the next time the page is mounted.
    expect(takeRequestedChatSession()).toBe("task-chat");
  });
});
