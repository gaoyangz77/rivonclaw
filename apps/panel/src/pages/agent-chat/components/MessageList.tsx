import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { useTranslation } from "react-i18next";
import { observer } from "mobx-react-lite";
import { Check, Copy } from "lucide-react";
import { GQL } from "@rivonclaw/core";
import {
  TkAgentMark,
  TkButton,
  TkChatLaunchpad,
  TkChatTraceGroup,
  TkChatTraceStep,
  TkChatWorkingIndicator,
  TkLoadingState,
} from "../../../components/design-system/index.js";
import { MarkdownMessage } from "../../../components/markdown/MarkdownMessage.js";
import { MediaGallery } from "../../../components/media/MediaGallery.js";
import {
  StoreDiagnosticPromptStrip,
  useStoreDiagnosticPrompts,
} from "../../../components/onboarding/ModuleNuxBanner.js";
import {
  consumeOnboardingWizard,
  recordChatOnboardingInteraction,
} from "../../../lib/onboarding-state.js";
import { useEntityStore } from "../../../store/EntityStoreProvider.js";
import { useRuntimeStatus } from "../../../store/RuntimeStatusProvider.js";
import { toolRowDisplay, type ToolDisplaySettings } from "../agent-chat-tool-display.js";
import { useAgentChatController, useAgentChatStore } from "../AgentChatProvider.js";
import type { IChatStore } from "../store/agent-chat-store.js";
import { ChannelEmptyState } from "./ChannelBadge.js";
import { CopilotCommandDeck, CopilotTrustStrip } from "./CopilotCommandDeck.js";
import { FileCard } from "./FileCard.js";
import { workspaceFileFromHref } from "../agent-chat-links.js";
import { messageTimeLabel } from "../agent-chat-session-groups.js";

type Message = IChatStore["messages"][number];

const KNOWN_ERROR_CLASSES: readonly string[] = Object.values(GQL.AgentRunErrorClass);
/** How close to the end counts as "following the reply". */
const STICK_THRESHOLD_PX = 80;
/** How far up before revealing the floating jump-to-latest pill. */
const JUMP_THRESHOLD_PX = 140;

const KNOWN_TOOL_LABEL_KEYS: Readonly<Record<string, string>> = {
  query_shop_orders: "queryShopOrders",
  query_shop_diagnostics: "queryShopDiagnostics",
  query_affiliate_pipeline: "queryAffiliatePipeline",
  analyze_bad_reviews: "analyzeBadReviews",
  check_inventory: "checkInventory",
  write_file: "writeFile",
  read_file: "readFile",
};

const IS_TEST_ENV = import.meta.env.MODE === "test";

/**
 * Hides an incomplete trailing ```tk-action JSON fence while streaming so the user never sees raw
 * JSON flashing before the structured Action Proposal Card closes cleanly.
 */
function sanitizeStreamingDisplay(raw: string, streaming: boolean): string {
  if (!streaming) return raw;
  const openIdx = raw.lastIndexOf("```tk-action");
  if (openIdx === -1) return raw;
  const afterOpen = raw.slice(openIdx + "```tk-action".length);
  if (afterOpen.includes("```")) return raw;
  return raw.slice(0, openIdx).trimEnd();
}

/**
 * Adaptive 60fps requestAnimationFrame ink-flow interpolator for live streaming messages.
 * Smooths bursty WebSocket/SSE chunks into continuous liquid reading rhythm while staying
 * instantaneous for historical messages, reduced motion, and unit tests.
 */
function useSmoothStreamText(targetText: string, streaming: boolean): string {
  const prefersReduced =
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const bypass = IS_TEST_ENV || !streaming || prefersReduced;

  const [shownLen, setShownLen] = useState(() => (bypass ? targetText.length : 0));
  const shownLenRef = useRef(shownLen);
  shownLenRef.current = shownLen;

  useEffect(() => {
    if (bypass) {
      setShownLen(targetText.length);
      return;
    }
    if (targetText.length < shownLenRef.current) {
      setShownLen(targetText.length);
      return;
    }
    if (shownLenRef.current >= targetText.length) return;

    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min(48, Math.max(8, now - lastTime));
      lastTime = now;
      const remaining = targetText.length - shownLenRef.current;
      if (remaining <= 0) return;

      // Fluid catch-up velocity: gentle 1–2 chars/frame when caught up, glides smoothly faster on bursts.
      const charsPerMs = Math.max(0.09, Math.min(0.45, remaining / 180));
      const advance = Math.max(1, Math.round(charsPerMs * dt));
      const next = Math.min(targetText.length, shownLenRef.current + advance);
      shownLenRef.current = next;
      setShownLen(next);

      if (next < targetText.length) {
        rafId = window.requestAnimationFrame(step);
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [bypass, targetText]);

  const rawVisible = bypass ? targetText : targetText.slice(0, shownLen);
  return sanitizeStreamingDisplay(rawVisible, streaming);
}

function errorKey(errorClass: string | null): string {
  return errorClass && KNOWN_ERROR_CLASSES.includes(errorClass) ? errorClass : "UNKNOWN";
}

function resolveToolTitle(
  toolName: string | null | undefined,
  stateKey: "running" | "done" | "failed",
  t: (key: string, params?: Record<string, unknown>) => string,
): { title: string; auditLabel: string } {
  const raw = toolName ?? "";
  const auditLabel = t(`agentChat.tool.${stateKey}`, { tool: raw });
  const labelKey = raw ? KNOWN_TOOL_LABEL_KEYS[raw] : undefined;
  if (!labelKey) return { title: auditLabel, auditLabel };
  return {
    title: t(`agentChat.toolLabels.${labelKey}`),
    auditLabel,
  };
}

interface RowProps {
  message: Message;
  intraTurn: boolean;
  /** The person's message, and the first reply of each run, carry the time it was sent. */
  showTime: boolean;
  onPreview: (path: string, name: string) => void;
  onDownload: (path: string, name: string) => void;
}

const MessageRow = observer(function MessageRow({ message, intraTurn, showTime, onPreview, onDownload }: RowProps) {
  const { t, i18n } = useTranslation();
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    },
    [],
  );

  const { role, text, status, errorClass, live } = message;
  const isStreaming = role === "ASSISTANT" && status === "RUNNING";
  const displayText = useSmoothStreamText(text, isStreaming);
  const rowMotionClass = [live && "is-live", intraTurn && "tk-v1-chat-intra-turn"].filter(Boolean).join(" ");
  const files = message.files.map((file) => ({ path: file.path, name: file.name, sizeBytes: file.sizeBytes }));
  const timeLabel = showTime
    ? messageTimeLabel(message.createdAt, new Date(), i18n.language, t("agentChat.sessions.groups.yesterday"))
    : "";
  const time = timeLabel && (
    <time className="tk-v1-chat-turn-time" dateTime={message.createdAt}>
      {timeLabel}
    </time>
  );
  const fileCards = files.length > 0 && (
    <div className="agent-chat-files">
      {files.map((file) => (
        <FileCard key={file.path} {...file} onPreview={onPreview} onDownload={onDownload} />
      ))}
    </div>
  );

  if (role === "USER") {
    return (
      <div className={`tk-v1-chat-turn tk-v1-chat-turn-user${rowMotionClass ? ` ${rowMotionClass}` : ""}`}>
        {time}
        <div className="tk-v1-chat-user-chip">
          {text && <div className="tk-v1-chat-user-text">{text}</div>}
          {fileCards}
        </div>
      </div>
    );
  }

  const problem = status === "FAILED" || status === "ABORTED";
  const canCopy = status === "COMPLETED" && text.trim().length > 0;

  async function handleCopy() {
    if (!text) return;
    try {
      await navigator.clipboard?.writeText(text);
      setCopied(true);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable in restricted browser context.
    }
  }

  return (
    <article className={`tk-v1-chat-turn tk-v1-chat-turn-assistant${rowMotionClass ? ` ${rowMotionClass}` : ""}`}>
      <span
        className={`tk-v1-chat-ai-avatar${status === "RUNNING" ? " is-streaming" : ""}`}
        aria-hidden="true"
      >
        <TkAgentMark size={20} state={status === "RUNNING" ? "streaming" : "idle"} />
      </span>
      <div className={`tk-v1-chat-assistant-body${status === "RUNNING" ? " tk-v1-chat-streaming" : ""}`}>
        {time}
        {displayText && (
          <div className="tk-v1-chat-prose">
            <MarkdownMessage
              text={displayText}
              enableActionableBlocks
              onLinkClick={(href, event) => {
                const file = workspaceFileFromHref(href);
                if (!file) return;
                event.preventDefault();
                onDownload(file.path, file.name);
              }}
            />
          </div>
        )}
        {fileCards}
        {problem && (
          <p className={`tk-v1-chat-run-note${status === "FAILED" ? " is-failed" : ""}`}>
            {status === "ABORTED" ? t("agentChat.runStopped") : t(`agentChat.runError.${errorKey(errorClass)}`)}
          </p>
        )}
        {canCopy ? (
          <div className={`tk-v1-chat-turn-actions${copied ? " is-copied" : ""}`}>
            <TkButton
              size="sm"
              variant="ghost"
              leadingIcon={
                copied ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />
              }
              onClick={() => void handleCopy()}
            >
              {copied ? t("agentChat.copied") : t("agentChat.copy")}
            </TkButton>
          </div>
        ) : null}
      </div>
    </article>
  );
});

type RenderBlock =
  | { kind: "message"; message: Message; intraTurn: boolean; showTime: boolean }
  | { kind: "tool-files"; message: Message; intraTurn: boolean }
  | { kind: "tool-trace"; key: string; runId: string; messages: Message[]; intraTurn: boolean };

function buildRenderBlocks(messages: readonly Message[], toolDisplay: ToolDisplaySettings): RenderBlock[] {
  const blocks: RenderBlock[] = [];
  let prevVisibleRole: Message["role"] | null = null;
  let prevVisibleRunId: string | null = null;
  const timedRuns = new Set<string>();

  for (const message of messages) {
    if (message.role === "TOOL") {
      const display = toolRowDisplay(message.status, message.files.length, toolDisplay);
      if (display === "hidden") continue;
      const intraTurn = prevVisibleRole !== null && prevVisibleRole !== "USER" && prevVisibleRunId === message.runId;
      if (display === "files") {
        blocks.push({ kind: "tool-files", message, intraTurn });
        prevVisibleRole = "TOOL";
        prevVisibleRunId = message.runId;
        continue;
      }
      const tail = blocks[blocks.length - 1];
      if (tail && tail.kind === "tool-trace" && tail.runId === message.runId) {
        tail.messages.push(message);
      } else {
        blocks.push({
          kind: "tool-trace",
          key: `trace:${message.id}`,
          runId: message.runId,
          messages: [message],
          intraTurn,
        });
      }
      prevVisibleRole = "TOOL";
      prevVisibleRunId = message.runId;
      continue;
    }

    const intraTurn =
      prevVisibleRole !== null &&
      message.role !== "USER" &&
      prevVisibleRole !== "USER" &&
      prevVisibleRunId === message.runId;
    // One time per reply: the first assistant message of a run, however many tool steps precede it.
    const showTime = message.role === "USER" || !timedRuns.has(message.runId);
    if (message.role === "ASSISTANT") timedRuns.add(message.runId);
    blocks.push({ kind: "message", message, intraTurn, showTime });
    prevVisibleRole = message.role;
    prevVisibleRunId = message.runId;
  }

  return blocks;
}

export const MessageList = observer(function MessageList({
  scrollContainerRef,
  onScrollStateChange,
  onPreview,
  onSelectStorePrompt,
  onPrefillDraft,
  highlightDiagnosticPrompts = false,
}: {
  scrollContainerRef?: RefObject<HTMLDivElement | null>;
  onScrollStateChange?: (scrolledUp: boolean) => void;
  /** Opens a file of the shown chat; the chat is named because files belong to its subject. */
  onPreview: (sessionId: string, path: string, name: string) => void;
  onSelectStorePrompt?: (prompt: string, topicId?: string) => void;
  onPrefillDraft?: (prompt: string) => void;
  highlightDiagnosticPrompts?: boolean;
}) {
  const { t } = useTranslation();
  const store = useAgentChatStore();
  const controller = useAgentChatController();
  const entityStore = useEntityStore();
  const storeDiagnosis = useStoreDiagnosticPrompts();
  const shopCount = entityStore.shops.length;
  // The same two preferences the Desktop chat reads; each host persists them its own way.
  const { chatShowAgentEvents, chatPreserveToolEvents } = useRuntimeStatus().appSettings;
  const toolDisplay: ToolDisplaySettings = {
    showAgentEvents: chatShowAgentEvents,
    preserveToolEvents: chatPreserveToolEvents,
  };
  const endRef = useRef<HTMLDivElement>(null);
  const followRef = useRef(true);
  const hasMessagesRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const lastLiveUserIdRef = useRef<string | null>(null);

  const messages = store.messages;
  hasMessagesRef.current = messages.length > 0;
  const run = store.activeRun;
  // Re-engage auto-follow immediately whenever the person sends a fresh message.
  const newestUserMsg = [...messages].reverse().find((m) => m.role === "USER" && m.live);
  if (newestUserMsg && newestUserMsg.id !== lastLiveUserIdRef.current) {
    lastLiveUserIdRef.current = newestUserMsg.id;
    followRef.current = true;
  }
  // The signature changes whenever the end of the chat grows: a new row, or streamed text.
  const last = messages[messages.length - 1];
  const growth = `${messages.length}:${last?.text.length ?? 0}:${last?.status ?? ""}:${run?.state ?? ""}:${store.historyLoaded ? "1" : "0"}`;

  useEffect(() => {
    const end = endRef.current;
    const scroller =
      scrollContainerRef?.current ?? end?.closest<HTMLElement>(".tk-v1-chat-scroll, .tk-v1-panel-body-scroll");
    if (!scroller) return;

    const syncScrollState = () => {
      const distanceFromBottom = scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight;
      followRef.current = distanceFromBottom < STICK_THRESHOLD_PX;
      onScrollStateChange?.(hasMessagesRef.current && distanceFromBottom > JUMP_THRESHOLD_PX);
    };

    // Distinguish deliberate human upward wheel/touch intent from programmatic DOM growth.
    const onWheel = (event: WheelEvent) => {
      if (event.deltaY < 0) {
        followRef.current = false;
      }
    };
    const onTouchMove = () => {
      const distanceFromBottom = scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight;
      if (distanceFromBottom > STICK_THRESHOLD_PX) followRef.current = false;
    };
    // Keyboard reading (PageUp, arrows, Home) and a grab of the scrollbar are deliberate too.
    const onKeyDown = (event: KeyboardEvent) => {
      if (["PageUp", "ArrowUp", "Home"].includes(event.key)) followRef.current = false;
    };
    const onPointerDown = (event: PointerEvent) => {
      if (event.target === scroller) followRef.current = false;
    };

    scroller.addEventListener("scroll", syncScrollState, { passive: true });
    scroller.addEventListener("wheel", onWheel, { passive: true });
    scroller.addEventListener("touchmove", onTouchMove, { passive: true });
    scroller.addEventListener("keydown", onKeyDown);
    scroller.addEventListener("pointerdown", onPointerDown);

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(() => {
        if (followRef.current && hasMessagesRef.current) {
          endRef.current?.scrollIntoView?.({ block: "end" });
        }
      });
      resizeObserver.observe(scroller);
    }
    return () => {
      scroller.removeEventListener("scroll", syncScrollState);
      scroller.removeEventListener("wheel", onWheel);
      scroller.removeEventListener("touchmove", onTouchMove);
      scroller.removeEventListener("keydown", onKeyDown);
      scroller.removeEventListener("pointerdown", onPointerDown);
      resizeObserver?.disconnect();
    };
  }, [onScrollStateChange, scrollContainerRef]);

  // A different chat starts at its end (or at top for empty Launchpad).
  const sessionId = store.activeSessionId;
  useEffect(() => {
    followRef.current = true;
    onScrollStateChange?.(false);
  }, [onScrollStateChange, sessionId]);

  useEffect(() => {
    if (messages.length === 0) {
      const scroller =
        scrollContainerRef?.current ??
        endRef.current?.closest<HTMLElement>(".tk-v1-chat-scroll, .tk-v1-panel-body-scroll");
      if (scroller) scroller.scrollTop = 0;
      onScrollStateChange?.(false);
      return;
    }
    if (!followRef.current) return;
    // Batch streaming scroll updates to animation frames so rapid tokens never jitter.
    if (typeof window.requestAnimationFrame === "function") {
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
      rafRef.current = window.requestAnimationFrame(() => {
        rafRef.current = null;
        if (followRef.current) endRef.current?.scrollIntoView?.({ block: "end" });
      });
    } else {
      endRef.current?.scrollIntoView?.({ block: "end" });
    }
    return () => {
      if (rafRef.current !== null && typeof window.cancelAnimationFrame === "function") {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [growth, messages.length, onScrollStateChange, scrollContainerRef, sessionId]);

  const channel = store.activeChannel;
  const toolShown = (message: Message) => toolRowDisplay(message.status, message.files.length, toolDisplay) !== "hidden";
  const replyRows = run ? messages.filter((message) => message.runId === run.runId && message.role !== "USER") : [];
  // A tool call that is running but not shown would leave a working run looking idle.
  const hiddenToolRunning = replyRows.some((message) => message.role === "TOOL" && message.status === "RUNNING" && !toolShown(message));
  const replyVisible = replyRows.some((message) => message.role !== "TOOL" || toolShown(message));
  const waiting = run !== null && (run.state === "QUEUED" || !replyVisible || hiddenToolRunning);

  const handleStorePrompt = (prompt: string, topicId?: string) => {
    if (onSelectStorePrompt) {
      onSelectStorePrompt(prompt, topicId);
      return;
    }
    consumeOnboardingWizard("chat-diagnosis");
    // Only a prompt that was sent to the assistant counts.
    void controller.send(prompt).then((sent) => {
      if (sent) recordChatOnboardingInteraction(topicId, { deferComplete: true });
    });
  };

  const handlePrefill = (prompt: string) => {
    if (onPrefillDraft) {
      onPrefillDraft(prompt);
      return;
    }
    store.requestPrefill(prompt);
  };

  if (!sessionId || (store.historyLoaded && messages.length === 0 && !run)) {
    return (
      <>
        {channel ? (
          <ChannelEmptyState channel={channel} />
        ) : (
          <TkChatLaunchpad
            title={t("agentChat.empty.title")}
            description={t("agentChat.empty.description")}
            meta={<CopilotTrustStrip shopCount={shopCount} />}
          >
            <div className="agent-chat-launchpad-stack">
              {storeDiagnosis.shopName && storeDiagnosis.prompts.length > 0 ? (
                <StoreDiagnosticPromptStrip
                  shopName={storeDiagnosis.shopName}
                  prompts={storeDiagnosis.prompts}
                  highlighted={highlightDiagnosticPrompts}
                  onSelectPrompt={handleStorePrompt}
                />
              ) : null}
              <CopilotCommandDeck
                hasConnectedShops={shopCount > 0}
                onSendPrompt={handleStorePrompt}
                onPrefillDraft={handlePrefill}
              />
            </div>
          </TkChatLaunchpad>
        )}
        <div ref={endRef} />
      </>
    );
  }

  const onDownload = (path: string, name: string) => void controller.download(sessionId, path, name);
  const onPreviewFile = (path: string, name: string) => onPreview(sessionId, path, name);
  const blocks = buildRenderBlocks(messages, toolDisplay);

  const renderFileCards = (message: Message): ReactNode => {
    const files = message.files.map((file) => ({ path: file.path, name: file.name, sizeBytes: file.sizeBytes }));
    if (files.length === 0) return null;
    return (
      <div className="agent-chat-files">
        {files.map((file) => (
          <FileCard key={file.path} {...file} onPreview={onPreviewFile} onDownload={onDownload} />
        ))}
      </div>
    );
  };

  return (
    <MediaGallery>
      <div className="tk-v1-chat-canvas-thread">
        {store.hasMore && (
          <div className="tk-v1-chat-older">
            <TkButton size="sm" variant="ghost" loading={store.historyLoading} onClick={() => void controller.loadOlder()}>
              {t("agentChat.loadOlder")}
            </TkButton>
          </div>
        )}
        {!store.historyLoaded && store.historyLoading && <TkLoadingState size="inline" label={t("agentChat.loading")} />}
        {blocks.map((block) => {
          if (block.kind === "tool-files") {
            const motion = [block.message.live && "is-live", block.intraTurn && "tk-v1-chat-intra-turn"]
              .filter(Boolean)
              .join(" ");
            return (
              <div
                key={block.message.id}
                className={`tk-v1-chat-tool-wrap${motion ? ` ${motion}` : ""}`}
                data-testid="agent-chat-tool-files"
              >
                {renderFileCards(block.message)}
              </div>
            );
          }

          if (block.kind === "tool-trace") {
            const runningStep = [...block.messages].reverse().find((m) => m.status === "RUNNING");
            const hasFailed = block.messages.some((m) => m.status === "FAILED");
            const hasFiles = block.messages.some((m) => m.files.length > 0);
            const hasLive = block.messages.some((m) => m.live);
            const groupState: "running" | "done" | "failed" = runningStep
              ? "running"
              : hasFailed
                ? "failed"
                : "done";

            const summary = runningStep
              ? resolveToolTitle(runningStep.toolName, "running", t).title
              : hasFailed
                ? t("agentChat.trace.failed", { count: block.messages.length })
                : t("agentChat.trace.done", { count: block.messages.length });

            const motion = [hasLive && "is-live", block.intraTurn && "tk-v1-chat-intra-turn"].filter(Boolean).join(" ");

            return (
              <TkChatTraceGroup
                key={block.key}
                state={groupState}
                summary={summary}
                count={runningStep ? block.messages.length : undefined}
                keepOpen={Boolean(runningStep) || hasFiles}
                className={motion || undefined}
              >
                {block.messages.map((toolMessage) => {
                  const stateKey =
                    toolMessage.status === "RUNNING"
                      ? "running"
                      : toolMessage.status === "FAILED"
                        ? "failed"
                        : "done";
                  const { title, auditLabel } = resolveToolTitle(toolMessage.toolName, stateKey, t);
                  return (
                    <TkChatTraceStep
                      key={toolMessage.id}
                      state={stateKey}
                      title={title}
                      auditLabel={auditLabel}
                      files={renderFileCards(toolMessage)}
                      data-testid="agent-chat-tool"
                    />
                  );
                })}
              </TkChatTraceGroup>
            );
          }

          return (
            <MessageRow
              key={block.message.id}
              message={block.message}
              intraTurn={block.intraTurn}
              showTime={block.showTime}
              onPreview={onPreviewFile}
              onDownload={onDownload}
            />
          );
        })}
        {waiting && (
          <TkChatWorkingIndicator
            className="agent-chat-working"
            label={run.state === "QUEUED" ? t("agentChat.queued") : t("agentChat.working")}
          />
        )}
        <div ref={endRef} />
      </div>
    </MediaGallery>
  );
});
