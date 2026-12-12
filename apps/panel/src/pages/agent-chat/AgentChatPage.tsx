import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { observer } from "mobx-react-lite";
import {
  TkAlert,
  TkButton,
  TkPageFrame,
  TkPanel,
  TkPanelBody,
  TkPanelFooter,
  TkPanelHeader,
} from "../../components/design-system/index.js";
import { WorkspaceTabActivity } from "../../components/WorkspaceTabActivity.js";
import {
  StoreDiagnosticPromptStrip,
  useStoreDiagnosticPrompts,
} from "../../components/onboarding/ModuleNuxBanner.js";
import {
  CHAT_ONBOARDING_REQUIRED_COUNT,
  completeOnboardingMilestone,
  consumeOnboardingWizard,
  recordChatOnboardingInteraction,
  useOnboardingState,
} from "../../lib/onboarding-state.js";
import { useIsWorkspaceTabActive } from "../../lib/workspace-tab-context.js";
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
}

/** The page without its services: a test supplies the store and controller through `AgentChatServices`. */
export const AgentChatPageView = observer(function AgentChatPageView() {
  const { t } = useTranslation();
  const active = useIsWorkspaceTabActive();
  const hasActivatedRef = useRef(active);
  if (active) hasActivatedRef.current = true;
  const hasActivated = hasActivatedRef.current;

  const store = useAgentChatStore();
  const controller = useAgentChatController();
  const onboarding = useOnboardingState();
  const storeDiagnosis = useStoreDiagnosticPrompts();
  // UI-only state: which file is open, and whether the chat list covers the page on a narrow screen.
  const [previewing, setPreviewing] = useState<{
    sessionId: string;
    path: string;
    name: string;
  } | null>(null);
  const [listOpen, setListOpen] = useState(false);
  const [guidedChatHighlight, setGuidedChatHighlight] = useState(false);

  const frozenViewRef = useRef<FrozenAgentChatViewSnapshot>({
    title: t("agentChat.untitled"),
    channel: null,
    error: null,
    errorDetail: null,
    hasMessages: false,
    hasActiveRun: false,
  });

  if (active) {
    frozenViewRef.current = {
      title: store.activeSession?.title || t("agentChat.untitled"),
      channel: store.activeChannel,
      error: store.error,
      errorDetail: store.errorDetail,
      hasMessages: store.messages.length > 0,
      hasActiveRun: Boolean(store.activeRun),
    };
  }
  const { title, channel, error, errorDetail, hasMessages, hasActiveRun } = frozenViewRef.current;

  const handleStorePrompt = useCallback(
    async (prompt: string, topicId?: string) => {
      consumeOnboardingWizard("chat-diagnosis");
      if (store.activeChannel) {
        await controller.newChat();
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
    <TkPageFrame
      layout="workspace"
      className={`agent-chat agent-chat-page${listOpen ? " agent-chat-list-open" : ""}`}
    >
      <SessionList onOpened={() => setListOpen(false)} />
      <TkPanel padding="none" className="agent-chat-main">
        <TkPanelHeader
          headingLevel={2}
          title={title}
          actions={
            <>
              {channel && <ChannelBadge channel={channel} />}
              <TkButton
                size="sm"
                variant="secondary"
                className="agent-chat-list-toggle"
                aria-expanded={listOpen}
                onClick={() => setListOpen((open) => !open)}
              >
                {t("agentChat.sessions.title")}
              </TkButton>
            </>
          }
        />
        <TkPanelBody scroll className="agent-chat-messages">
          {hasActivated ? (
            <WorkspaceTabActivity active={active}>
              <MessageList
                onPreview={handlePreview}
                onSelectStorePrompt={handleSelectStorePrompt}
                highlightDiagnosticPrompts={highlightDiagnosticStrip}
              />
            </WorkspaceTabActivity>
          ) : null}
        </TkPanelBody>
        <TkPanelFooter align="end" className="agent-chat-footer">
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
            <StoreDiagnosticPromptStrip
              shopName={storeDiagnosis.shopName}
              prompts={storeDiagnosis.prompts}
              highlighted={highlightDiagnosticStrip}
              onSelectPrompt={handleSelectStorePrompt}
            />
          ) : null}
          {channel ? <ChannelReadOnlyNotice channel={channel} /> : <ChatComposer />}
        </TkPanelFooter>
      </TkPanel>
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
