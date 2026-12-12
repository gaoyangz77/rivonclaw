import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { observer } from "mobx-react-lite";
import {
  TkButton,
  TkCluster,
  TkComposer,
  TkFileRow,
  TkIconButton,
} from "../../../components/design-system/index.js";
import { recordChatOnboardingInteraction } from "../../../lib/onboarding-state.js";
import { formatBytes } from "../agent-chat-format.js";
import { useAgentChatController, useAgentChatStore } from "../AgentChatProvider.js";

/** The message box: text, attachments, send, and stop while a reply is going. */
export const ChatComposer = observer(function ChatComposer() {
  const { t } = useTranslation();
  const store = useAgentChatStore();
  const controller = useAgentChatController();
  // An unsent draft: primitive text, cleared once the backend accepted the message.
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  const run = store.activeRun;
  const attachments = store.attachments.map((attachment) => ({
    id: attachment.id,
    name: attachment.name,
    status: attachment.status,
    sizeBytes: attachment.sizeBytes,
    error: attachment.error,
  }));
  const canSend =
    (draft.trim() !== "" || store.readyAttachmentPaths.length > 0) &&
    !store.hasUploadsInFlight &&
    run === null;

  async function submit() {
    if (!canSend || sending) return;
    setSending(true);
    try {
      if (await controller.send(draft)) {
        setDraft("");
        recordChatOnboardingInteraction(null, { deferComplete: true });
      }
    } finally {
      setSending(false);
    }
  }

  function attach(files: FileList | File[] | null | undefined) {
    const list = Array.from(files ?? []);
    if (list.length > 0) void controller.attachFiles(list);
  }

  return (
    <div className="agent-chat-composer">
      {attachments.length > 0 && (
        <TkCluster as="ul">
          {attachments.map((attachment) => (
            <TkFileRow
              key={attachment.id}
              as="li"
              variant="chip"
              tone={attachment.status === "FAILED" ? "danger" : "default"}
              name={attachment.name}
              meta={
                attachment.status === "UPLOADING"
                  ? t("agentChat.attach.uploading")
                  : attachment.status === "FAILED"
                    ? attachment.error === "TOO_LARGE"
                      ? t("agentChat.attach.tooLarge")
                      : t("agentChat.attach.failed", { reason: attachment.error ?? "" })
                    : formatBytes(attachment.sizeBytes)
              }
              actions={
                <TkButton
                  size="sm"
                  variant="ghost"
                  onClick={() => controller.removeAttachment(attachment.id)}
                >
                  {t("agentChat.attach.remove")}
                </TkButton>
              }
            />
          ))}
        </TkCluster>
      )}
      <TkComposer
        value={draft}
        onValueChange={setDraft}
        onSubmit={() => void submit()}
        placeholder={t("agentChat.placeholder")}
        submitLabel={t("agentChat.send")}
        submitting={sending}
        submitDisabled={!canSend}
        textareaProps={{
          rows: 2,
          onKeyDown: (event) => {
            if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault();
              void submit();
            }
          },
          onPaste: (event) => {
            const files = Array.from(event.clipboardData.files);
            if (files.length > 0) {
              event.preventDefault();
              attach(files);
            }
          },
        }}
        tools={
          <>
            <input
              ref={fileInput}
              type="file"
              multiple
              className="sr-input"
              data-testid="agent-chat-file-input"
              onChange={(event) => {
                attach(event.target.files);
                event.target.value = "";
              }}
            />
            <TkIconButton
              label={t("agentChat.attach.label")}
              variant="ghost"
              size="sm"
              onClick={() => fileInput.current?.click()}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M21.44 11.05l-9.19 9.19a6 6 0 01-8.49-8.49l9.19-9.19a4 4 0 015.66 5.66l-9.2 9.19a2 2 0 01-2.83-2.83l8.49-8.48" />
              </svg>
            </TkIconButton>
          </>
        }
        secondaryActions={
          run && (
            <TkButton
              variant="danger"
              size="sm"
              disabled={run.aborting}
              onClick={() => void controller.abort()}
            >
              {run.aborting ? t("agentChat.stopping") : t("agentChat.stop")}
            </TkButton>
          )
        }
      />
    </div>
  );
});
