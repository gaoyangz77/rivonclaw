import {
  useMessageTranslation,
  type TranslationSendOutcome,
} from "../../../hooks/useMessageTranslation.js";
import { MessageTranslationPreview } from "../../../components/inputs/MessageTranslationPreview.js";
import {
  customerLanguageSamples,
  languageLabel,
  siteLanguage,
  translationIdentity,
} from "../../../lib/message-translation.js";
import { useEffect, useRef, useState } from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { useEntityStore } from "../../../store/EntityStoreProvider.js";
import { useToast } from "../../../components/Toast.js";
import { TkAlert, TkComposer, TkButton, TkText } from "../../../components/design-system/index.js";
import { MessageEmojiButton } from "../../../components/inputs/MessageEmojiButton.js";
import { MessageAttachmentPreviews } from "../../../components/inputs/MessageAttachmentPreviews.js";
import { useMessageAttachmentDrafts } from "../../../hooks/useMessageAttachmentDrafts.js";
import { MESSAGE_IMAGE_TYPES, MESSAGE_VIDEO_TYPES } from "../../../lib/message-attachments.js";
import type { ManualVideoReplyJob } from "../../../store/models/CustomerServiceWorkspaceModel.js";
import { uploadFileInChunks } from "../../../api/chunked-upload.js";

const VIDEO_POLL_INTERVAL_MS = 2000;

type VideoProgress = { phase: "uploading"; percent: number } | { phase: "sending" };

interface VideoAttempt {
  attempt: number;
  uploadId?: string;
  jobId?: string;
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

const REPLY_FILE_ACCEPT = [...MESSAGE_IMAGE_TYPES, ...MESSAGE_VIDEO_TYPES].join(",");

export const CustomerServiceReplyComposer = observer(function CustomerServiceReplyComposer({
  shopId,
  conversationId,
}: {
  shopId: string;
  conversationId: string;
}) {
  const { t, i18n } = useTranslation();
  const { showToast } = useToast();
  const entityStore = useEntityStore();
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const fileInput = useRef<HTMLInputElement | null>(null);
  const inFlight = useRef(false);
  const mounted = useRef(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [videoProgress, setVideoProgress] = useState<VideoProgress | null>(null);
  const uploadAbort = useRef<AbortController | null>(null);
  // Per video draft: primitive ids only, so a retry resumes instead of re-queuing.
  const videoAttempts = useRef(new Map<string, VideoAttempt>());
  useEffect(() => {
    videoAttempts.current.clear();
  }, [shopId, conversationId]);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      uploadAbort.current?.abort();
    };
  }, []);
  const sendBusy = sending || entityStore.customerServiceWorkspace.sendingManualReply;
  const evidence = customerLanguageSamples(
    entityStore.customerServiceWorkspace.conversationMessages,
  );
  const translation = useMessageTranslation({
    routeKey: JSON.stringify(["cs", shopId, conversationId]),
    draftFingerprint: () =>
      JSON.stringify([
        entityStore.customerServiceWorkspace.manualReplyDraft,
        attachments.items.map((item) => item.id),
      ]),
    text: entityStore.customerServiceWorkspace.manualReplyDraft,
    ...evidence,
    fallbackLanguage: siteLanguage(entityStore.shops?.find((shop) => shop.id === shopId)?.region),
    disabled: sendBusy,
    send: (text, textAlreadySent, language) => submit(text, textAlreadySent, language),
    onAutoSendError: setError,
  });
  const disabled = sendBusy || translation.locked;
  const attachments = useMessageAttachmentDrafts({
    scopeKey: `${translationIdentity(entityStore.currentUser)}:${shopId}:${conversationId}`,
    disabled,
    videoTypes: MESSAGE_VIDEO_TYPES,
    onError: (message) => showToast(message, "error"),
  });

  /**
   * Uploads the video in slices, queues it, then polls the delivery until the
   * backend settles it. Returns false when the user left the conversation
   * midway. The same draft id reuses one idempotency key, so a retry after an
   * error never queues a second delivery.
   */
  useEffect(() => {
    const live = new Set(attachments.items.map((item) => item.id));
    for (const id of videoAttempts.current.keys())
      if (!live.has(id)) videoAttempts.current.delete(id);
  }, [attachments.items]);

  async function sendVideo(
    draftId: string,
    file: File,
    stillHere: () => boolean,
  ): Promise<boolean> {
    const workspace = entityStore.customerServiceWorkspace;
    const controller = new AbortController();
    uploadAbort.current = controller;
    try {
      const attempts = videoAttempts.current;
      const state: VideoAttempt = attempts.get(draftId) ?? { attempt: 1 };
      attempts.set(draftId, state);
      let job: ManualVideoReplyJob | undefined;
      if (state.jobId) {
        // A job is already queued: its outcome decides what a re-click does.
        job = await workspace.getManualVideoReplyJob(state.jobId);
        if (job.status === "FAILED") {
          state.attempt += 1;
          state.uploadId = undefined;
          state.jobId = undefined;
          job = undefined;
        }
      }
      if (!job) {
        if (!state.uploadId) {
          setVideoProgress({ phase: "uploading", percent: 0 });
          state.uploadId = await uploadFileInChunks({
            file,
            purpose: "CS_VIDEO_REPLY",
            signal: controller.signal,
            onProgress: (sent, total) => {
              if (mounted.current)
                setVideoProgress({
                  phase: "uploading",
                  percent: total ? Math.floor((sent / total) * 100) : 100,
                });
            },
          });
        }
        if (!stillHere()) return false;
        if (mounted.current) setVideoProgress({ phase: "sending" });
        job = await workspace.enqueueManualVideoReply({
          shopId,
          conversationId,
          uploadId: state.uploadId,
          idempotencyKey: `human-cs-video:${draftId}:${state.attempt}`,
        });
        state.jobId = job.jobId;
      }
      if (mounted.current) setVideoProgress({ phase: "sending" });
      const jobId = job.jobId;
      for (;;) {
        if (job.status === "SENT") {
          attempts.delete(draftId);
          return true;
        }
        if (job.status === "UNKNOWN") throw new Error(t("messageAttachments.sendUnknown"));
        if (job.status === "FAILED")
          throw new Error(
            job.error
              ? t("messageAttachments.videoFailed", { reason: job.error })
              : t("messageAttachments.videoFailedNoReason"),
          );
        await wait(VIDEO_POLL_INTERVAL_MS);
        if (!stillHere()) return false;
        job = await workspace.getManualVideoReplyJob(jobId);
      }
    } catch (failure) {
      // Leaving the conversation aborts the upload; that is not an error to show.
      if (controller.signal.aborted && !mounted.current) return false;
      throw failure;
    } finally {
      if (uploadAbort.current === controller) uploadAbort.current = null;
      if (mounted.current) setVideoProgress(null);
    }
  }

  async function submit(
    translatedText?: string,
    textAlreadySent = false,
    translatedLanguage?: string,
  ): Promise<TranslationSendOutcome> {
    if (
      inFlight.current ||
      sendBusy ||
      (translation.locked && translatedText === undefined) ||
      (!(translatedText ?? entityStore.customerServiceWorkspace.manualReplyDraft).trim() &&
        !attachments.items.length)
    )
      return { complete: false };
    if (
      entityStore.customerServiceWorkspace.selectedConversationShopId !== shopId ||
      entityStore.customerServiceWorkspace.selectedConversationId !== conversationId
    )
      return { complete: false };
    inFlight.current = true;
    setSending(true);
    setError(null);
    const files = [...attachments.items];
    const original = entityStore.customerServiceWorkspace.manualReplyDraft;
    const identity = translationIdentity(entityStore.currentUser);
    let textSent = textAlreadySent;
    let refresh = false;
    let completed = false;
    try {
      if (!textAlreadySent && (translatedText ?? original).trim()) {
        refresh = true;
        // Refresh after the whole batch: resolving text can otherwise remove
        // this row from the Pending list and unmount the unsent image queue.
        if (
          !(await entityStore.customerServiceWorkspace.sendManualReply(
            i18n.language,
            false,
            translatedText === undefined ? undefined : { message: translatedText, original },
          ))
        )
          throw new Error(t("messageAttachments.sendUnknown"));
        textSent = true;
      }
      const stillHere = () =>
        mounted.current &&
        translationIdentity(entityStore.currentUser) === identity &&
        entityStore.customerServiceWorkspace.selectedConversationId === conversationId &&
        entityStore.customerServiceWorkspace.selectedConversationShopId === shopId;
      for (const item of files) {
        if (!stillHere()) return { complete: false, textSent };
        refresh = true;
        if (item.kind === "video") {
          if (!(await sendVideo(item.id, item.file, stillHere)))
            return { complete: false, textSent };
        } else {
          const result = await entityStore.customerServiceWorkspace.sendManualImageReply({
            shopId,
            conversationId,
            file: item.file,
            idempotencyKey: `human-cs-image:${item.id}`,
          });
          if (!result?.ok) throw new Error(t("messageAttachments.sendUnknown"));
        }
        if (mounted.current) attachments.remove(item.id);
      }
      completed = true;
      if (mounted.current)
        showToast(
          translatedLanguage
            ? t("messageTranslation.sentTranslated", {
                language: languageLabel(translatedLanguage, i18n.language),
              })
            : t("ecommerce.customerServiceWorkspace.manualReplySent"),
          "success",
        );
      return { complete: true, textSent };
    } catch (failure) {
      if (mounted.current) {
        const unknown = (failure as { code?: string }).code === "IDEMPOTENCY_STATUS_UNKNOWN";
        setError(
          unknown
            ? t("messageAttachments.sendUnknown")
            : failure instanceof Error
              ? failure.message
              : String(failure),
        );
      }
      return {
        complete: false,
        textSent,
        error: failure instanceof Error ? failure.message : String(failure),
      };
    } finally {
      inFlight.current = false;
      if (mounted.current) {
        setSending(false);
        if (
          refresh &&
          translationIdentity(entityStore.currentUser) === identity &&
          entityStore.customerServiceWorkspace.selectedConversationShopId === shopId &&
          entityStore.customerServiceWorkspace.selectedConversationId === conversationId
        ) {
          void entityStore.customerServiceWorkspace.fetchConversationMessages(i18n.language);
          // Keep this conversation and its failed drafts visible for retry.
          if (completed) void entityStore.customerServiceWorkspace.fetchConversations();
        }
      }
    }
  }

  return (
    <div className="cs-manual-reply-form">
      {error ? (
        <TkAlert tone="danger" title={t("ecommerce.customerServiceWorkspace.manualReplyFailed")}>
          {error}
        </TkAlert>
      ) : null}
      {videoProgress ? (
        <TkText as="p" tone="muted" size="supporting" role="status">
          {videoProgress.phase === "uploading"
            ? t("messageAttachments.videoUploading", { percent: videoProgress.percent })
            : t("messageAttachments.videoSending")}
        </TkText>
      ) : null}
      <MessageAttachmentPreviews
        items={attachments.items}
        onRemove={attachments.remove}
        disabled={disabled}
      />
      <MessageTranslationPreview controller={translation} />
      <TkComposer
        data-tutorial-id="cs-manual-reply"
        value={entityStore.customerServiceWorkspace.manualReplyDraft}
        onValueChange={(value) => entityStore.customerServiceWorkspace.setManualReplyDraft(value)}
        onSubmit={() => void submit()}
        submitLabel={t("ecommerce.customerServiceWorkspace.manualReplySend")}
        submittingLabel={t("common.loading")}
        placeholder={t("ecommerce.customerServiceWorkspace.manualReplyPlaceholder")}
        submitDisabled={
          !entityStore.customerServiceWorkspace.manualReplyDraft.trim() && !attachments.items.length
        }
        disabled={translation.locked}
        submitting={sendBusy || translation.pending}
        textareaRef={textareaRef}
        textareaProps={{ rows: 1, onPaste: attachments.onPaste }}
        secondaryActions={
          <TkButton
            variant="secondary"
            size="sm"
            loading={translation.pending}
            disabled={
              disabled ||
              !entityStore.currentUser ||
              !entityStore.customerServiceWorkspace.manualReplyDraft.trim()
            }
            onClick={() => {
              setError(null);
              void translation.generate({ autoSend: true });
            }}
          >
            {t("messageTranslation.button")}
          </TkButton>
        }
        tools={
          <>
            <MessageEmojiButton
              textareaRef={textareaRef}
              onValueChange={(value) =>
                entityStore.customerServiceWorkspace.setManualReplyDraft(value)
              }
              disabled={disabled}
            />
            <TkButton
              size="sm"
              variant="ghost"
              disabled={disabled}
              onClick={() => fileInput.current?.click()}
            >
              {t("messageAttachments.addMedia")}
            </TkButton>
          </>
        }
      />
      <input
        ref={fileInput}
        className="message-attachment-file-input"
        type="file"
        accept={REPLY_FILE_ACCEPT}
        multiple
        disabled={disabled}
        onChange={(event) => {
          void attachments.addFiles(event.currentTarget.files);
          event.currentTarget.value = "";
        }}
      />
    </div>
  );
});
