import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { observer } from "mobx-react-lite";
import { GQL } from "@rivonclaw/core";
import {
  TkAiBubble,
  TkButton,
  TkEmptyState,
  TkLoadingState,
  TkProse,
  TkStatusDot,
  TkText,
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
import { useRuntimeStatus } from "../../../store/RuntimeStatusProvider.js";
import { toolRowDisplay, type ToolDisplaySettings } from "../agent-chat-tool-display.js";
import { useAgentChatController, useAgentChatStore } from "../AgentChatProvider.js";
import type { IChatStore } from "../store/agent-chat-store.js";
import { ChannelEmptyState } from "./ChannelBadge.js";
import { FileCard } from "./FileCard.js";
import { workspaceFileFromHref } from "../agent-chat-links.js";

type Message = IChatStore["messages"][number];

const KNOWN_ERROR_CLASSES: readonly string[] = Object.values(GQL.AgentRunErrorClass);
/** How close to the end counts as "following the reply". */
const STICK_THRESHOLD_PX = 80;

function errorKey(errorClass: string | null): string {
  return errorClass && KNOWN_ERROR_CLASSES.includes(errorClass) ? errorClass : "UNKNOWN";
}

interface RowProps {
  message: Message;
  toolDisplay: ToolDisplaySettings;
  onPreview: (path: string, name: string) => void;
  onDownload: (path: string, name: string) => void;
}

const MessageRow = observer(function MessageRow({
  message,
  toolDisplay,
  onPreview,
  onDownload,
}: RowProps) {
  const { t } = useTranslation();
  const { role, text, status, toolName, errorClass } = message;
  const files = message.files.map((file) => ({
    path: file.path,
    name: file.name,
    sizeBytes: file.sizeBytes,
  }));
  const fileCards = files.length > 0 && (
    <div className="agent-chat-files">
      {files.map((file) => (
        <FileCard key={file.path} {...file} onPreview={onPreview} onDownload={onDownload} />
      ))}
    </div>
  );

  if (role === "TOOL") {
    const display = toolRowDisplay(status, files.length, toolDisplay);
    if (display === "hidden") return null;
    if (display === "files") {
      return (
        <div className="agent-chat-tool" data-testid="agent-chat-tool-files">
          {fileCards}
        </div>
      );
    }
    const stateKey = status === "RUNNING" ? "running" : status === "FAILED" ? "failed" : "done";
    return (
      <div className={`agent-chat-tool agent-chat-tool-${stateKey}`} data-testid="agent-chat-tool">
        <TkText size="supporting" tone="secondary" className="agent-chat-tool-line">
          {status === "RUNNING" ? (
            <span className="tk-v1-spinner" aria-hidden="true" />
          ) : (
            <TkStatusDot tone={status === "FAILED" ? "danger" : "success"} aria-hidden="true" />
          )}
          <span>{t(`agentChat.tool.${stateKey}`, { tool: toolName ?? "" })}</span>
        </TkText>
        {fileCards}
      </div>
    );
  }

  if (role === "USER") {
    return (
      <div className="agent-chat-row agent-chat-row-user">
        <TkAiBubble role="user">
          {text && (
            <TkText as="div" preserveBreaks>
              {text}
            </TkText>
          )}
          {fileCards}
        </TkAiBubble>
      </div>
    );
  }

  const problem = status === "FAILED" || status === "ABORTED";
  return (
    <div className="agent-chat-row agent-chat-row-assistant">
      <TkAiBubble role="assistant">
        {text && (
          <TkProse streaming={status === "RUNNING"}>
            <MarkdownMessage
              text={text}
              onLinkClick={(href, event) => {
                const file = workspaceFileFromHref(href);
                if (!file) return;
                event.preventDefault();
                onDownload(file.path, file.name);
              }}
            />
          </TkProse>
        )}
        {fileCards}
        {problem && (
          <TkText
            as="p"
            size="supporting"
            tone={status === "FAILED" ? "danger" : "secondary"}
            className="agent-chat-run-note"
          >
            {status === "ABORTED"
              ? t("agentChat.runStopped")
              : t(`agentChat.runError.${errorKey(errorClass)}`)}
          </TkText>
        )}
      </TkAiBubble>
    </div>
  );
});

export const MessageList = observer(function MessageList({
  onPreview,
  onSelectStorePrompt,
  highlightDiagnosticPrompts = false,
}: {
  /** Opens a file of the shown chat; the chat is named because files belong to its subject. */
  onPreview: (sessionId: string, path: string, name: string) => void;
  onSelectStorePrompt?: (prompt: string, topicId?: string) => void;
  highlightDiagnosticPrompts?: boolean;
}) {
  const { t } = useTranslation();
  const store = useAgentChatStore();
  const controller = useAgentChatController();
  const storeDiagnosis = useStoreDiagnosticPrompts();
  // The same two preferences the Desktop chat reads; each host persists them its own way.
  const { chatShowAgentEvents, chatPreserveToolEvents } = useRuntimeStatus().appSettings;
  const toolDisplay: ToolDisplaySettings = {
    showAgentEvents: chatShowAgentEvents,
    preserveToolEvents: chatPreserveToolEvents,
  };
  const endRef = useRef<HTMLDivElement>(null);
  const followRef = useRef(true);

  const messages = store.messages;
  const run = store.activeRun;
  // The signature changes whenever the end of the chat grows: a new row, or streamed text.
  const last = messages[messages.length - 1];
  const growth = `${messages.length}:${last?.text.length ?? 0}:${last?.status ?? ""}:${run?.state ?? ""}`;

  useEffect(() => {
    const end = endRef.current;
    const scroller = end?.closest<HTMLElement>(".tk-v1-panel-body-scroll");
    if (!end || !scroller) return;
    const onScroll = () => {
      followRef.current =
        scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight < STICK_THRESHOLD_PX;
    };
    scroller.addEventListener("scroll", onScroll);
    return () => scroller.removeEventListener("scroll", onScroll);
  }, []);

  // A different chat starts at its end.
  const sessionId = store.activeSessionId;
  useEffect(() => {
    followRef.current = true;
  }, [sessionId]);

  useEffect(() => {
    if (followRef.current) endRef.current?.scrollIntoView?.({ block: "end" });
  }, [growth, sessionId]);

  const channel = store.activeChannel;
  const toolShown = (message: Message) =>
    toolRowDisplay(message.status, message.files.length, toolDisplay) !== "hidden";
  const replyRows = run
    ? messages.filter((message) => message.runId === run.runId && message.role !== "USER")
    : [];
  // A tool call that is running but not shown would leave a working run looking idle.
  const hiddenToolRunning = replyRows.some(
    (message) => message.role === "TOOL" && message.status === "RUNNING" && !toolShown(message),
  );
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

  if (!sessionId || (store.historyLoaded && messages.length === 0 && !run)) {
    return (
      <>
        {channel ? (
          <ChannelEmptyState channel={channel} />
        ) : (
          <>
            <TkEmptyState
              title={t("agentChat.empty.title")}
              description={t("agentChat.empty.description")}
            />
            {storeDiagnosis.shopName && storeDiagnosis.prompts.length > 0 ? (
              <StoreDiagnosticPromptStrip
                shopName={storeDiagnosis.shopName}
                prompts={storeDiagnosis.prompts}
                highlighted={highlightDiagnosticPrompts}
                onSelectPrompt={handleStorePrompt}
              />
            ) : null}
          </>
        )}
        <div ref={endRef} />
      </>
    );
  }

  const onDownload = (path: string, name: string) =>
    void controller.download(sessionId, path, name);
  const onPreviewFile = (path: string, name: string) => onPreview(sessionId, path, name);
  return (
    <MediaGallery>
      <div className="agent-chat-thread">
        {store.hasMore && (
          <div className="agent-chat-older">
            <TkButton
              size="sm"
              variant="ghost"
              loading={store.historyLoading}
              onClick={() => void controller.loadOlder()}
            >
              {t("agentChat.loadOlder")}
            </TkButton>
          </div>
        )}
        {!store.historyLoaded && store.historyLoading && (
          <TkLoadingState size="inline" label={t("agentChat.loading")} />
        )}
        {messages.map((message) => (
          <MessageRow
            key={message.id}
            message={message}
            toolDisplay={toolDisplay}
            onPreview={onPreviewFile}
            onDownload={onDownload}
          />
        ))}
        {waiting && (
          <TkText size="supporting" tone="secondary" className="agent-chat-working" role="status">
            <span className="tk-v1-spinner" aria-hidden="true" />
            <span>{run?.state === "QUEUED" ? t("agentChat.queued") : t("agentChat.working")}</span>
          </TkText>
        )}
        <div ref={endRef} />
      </div>
    </MediaGallery>
  );
});
