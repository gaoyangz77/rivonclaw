export const PENDING_CHAT_PROMPT_STORAGE_KEY = "rivonclaw.pendingChatPrompt";
export const PREFILL_AGENT_CHAT_EVENT = "rivonclaw:prefill-agent-chat";

export interface PrefillAgentChatDetail {
  prompt?: string;
}

export function extractPrefillPromptDetail(detail: unknown): string | null {
  if (typeof detail === "string") {
    const trimmed = detail.trim();
    return trimmed.length > 0 ? trimmed : null;
  }
  if (detail && typeof detail === "object" && "prompt" in detail) {
    const raw = (detail as PrefillAgentChatDetail).prompt;
    if (typeof raw === "string") {
      const trimmed = raw.trim();
      return trimmed.length > 0 ? trimmed : null;
    }
  }
  return null;
}

export function consumePendingChatPromptFromStorage(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage?.getItem(PENDING_CHAT_PROMPT_STORAGE_KEY);
    if (raw === null || raw === undefined) return null;
    window.sessionStorage?.removeItem(PENDING_CHAT_PROMPT_STORAGE_KEY);
    const trimmed = raw.trim();
    return trimmed.length > 0 ? trimmed : null;
  } catch {
    return null;
  }
}

export function clearPendingChatPromptStorage(): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage?.removeItem(PENDING_CHAT_PROMPT_STORAGE_KEY);
  } catch {
    // Ignore restricted storage environments.
  }
}
