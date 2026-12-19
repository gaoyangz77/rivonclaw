import { useCallback, useEffect, useRef, useState, type DragEvent } from "react";
import { useTranslation } from "react-i18next";
import { observer } from "mobx-react-lite";
import {
  ArrowDown,
  ArrowUpRight,
  History,
  PanelLeftClose,
  PanelLeftOpen,
  SquarePen,
} from "lucide-react";
import {
  TkAlert,
  TkButton,
  TkChatCanvas,
  TkIconButton,
  TkPageFrame,
  TkHoverTip,
  TkTooltip,
} from "../../components/design-system/index.js";
import { WorkspaceTabActivity } from "../../components/WorkspaceTabActivity.js";
import { useStoreDiagnosticPrompts } from "../../components/onboarding/ModuleNuxBanner.js";
import {
  CHAT_ONBOARDING_REQUIRED_COUNT,
  completeOnboardingMilestone,
  consumeOnboardingWizard,
  recordChatOnboardingInteraction,
  useOnboardingState,
} from "../../lib/onboarding-state.js";
import { useIsWorkspaceTabActive } from "../../lib/workspace-tab-context.js";
import { useEntityStore } from "../../store/EntityStoreProvider.js";
import {
  clearPendingChatPromptStorage,
  consumePendingChatPromptFromStorage,
  extractPrefillPromptDetail,
  PREFILL_AGENT_CHAT_EVENT,
} from "./agent-chat-prefill.js";
import {
  AgentChatProvider,
  useAgentChatController,
  useAgentChatStore,
} from "./AgentChatProvider.js";
import { ChannelBadge, ChannelReadOnlyNotice } from "./components/ChannelBadge.js";
import { ChatComposer } from "./components/ChatComposer.js";
import { FilePreviewModal } from "./components/FilePreviewModal.js";
import { MessageList } from "./components/MessageList.js";
import { SessionList } from "./components/SessionList.js";
import type { IChatStore } from "./store/agent-chat-store.js";
import "./AgentChatPage.css";

interface FrozenAgentChatViewSnapshot {
  title: string;
  channel: IChatStore["activeChannel"];
  error: IChatStore["error"];
  errorDetail: IChatStore["errorDetail"];
  hasMessages: boolean;
  hasActiveRun: boolean;
  activeRunState: string | null;
}

/** The page without its services: a test supplies the store and controller through `AgentChatServices`. */
export const AgentChatPageView = observer(function AgentChatPageView() {
  const { t } = useTranslation();
  const active = useIsWorkspaceTabActive();
  const hasActivatedRef = useRef(active);
  if (active) hasActivatedRef.current = true;
  const hasActivated = hasActivatedRef.current;

  const store = useAgentChatStore();
  const entityStore = useEntityStore();
  const controller = useAgentChatController();
  const onboarding = useOnboardingState();
  const storeDiagnosis = useStoreDiagnosticPrompts();
  // UI-only state: file preview modal, desktop rail collapse, mobile list toggle, scroll jump, drag overlay.
  const [previewing, setPreviewing] = useState<{ sessionId: string; path: string; name: string } | null>(null);
  const [listOpen, setListOpen] = useState(false);
  const [guidedChatHighlight, setGuidedChatHighlight] = useState(false);
  const [railCollapsed, setRailCollapsed] = useState(false);
  const [scrolledUp, setScrolledUp] = useState(false);
  const [draggingFiles, setDraggingFiles] = useState(false);
  const dragDepthRef = useRef(0);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  // The open chat keeps its name and messaging app while the list shows the other view (Archived).
  const knownSessionRef = useRef<{ id: string; title: string; channel: IChatStore["activeChannel"] } | null>(null);

  const frozenViewRef = useRef<FrozenAgentChatViewSnapshot>({
    title: t("agentChat.untitled"),
    channel: null,
    error: null,
    errorDetail: null,
    hasMessages: false,
    hasActiveRun: false,
    activeRunState: null,
  });

  if (store.activeSession) {
    knownSessionRef.current = {
      id: store.activeSession.id,
      title: store.activeSession.title,
      channel: store.activeSession.channel,
    };
  }
  const known = knownSessionRef.current?.id === store.activeSessionId ? knownSessionRef.current : null;

  if (active) {
    frozenViewRef.current = {
      title: known?.title || t("agentChat.untitled"),
      channel: store.activeChannel ?? known?.channel ?? null,
      error: store.error,
      errorDetail: store.errorDetail,
      hasMessages: store.messages.length > 0,
      hasActiveRun: Boolean(store.activeRun),
      activeRunState: store.activeRun?.state ?? null,
    };
  }
  const { title, channel, error, errorDetail, hasMessages, hasActiveRun, activeRunState } =
    frozenViewRef.current;

  const handleStorePrompt = useCallback(
    async (prompt: string, topicId?: string) => {
      consumeOnboardingWizard("chat-diagnosis");
      if (store.activeChannel) {
        const createdId = await controller.newChat();
        if (!createdId) return;
      }
      if (!store.activeRun && !store.hasUploadsInFlight) {
        // Only a prompt that was sent to the assistant counts.
        if (await controller.send(prompt)) {
          recordChatOnboardingInteraction(topicId, { deferComplete: true });
        }
      }
    },
    [controller, store],
  );

  const handlePreview = useCallback((sessionId: string, path: string, name: string) => {
    setPreviewing({ sessionId, path, name });
  }, []);

  const handleSelectStorePrompt = useCallback(
    (prompt: string, topicId?: string) => {
      void handleStorePrompt(prompt, topicId);
    },
    [handleStorePrompt],
  );

  const handlePrefillPrompt = useCallback(
    async (prompt: string) => {
      const trimmed = prompt.trim();
      if (!trimmed) return;
      if (store.activeChannel) {
        await controller.newChat();
      }
      store.requestPrefill(trimmed);
    },
    [controller, store],
  );

  const handleSelectPrefillPrompt = useCallback(
    (prompt: string) => {
      void handlePrefillPrompt(prompt);
    },
    [handlePrefillPrompt],
  );

  const handleJumpToLatest = useCallback(() => {
    const scroller = scrollContainerRef.current;
    if (!scroller) return;
    scroller.scrollTo?.({ top: scroller.scrollHeight, behavior: "smooth" });
    setScrolledUp(false);
  }, []);

  const hasDragFiles = (event: DragEvent) =>
    Array.from(event.dataTransfer?.types ?? []).includes("Files");

  const handleDragEnter = useCallback(
    (event: DragEvent<HTMLDivElement>) => {
      if (channel || !hasDragFiles(event)) return;
      event.preventDefault();
      dragDepthRef.current += 1;
      setDraggingFiles(true);
    },
    [channel],
  );

  const handleDragOver = useCallback(
    (event: DragEvent<HTMLDivElement>) => {
      if (channel || !hasDragFiles(event)) return;
      event.preventDefault();
    },
    [channel],
  );

  const handleDragLeave = useCallback(
    (event: DragEvent<HTMLDivElement>) => {
      if (channel) return;
      event.preventDefault();
      dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
      if (dragDepthRef.current === 0) setDraggingFiles(false);
    },
    [channel],
  );

  const handleDrop = useCallback(
    (event: DragEvent<HTMLDivElement>) => {
      dragDepthRef.current = 0;
      setDraggingFiles(false);
      if (channel) return;
      const files = Array.from(event.dataTransfer?.files ?? []);
      if (files.length === 0) return;
      event.preventDefault();
      void controller.attachFiles(files);
    },
    [channel, controller],
  );

  // The narrow layout's list drawer closes on Escape like any other sheet.
  useEffect(() => {
    if (!listOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setListOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [listOpen]);

  useEffect(() => {
    if (!active || !entityStore.currentUser || entityStore.shopListLoadedAt !== null) return;
    void entityStore.ensureShopsLoaded?.().catch(() => {});
  }, [active, entityStore, entityStore.currentUser, entityStore.shopListLoadedAt]);

  useEffect(() => {
    if (!active) return;
    const storedPrompt = consumePendingChatPromptFromStorage();
    if (storedPrompt) {
      void handlePrefillPrompt(storedPrompt);
    }
    const onPrefill = (event: Event) => {
      const prompt = extractPrefillPromptDetail((event as CustomEvent<unknown>).detail);
      if (!prompt) return;
      clearPendingChatPromptStorage();
      void handlePrefillPrompt(prompt);
    };
    window.addEventListener(PREFILL_AGENT_CHAT_EVENT, onPrefill);
    return () => window.removeEventListener(PREFILL_AGENT_CHAT_EVENT, onPrefill);
  }, [active, handlePrefillPrompt]);

  useEffect(() => {
    if (!active || onboarding.pendingWizard !== "chat-diagnosis") return;
    consumeOnboardingWizard("chat-diagnosis");
    setGuidedChatHighlight(true);
  }, [active, onboarding.pendingWizard]);

  // Complete the chat onboarding milestone once all 3 distinct categories have been tried
  // AND the 3rd assistant reply has finished streaming so the congrats modal never interrupts mid-reply.
  useEffect(() => {
    if (
      !hasActiveRun &&
      !onboarding.milestones.chatDiagnosisDone &&
      onboarding.chatOnboardingTriedTopics.length >= CHAT_ONBOARDING_REQUIRED_COUNT
    ) {
      setGuidedChatHighlight(false);
      completeOnboardingMilestone("chatDiagnosisDone");
    }
  }, [
    hasActiveRun,
    onboarding.chatOnboardingTriedTopics.length,
    onboarding.milestones.chatDiagnosisDone,
  ]);

  const highlightDiagnosticStrip =
    (guidedChatHighlight || onboarding.chatOnboardingTriedTopics.length > 0) &&
    onboarding.chatOnboardingTriedTopics.length < CHAT_ONBOARDING_REQUIRED_COUNT &&
    !onboarding.milestones.chatDiagnosisDone;

  return (
    <TkPageFrame layout="workspace" className="agent-chat agent-chat-page">
      <TkChatCanvas
        railCollapsed={railCollapsed}
        mobileListOpen={listOpen}
        onMobileListClose={listOpen ? () => setListOpen(false) : undefined}
        mobileListCloseLabel={t("agentChat.sessions.closeList")}
        draggingFiles={draggingFiles}
        dropLabel={t("agentChat.dropFiles")}
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <SessionList onOpened={() => setListOpen(false)} onClose={() => setListOpen(false)} />

        <section className="tk-v1-chat-stage">
          <header className={`tk-v1-chat-stage-header${scrolledUp ? " is-scrolled" : ""}`}>
            <div className="tk-v1-chat-stage-head-left">
              <TkIconButton
                size="sm"
                variant="ghost"
                className="tk-v1-chat-rail-toggle-mobile"
                label={t("agentChat.sessions.listButton")}
                aria-expanded={listOpen}
                onClick={() => setListOpen((open) => !open)}
              >
                <History size={16} aria-hidden="true" />
              </TkIconButton>
              <TkIconButton
                size="sm"
                variant="ghost"
                className="tk-v1-chat-rail-toggle-desktop"
                label={t("agentChat.toggleRail")}
                aria-expanded={!railCollapsed}
                onClick={() => setRailCollapsed((collapsed) => !collapsed)}
              >
                {railCollapsed ? (
                  <PanelLeftOpen size={16} aria-hidden="true" />
                ) : (
                  <PanelLeftClose size={16} aria-hidden="true" />
                )}
              </TkIconButton>
              <TkHoverTip as="h2" onlyWhenClipped className="tk-v1-chat-stage-title" label={title}>
                {title}
              </TkHoverTip>
              {channel && <ChannelBadge channel={channel} />}
              {hasActiveRun && scrolledUp ? (
                <span className="tk-v1-chat-live-pill" role="status" aria-live="polite">
                  <span className="tk-v1-chat-live-dot" aria-hidden="true" />
                  <span>
                    {activeRunState === "QUEUED"
                      ? t("agentChat.queued")
                      : t("agentChat.working")}
                  </span>
                </span>
              ) : null}
            </div>
            <div className="tk-v1-chat-stage-head-right">
              {railCollapsed ? (
                <TkIconButton
                  size="sm"
                  variant="ghost"
                  className="tk-v1-chat-rail-toggle-desktop"
                  label={t("agentChat.newChat")}
                  onClick={() => void controller.newChat()}
                >
                  <SquarePen size={16} aria-hidden="true" />
                </TkIconButton>
              ) : null}
              <TkIconButton
                size="sm"
                variant="ghost"
                className="tk-v1-chat-rail-toggle-mobile"
                label={t("agentChat.newChat")}
                onClick={() => void controller.newChat()}
              >
                <SquarePen size={16} aria-hidden="true" />
              </TkIconButton>
            </div>
          </header>

          <div ref={scrollContainerRef} className="tk-v1-chat-scroll">
            {hasActivated ? (
              <WorkspaceTabActivity active={active}>
                <MessageList
                  scrollContainerRef={scrollContainerRef}
                  onScrollStateChange={setScrolledUp}
                  onPreview={handlePreview}
                  onSelectStorePrompt={handleSelectStorePrompt}
                  onPrefillDraft={handleSelectPrefillPrompt}
                  highlightDiagnosticPrompts={highlightDiagnosticStrip}
                />
              </WorkspaceTabActivity>
            ) : null}
          </div>

          <div className="tk-v1-chat-dock">
            <div className="tk-v1-chat-dock-inner">
              <button
                type="button"
                className={`tk-v1-chat-jump-btn${scrolledUp && hasMessages ? " is-visible" : ""}`}
                aria-hidden={!(scrolledUp && hasMessages)}
                tabIndex={scrolledUp && hasMessages ? 0 : -1}
                onClick={handleJumpToLatest}
              >
                {hasActiveRun ? <span className="tk-v1-chat-live-dot" aria-hidden="true" /> : null}
                <ArrowDown size={13} aria-hidden="true" />
                <span>{t("agentChat.jumpToLatest")}</span>
              </button>

              {error && (
                <TkAlert
                  tone="danger"
                  title={t(`agentChat.error.${error}`)}
                  actions={
                    <TkButton size="sm" variant="ghost" onClick={() => store.setError(null)}>
                      {t("agentChat.dismiss")}
                    </TkButton>
                  }
                >
                  {errorDetail}
                </TkAlert>
              )}

              {!channel &&
              storeDiagnosis.shopName &&
              storeDiagnosis.prompts.length > 0 &&
              hasMessages &&
              !hasActiveRun ? (
                <div className="tk-v1-chat-quick-strip" data-testid="store-diagnostic-strip">
                  {storeDiagnosis.prompts.map((item) => (
                    <TkTooltip
                      key={item.id}
                      label={item.prompt}
                      trigger={(tipProps) => (
                        <button
                          {...tipProps}
                          type="button"
                          className="tk-v1-chat-quick-pill"
                          data-testid={`store-diag-card-${item.id}`}
                          onClick={() => handleSelectStorePrompt(item.prompt, item.id)}
                        >
                          <ArrowUpRight size={12} aria-hidden="true" />
                          <span>{item.label}</span>
                        </button>
                      )}
                    />
                  ))}
                </div>
              ) : null}

              {channel ? <ChannelReadOnlyNotice channel={channel} /> : <ChatComposer />}
            </div>
          </div>
        </section>
      </TkChatCanvas>
      <FilePreviewModal file={previewing} onClose={() => setPreviewing(null)} />
    </TkPageFrame>
  );
});

/**
 * The chat on the browser host: the backend agent runner behind `agentChat*` GraphQL (ADR-123
 * phase 4). The status bar has no controls on purpose: no run profile, thinking level, context meter
 * or model picker. Desktop keeps the local OpenClaw chat in `pages/chat/`.
 */
export function AgentChatPage() {
  return (
    <AgentChatProvider>
      <AgentChatPageView />
    </AgentChatProvider>
  );
}
