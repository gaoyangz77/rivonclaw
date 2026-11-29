import { useState } from "react";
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
import { AgentChatProvider, useAgentChatStore } from "./AgentChatProvider.js";
import { ChannelBadge, ChannelReadOnlyNotice } from "./components/ChannelBadge.js";
import { ChatComposer } from "./components/ChatComposer.js";
import { FilePreviewModal } from "./components/FilePreviewModal.js";
import { MessageList } from "./components/MessageList.js";
import { SessionList } from "./components/SessionList.js";
import "./AgentChatPage.css";

/** The page without its services: a test supplies the store and controller through `AgentChatServices`. */
export const AgentChatPageView = observer(function AgentChatPageView() {
  const { t } = useTranslation();
  const store = useAgentChatStore();
  // UI-only state: which file is open, and whether the chat list covers the page on a narrow screen.
  const [previewing, setPreviewing] = useState<{ path: string; name: string } | null>(null);
  const [listOpen, setListOpen] = useState(false);

  const title = store.activeSession?.title || t("agentChat.untitled");
  const channel = store.activeChannel;
  const error = store.error;
  const errorDetail = store.errorDetail;

  return (
    <TkPageFrame layout="workspace" className={`agent-chat${listOpen ? " agent-chat-list-open" : ""}`}>
      <SessionList onOpened={() => setListOpen(false)} />
      <TkPanel padding="none" className="agent-chat-main">
        <TkPanelHeader
          title={title}
          actions={
            <>
              {channel && <ChannelBadge channel={channel} />}
              <TkButton size="sm" variant="secondary" className="agent-chat-list-toggle" onClick={() => setListOpen((open) => !open)}>
                {t("agentChat.sessions.title")}
              </TkButton>
            </>
          }
        />
        <TkPanelBody scroll className="agent-chat-messages">
          <MessageList onPreview={(path, name) => setPreviewing({ path, name })} />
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
