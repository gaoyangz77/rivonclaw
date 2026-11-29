import { openPanelRoute } from "./open-route.js";

/**
 * Opens a chat in the backend chat page from another page (a scheduled task's result chat).
 *
 * The chat page is keep-mounted and chooses its own open chat, so a route or a query string cannot
 * say which one to show. The request waits here until the page takes it: the page may not be mounted
 * yet (its first visit), or already running (the `onChatSessionRequested` listener).
 */

const EVENT = "rivonclaw:open-chat-session";

let pending: string | null = null;

/** Ask for a chat to be opened, and go to the chat page. */
export function requestChatSession(sessionId: string): void {
  pending = sessionId;
  window.dispatchEvent(new CustomEvent(EVENT));
  openPanelRoute("/");
}

/** The chat that was asked for, once; null when none waits. */
export function takeRequestedChatSession(): string | null {
  const sessionId = pending;
  pending = null;
  return sessionId;
}

/** Called each time a chat is requested while the listener is attached. Returns the unsubscribe. */
export function onChatSessionRequested(handler: () => void): () => void {
  window.addEventListener(EVENT, handler);
  return () => window.removeEventListener(EVENT, handler);
}
