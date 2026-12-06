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
  completeOnboardingMilestone,
  consumeOnboardingWizard,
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
  const [previewing, setPreviewing] = useState<{ path: string; name: string } | null>(null);
  const [listOpen, setListOpen] = useState(false);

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
    async (prompt: string) => {
      consumeOnboardingWizard("chat-diagnosis");
      if (store.activeChannel) {
        await controller.newChat();
      }
      if (!store.activeRun && !store.hasUploadsInFlight) {
        // Only a prompt that was sent to the assistant counts.
        if (await controller.send(prompt)) completeOnboardingMilestone("chatDiagnosisDone");
      }
    },
    [controller, store],
  );

  const handlePreview = useCallback((path: string, name: string) => {
    setPreviewing({ path, name });
  }, []);

  const handleSelectStorePrompt = useCallback(
    (prompt: string) => {
      void handleStorePrompt(prompt);
    },
    [handleStorePrompt],
  );

  useEffect(() => {
    if (!active || onboarding.pendingWizard !== "chat-diagnosis") return;
    const defaultPrompt =
      storeDiagnosis.prompts[0]?.prompt ??
      t("onboardingModules.chatDiagCheckupPrompt", {
        shopName: storeDiagnosis.shopName ?? t("common.brandName"),
      });
    void handleStorePrompt(defaultPrompt);
  }, [
    active,
    handleStorePrompt,
    onboarding.pendingWizard,
    storeDiagnosis.prompts,
    storeDiagnosis.shopName,
    t,
  ]);

  return (
    <TkPageFrame layout="workspace" className={`agent-chat${listOpen ? " agent-chat-list-open" : ""}`}>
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
