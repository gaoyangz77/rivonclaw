import { memo, useState, useEffect, useRef, useLayoutEffect, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { observer } from "mobx-react-lite";
import { useRuntimeStatus } from "../../store/RuntimeStatusProvider.js";
import { useEntityStore } from "../../store/EntityStoreProvider.js";
import {
  CHAT_ONBOARDING_REQUIRED_COUNT,
  completeOnboardingMilestone,
  consumeOnboardingWizard,
  recordChatOnboardingInteraction,
  useOnboardingState,
} from "../../lib/onboarding-state.js";
import { useIsWorkspaceTabActive } from "../../lib/workspace-tab-context.js";
import {
  TkButton,
  TkModal as Modal,
  TkModalBody,
  TkModalFooter,
} from "../../components/design-system/index.js";
import { ChatStoreProvider, useChatStore, useChatController } from "./ChatStoreProvider.js";
import { ChatPreferenceStoreProvider } from "./ChatPreferenceStoreProvider.js";
import { SessionTabBar } from "./SessionTabBar.js";
import { ChatInputArea } from "./ChatInputArea.js";
import { ChatMessageList, type ChatMessageListProps } from "./components/ChatMessageList.js";
import { ChatStatusBar } from "./components/ChatStatusBar.js";
import { ChatExamples } from "./components/ChatExamples.js";
import { ChatResetModal } from "./components/ChatResetModal.js";
import { useChatExamples } from "./hooks/useChatExamples.js";
import { PAGE_SIZE, type ChatMessage, type PendingImage, type SessionTabInfo } from "./chat-utils.js";
import "./ChatPage.css";

const MemoizedChatMessageList = memo(ChatMessageList);
const EMPTY_MESSAGES: ChatMessage[] = [];
const EMPTY_PENDING_IMAGES: PendingImage[] = [];
const EMPTY_SESSIONS: SessionTabInfo[] = [];
const EMPTY_UNREAD_KEYS = new Set<string>();

interface FrozenChatRenderSnapshot {
  messages: ChatMessage[];
  visibleCount: number;
  allFetched: boolean;
  draft: string;
  agentName: string | null;
  runId: string | null;
  streaming: string | null;
  pendingImages: PendingImage[];
  externalPending: boolean;
  displayPhase: string | null;
  displayToolName: string | null;
  isRunActive: boolean;
  canAbort: boolean;
  totalTokens: number;
  contextWindow: number | null;
  sessionsWithRecipientAliases: SessionTabInfo[];
  unreadKeys: Set<string>;
  hasProviderKeys: boolean;
}

const INITIAL_FROZEN_SNAPSHOT: FrozenChatRenderSnapshot = {
  messages: EMPTY_MESSAGES,
  visibleCount: 0,
  allFetched: false,
  draft: "",
  agentName: null,
  runId: null,
  streaming: null,
  pendingImages: EMPTY_PENDING_IMAGES,
  externalPending: false,
  displayPhase: null,
  displayToolName: null,
  isRunActive: false,
  canAbort: false,
  totalTokens: 0,
  contextWindow: null,
  sessionsWithRecipientAliases: EMPTY_SESSIONS,
  unreadKeys: EMPTY_UNREAD_KEYS,
  hasProviderKeys: false,
};

/**
 * Inner component that consumes the ChatStore + ChatGatewayController
 * and composes all sub-components. Wrapped with observer() for MobX reactivity.
 */
const ChatPageInner = observer(function ChatPageInner() {
  const { t } = useTranslation();
  const active = useIsWorkspaceTabActive();
  const hasActivatedRef = useRef(active);
  if (active) hasActivatedRef.current = true;
  const hasActivated = hasActivatedRef.current;

  const store = useChatStore();
  const controller = useChatController();
  const runtimeStatus = useRuntimeStatus();
  const entityStore = useEntityStore();

  // --- Wire translation + callbacks into controller (via effects, not render) ---
  useEffect(() => {
    controller.setTranslation(t);
  }, [controller, t]);
  // Chat display settings
  const showAgentEvents = runtimeStatus.appSettings.chatShowAgentEvents;
  const preserveToolEvents = runtimeStatus.appSettings.chatPreserveToolEvents;
  const collapseMessages = runtimeStatus.appSettings.chatCollapseMessages;

  // --- Local UI state (not in store) ---
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [showScrollBtn, setShowScrollBtn] = useState(false);
  const [guidedChatHighlight, setGuidedChatHighlight] = useState(false);

  // Scroll refs
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const prevScrollHeightRef = useRef(0);
  const isLoadingMoreRef = useRef(false);

  // --- Chat examples (feature-level settings, not session state) ---
  const examples = useChatExamples();
  const onboarding = useOnboardingState();

  // Active session is guaranteed by controller constructor (Change C)
  const session = store.activeSession!;
  const connectionState = store.connectionState;
  const activeSessionKey = store.activeSessionKey;
  const historyHydrated = session.historyHydrated;

  const frozenSnapshotRef = useRef<FrozenChatRenderSnapshot>(INITIAL_FROZEN_SNAPSHOT);
  const frozenMessageListPropsRef = useRef<ChatMessageListProps | null>(null);

  // --- Read reactive state from store only while active; freeze when hidden ---
  let snapshot: FrozenChatRenderSnapshot;
  if (active) {
    const runState = session.runState;
    snapshot = {
      messages: [...session.messages],
      visibleCount: session.visibleCount,
      allFetched: session.allFetched,
      draft: session.draft,
      agentName: store.agentName,
      runId: runState.localRunId,
      streaming: runState.displayStreaming,
      pendingImages: [...session.pendingImages],
      externalPending: runState.externalPending,
      displayPhase: runState.displayPhase,
      displayToolName: runState.displayToolName,
      isRunActive: runState.isActive,
      canAbort: runState.canAbort,
      totalTokens: session.totalTokens,
      contextWindow: session.contextTokens ?? null,
      sessionsWithRecipientAliases: entityStore.sessionTabsWithRecipientAliases(store.sessionList),
      unreadKeys: store.unreadKeys,
      hasProviderKeys: entityStore.providerKeys.length > 0,
    };
    frozenSnapshotRef.current = snapshot;
  } else {
    snapshot = frozenSnapshotRef.current;
  }

  const {
    messages,
    visibleCount,
    allFetched,
    draft,
    agentName,
    runId,
    streaming,
    pendingImages,
    externalPending,
    displayPhase,
    displayToolName,
    isRunActive,
    canAbort,
    totalTokens,
    contextWindow,
    sessionsWithRecipientAliases,
    unreadKeys,
    hasProviderKeys,
  } = snapshot;

  // --- History hydration on session switch / first active tab open ---
  useEffect(() => {
    if (!controller.gatewayClient || connectionState !== "connected") return;
    if (!historyHydrated) controller.loadHistory();
  }, [activeSessionKey, connectionState, historyHydrated]); // eslint-disable-line react-hooks/exhaustive-deps

  // --- Auto-scroll ---
  const stickyRef = useRef(true);
  const shouldInstantScrollRef = useRef(true);
  const lastAutoScrollRef = useRef(0);

  const scrollToBottom = useCallback(() => {
    const el = messagesContainerRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight - el.clientHeight;
    }
    stickyRef.current = true;
    lastAutoScrollRef.current = Date.now();
  }, []);

  // Sync scroll hints from controller (one-shot flags, consumed on read while active)
  useLayoutEffect(() => {
    if (!active) return;
    if (controller.shouldInstantScroll) {
      shouldInstantScrollRef.current = true;
      controller.shouldInstantScroll = false;
    }
    if (controller.stickyHint) {
      stickyRef.current = true;
      controller.stickyHint = false;
    }
  });

  // Scroll on new committed messages (not streaming deltas) or when becoming active
  useLayoutEffect(() => {
    if (!active || isLoadingMoreRef.current) return;
    if (shouldInstantScrollRef.current) {
      scrollToBottom();
      shouldInstantScrollRef.current = false;
    } else if (stickyRef.current) {
      scrollToBottom();
    }
  }, [active, messages.length, scrollToBottom]);

  // Throttled scroll during streaming — keep up with output without
  // fighting the user's scroll position.  Only fires when sticky.
  useEffect(() => {
    if (!active || !streaming || !stickyRef.current || isLoadingMoreRef.current) return;
    const now = Date.now();
    if (now - lastAutoScrollRef.current < 300) return; // throttle to ~3 Hz
    scrollToBottom();
  }, [active, streaming, scrollToBottom]);

  // Preserve scroll position after revealing older messages
  useLayoutEffect(() => {
    if (!active || !isLoadingMoreRef.current) return;
    const el = messagesContainerRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight - prevScrollHeightRef.current;
    }
    isLoadingMoreRef.current = false;
  }, [active, visibleCount]);

  // Handle scroll for loading more / sticky tracking
  const handleScroll = useCallback(() => {
    const el = messagesContainerRef.current;
    if (!active || !el || isLoadingMoreRef.current) return;
    if (el.clientHeight === 0 && el.scrollHeight === 0) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    stickyRef.current = distanceFromBottom < 30;
    setShowScrollBtn(distanceFromBottom > 150);
    if (el.scrollTop < 50) {
      if (visibleCount >= messages.length) {
        if (!allFetched) {
          controller.fetchMore();
        }
        return;
      }
      // Reveal more from cache
      prevScrollHeightRef.current = el.scrollHeight;
      const newCount = Math.min(visibleCount + PAGE_SIZE, messages.length);
      if (newCount > visibleCount) {
        isLoadingMoreRef.current = true;
        session.setVisibleCount(newCount);
      }
    }
  }, [active, visibleCount, messages.length, allFetched, controller, session]);

  // --- Handlers ---

  function handleSend() {
    controller.sendMessage(draft, session.thinkingLevel, entityStore);
    if (
      connectionState === "connected" &&
      controller.gatewayClient &&
      entityStore.providerKeys.length > 0 &&
      draft.trim() !== ""
    ) {
      recordChatOnboardingInteraction(null, { deferComplete: true });
    }
  }

  const isStreaming = runId !== null;

  const triggerStoreDiagnosisPrompt = useCallback(
    (prompt: string, topicId?: string) => {
      consumeOnboardingWizard("chat-diagnosis");
      session.setDraft(prompt);
      if (
        connectionState === "connected" &&
        controller.gatewayClient &&
        entityStore.providerKeys.length > 0 &&
        !isStreaming
      ) {
        controller.sendMessage(prompt, session.thinkingLevel, entityStore);
        // Only a prompt that went to the assistant counts: otherwise it stays a draft.
        recordChatOnboardingInteraction(topicId, { deferComplete: true });
      }
    },
    [connectionState, controller, entityStore, isStreaming, session],
  );

  useEffect(() => {
    if (!active || onboarding.pendingWizard !== "chat-diagnosis") return;
    consumeOnboardingWizard("chat-diagnosis");
    setGuidedChatHighlight(true);
    if (!examples.chatExamplesExpanded) {
      examples.toggleExpanded();
    }
  }, [active, examples, onboarding.pendingWizard]);

  useEffect(() => {
    if (
      !isStreaming &&
      !onboarding.milestones.chatDiagnosisDone &&
      onboarding.chatOnboardingTriedTopics.length >= CHAT_ONBOARDING_REQUIRED_COUNT
    ) {
      setGuidedChatHighlight(false);
      completeOnboardingMilestone("chatDiagnosisDone");
    }
  }, [
    isStreaming,
    onboarding.chatOnboardingTriedTopics.length,
    onboarding.milestones.chatDiagnosisDone,
  ]);

  function handleStop() {
    controller.stopRun();
  }

  function handleReset() {
    if (connectionState !== "connected" || !controller.gatewayClient) return;
    setShowResetConfirm(true);
  }

  function confirmReset() {
    setShowResetConfirm(false);
    controller.resetSession();
  }

  // --- Derived render state ---
  let messageListProps: ChatMessageListProps | null = frozenMessageListPropsRef.current;
  if (active) {
    if (messages.length === 0 && streaming === null) {
      messageListProps = null;
      frozenMessageListPropsRef.current = null;
    } else {
      const visibleMessages = messages.slice(Math.max(0, messages.length - visibleCount));
      const showHistoryEnd = allFetched && visibleCount >= messages.length && messages.length > 0;
      messageListProps = {
        visibleMessages,
        streaming,
        runId,
        externalPending,
        displayPhase,
        displayToolName,
        isRunActive,
        showAgentEvents,
        preserveToolEvents,
        collapseMessages,
        showHistoryEnd,
        messagesContainerRef,
        messagesEndRef,
        onScroll: handleScroll,
      };
      frozenMessageListPropsRef.current = messageListProps;
    }
  }

  return (
    <div className="chat-container" data-tutorial-id="chat-page">
      <SessionTabBar
        sessions={sessionsWithRecipientAliases}
        activeSessionKey={activeSessionKey}
        unreadKeys={unreadKeys}
        onSwitchSession={(key) => controller.switchSession(key)}
        onNewChat={() => controller.createNewChat()}
        onArchiveSession={(key) => controller.archiveSession(key)}
        onRenameSession={(key, title) => controller.renameSession(key, title)}
        onRestoreSession={(key) => controller.restoreSession(key)}
        onReorderSession={(from, to) => controller.reorderSessions(from, to)}
      />
      <div className="chat-main-panel" data-tutorial-id="chat-messages">
        {!hasActivated ? null : messageListProps === null ? (
          <div className="chat-empty">
            <div>{t("chat.emptyState")}</div>
          </div>
        ) : (
          <MemoizedChatMessageList {...messageListProps} />
        )}
        {showScrollBtn && (
          <button className="chat-scroll-bottom" onClick={scrollToBottom}>
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </button>
        )}

        <ChatExamples
          chatExamplesExpanded={examples.chatExamplesExpanded}
          resolvedExamples={examples.resolvedExamples}
          overriddenKeys={new Set(Object.keys(examples.customExamples))}
          storeDiagnosis={examples.storeDiagnosis}
          highlightDiagnosticPrompts={guidedChatHighlight}
          onToggleExpanded={examples.toggleExpanded}
          onSelectExample={(text) => session.setDraft(text)}
          onSelectStorePrompt={triggerStoreDiagnosisPrompt}
          onEditExample={(key, currentText) => {
            examples.beginEdit(key, currentText);
          }}
        />

        {active && (
          <ChatStatusBar
            connectionState={connectionState}
            agentName={agentName}
            thinkingLevel={session.thinkingLevel}
            onThinkingLevelChange={(level) => session.setThinkingLevel(level)}
            totalTokens={totalTokens}
            contextWindow={contextWindow}
            onReset={handleReset}
          />
        )}

        <ChatInputArea
          draft={draft}
          pendingImages={pendingImages}
          isStreaming={isStreaming}
          canAbort={canAbort}
          connectionState={connectionState as "connecting" | "connected" | "disconnected"}
          hasProviderKeys={hasProviderKeys}
          onDraftChange={(text) => session.setDraft(text)}
          onPendingImagesChange={(imgs) => session.setPendingImages(imgs)}
          onSend={handleSend}
          onStop={handleStop}
        />
      </div>
      <ChatResetModal
        isOpen={showResetConfirm}
        onClose={() => setShowResetConfirm(false)}
        onConfirm={confirmReset}
      />
      <Modal
        isOpen={examples.editingExample !== null}
        onClose={examples.cancelEdit}
        title={t("chat.editExample")}
        size="md"
        padding="none"
      >
        {examples.editingExample && (
          <>
            <TkModalBody>
              <textarea
                className="chat-example-edit-textarea"
                aria-label={t("chat.editExample")}
                value={examples.editingExampleDraft}
                onChange={(e) => examples.setEditingExampleDraft(e.target.value)}
                rows={3}
                autoFocus
              />
            </TkModalBody>
            <TkModalFooter
              actions={
                examples.customExamples[examples.editingExample] && (
                  <TkButton
                    variant="secondary"
                    onClick={() => examples.restoreDefault(examples.editingExample!)}
                  >
                    {t("chat.restoreDefault")}
                  </TkButton>
                )
              }
              cancel={
                <TkButton variant="secondary" onClick={examples.cancelEdit}>
                  {t("common.cancel")}
                </TkButton>
              }
              primary={
                <TkButton
                  variant="primary"
                  disabled={!examples.editingExampleDraft.trim()}
                  onClick={() =>
                    examples.saveExample(examples.editingExample!, examples.editingExampleDraft)
                  }
                >
                  {t("common.save")}
                </TkButton>
              }
            />
          </>
        )}
      </Modal>
    </div>
  );
});

/**
 * ChatPage — the exported component.
 * Wraps the inner content with ChatStoreProvider so the MST store and
 * controller are available to all descendants. Since ChatPage is keep-mounted,
 * the provider (and its controller) persists across route switches.
 */
export const ChatPage = function ChatPage() {
  return (
    <ChatStoreProvider>
      <ChatPreferenceStoreProvider>
        <ChatPageInner />
      </ChatPreferenceStoreProvider>
    </ChatStoreProvider>
  );
};
