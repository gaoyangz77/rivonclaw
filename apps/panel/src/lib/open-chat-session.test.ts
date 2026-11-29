import { afterEach, describe, expect, it, vi } from "vitest";
import { onChatSessionRequested, requestChatSession, takeRequestedChatSession } from "./open-chat-session.js";

afterEach(() => {
  takeRequestedChatSession();
});

describe("open-chat-session", () => {
  it("holds the request until the chat page takes it, once, and goes to the chat page", () => {
    const opened = vi.fn();
    window.addEventListener("rivonclaw:open-route", opened);
    requestChatSession("s1");
    window.removeEventListener("rivonclaw:open-route", opened);

    expect((opened.mock.calls[0][0] as CustomEvent).detail).toEqual({ path: "/" });
    expect(takeRequestedChatSession()).toBe("s1");
    expect(takeRequestedChatSession()).toBeNull();
  });

  it("wakes a chat page that is already running", () => {
    const handler = vi.fn();
    const stop = onChatSessionRequested(handler);
    requestChatSession("s2");
    expect(handler).toHaveBeenCalledTimes(1);
    stop();
    requestChatSession("s3");
    expect(handler).toHaveBeenCalledTimes(1);
  });
});
