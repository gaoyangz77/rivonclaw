import type { ToastOptions, ToastType } from "../../components/Toast.js";
import { openPanelRoute } from "../../lib/open-route.js";

export const PENDING_AGENT_CHAT_PROMPT_KEY = "rivonclaw.pendingChatPrompt";
export const PREFILL_AGENT_CHAT_EVENT = "rivonclaw:prefill-agent-chat";

export type ShowToastFn = (message: string, typeOrOptions?: ToastType | ToastOptions) => void;

export function formatShopScopeForPrompt(
  shopNames: readonly string[],
  fallbackLabel: string,
): string {
  const cleaned = [...new Set(shopNames.map((name) => name.trim()).filter(Boolean))];
  if (cleaned.length === 0) return fallbackLabel;
  if (cleaned.length <= 3) return cleaned.map((name) => `「${name}」`).join("、");
  const head = cleaned.slice(0, 3).map((name) => `「${name}」`).join("、");
  return `${head} (+${cleaned.length - 3})`;
}

/**
 * Zero-coupling cross-page prompt handoff to `/` (AgentChatPage):
 * 1. Persists `rivonclaw.pendingChatPrompt` in sessionStorage for freshly mounted chat views.
 * 2. Dispatches `rivonclaw:prefill-agent-chat` for already mounted chat views.
 * 3. Copies the prompt to clipboard and shows a toast so standalone builds also work seamlessly.
 * 4. Navigates to `/`.
 */
export function handoffPromptToAgentChat({
  prompt,
  toastMessage,
  showToast,
}: {
  prompt: string;
  toastMessage: string;
  showToast: ShowToastFn;
}): void {
  try {
    window.sessionStorage.setItem(PENDING_AGENT_CHAT_PROMPT_KEY, prompt);
  } catch {
    // Ignore storage quota or private-mode errors.
  }

  try {
    void navigator.clipboard?.writeText?.(prompt)?.catch?.(() => undefined);
  } catch {
    // Clipboard access may be unavailable in restricted contexts.
  }

  window.dispatchEvent(
    new CustomEvent(PREFILL_AGENT_CHAT_EVENT, {
      detail: { prompt },
    }),
  );

  showToast(toastMessage, "success");
  openPanelRoute("/");
}
