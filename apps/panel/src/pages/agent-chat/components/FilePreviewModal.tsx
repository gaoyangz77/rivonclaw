import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  TkAlert,
  TkButton,
  TkEmbedFrame,
  TkLoadingState,
  TkModal,
  TkModalBody,
  TkModalFooter,
  TkProse,
  TkTableFrame,
  TkTabs,
  TkText,
} from "../../../components/design-system/index.js";
import { WorkspaceFileUnavailableError } from "../../../api/workspace-file-unavailable.js";
import { MarkdownMessage } from "../../../components/markdown/MarkdownMessage.js";
import { MediaPreview } from "../../../components/media/MediaGallery.js";
import { MAX_PREVIEW_ROWS, type PreviewContent, type PreviewSheet } from "../agent-chat-preview.js";
import { useAgentChatController } from "../AgentChatProvider.js";

type State =
  | { status: "loading" }
  | { status: "unavailable" }
  | { status: "failed"; message: string }
  | { status: "ready"; content: PreviewContent };

function SheetTable({ sheet }: { sheet: PreviewSheet }) {
  const { t } = useTranslation();
  const [head, ...body] = sheet.rows;
  return (
    <div>
      <TkTableFrame compact nowrap>
        <table>
          {head && (
            <thead>
              <tr>
                {head.map((cell, column) => (
                  <th key={column}>{cell}</th>
                ))}
              </tr>
            </thead>
          )}
          <tbody>
            {body.map((row, index) => (
              <tr key={index}>
                {row.map((cell, column) => (
                  <td key={column}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </TkTableFrame>
      {sheet.truncated && (
        <TkText as="p" size="supporting" tone="muted" className="agent-chat-preview-note">
          {t("agentChat.preview.truncated", { count: MAX_PREVIEW_ROWS })}
        </TkText>
      )}
    </div>
  );
}

function PreviewBody({
  name,
  content,
  onDownload,
}: {
  name: string;
  content: PreviewContent;
  onDownload: () => void;
}) {
  const { t } = useTranslation();
  const [sheetIndex, setSheetIndex] = useState(0);
  switch (content.kind) {
    case "image":
      return (
        <MediaPreview item={{ kind: "image", src: content.url, alt: name, onDownload }}>
          <img className="agent-chat-preview-image" src={content.url} alt={name} />
        </MediaPreview>
      );
    case "pdf":
      return <TkEmbedFrame src={content.url} title={name} />;
    case "markdown":
      return (
        <TkProse>
          <MarkdownMessage text={content.text} />
        </TkProse>
      );
    case "text":
    case "json":
      return (
        <TkText as="pre" mono size="supporting" preserveBreaks>
          {content.text}
        </TkText>
      );
    case "table": {
      const sheet = content.sheets[Math.min(sheetIndex, content.sheets.length - 1)];
      return (
        <>
          {content.sheets.length > 1 && (
            <TkTabs
              label={t("agentChat.preview.sheets")}
              value={String(sheetIndex)}
              onChange={(value) => setSheetIndex(Number(value))}
              items={content.sheets.map((item, index) => ({ id: String(index), label: item.name }))}
              scrollable
            />
          )}
          {sheet && <SheetTable sheet={sheet} />}
        </>
      );
    }
    case "download":
      return (
        <TkAlert tone="info">
          {content.reason === "too-large"
            ? t("agentChat.preview.tooLarge")
            : t("agentChat.preview.unsupported")}
        </TkAlert>
      );
  }
}

/** The window a file opens in: what the file is decides how it is drawn; the download is always there. */
export function FilePreviewModal({
  file,
  onClose,
}: {
  file: { sessionId: string; path: string; name: string } | null;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const controller = useAgentChatController();
  const [state, setState] = useState<State>({ status: "loading" });
  const path = file?.path ?? null;
  const sessionId = file?.sessionId ?? null;

  useEffect(() => {
    if (!path || !sessionId) return;
    let current = true;
    setState({ status: "loading" });
    controller
      .preview(sessionId, path)
      .then((loaded) => current && setState({ status: "ready", content: loaded.content }))
      .catch((error: unknown) => {
        if (!current) return;
        if (error instanceof WorkspaceFileUnavailableError) setState({ status: "unavailable" });
        else
          setState({
            status: "failed",
            message: error instanceof Error ? error.message : String(error),
          });
      });
    return () => {
      current = false;
    };
  }, [controller, sessionId, path]);

  return (
    <TkModal
      isOpen={file !== null}
      onClose={onClose}
      title={file?.name ?? ""}
      size="xl"
      padding="none"
    >
      <TkModalBody className="agent-chat-preview">
        {state.status === "loading" && (
          <TkLoadingState size="inline" label={t("agentChat.preview.loading")} />
        )}
        {state.status === "unavailable" && (
          <TkAlert tone="warning" title={t("agentChat.preview.unavailableTitle")}>
            {t("agentChat.preview.unavailable")}
          </TkAlert>
        )}
        {state.status === "failed" && (
          <TkAlert tone="danger" title={t("agentChat.preview.failed")}>
            {state.message}
          </TkAlert>
        )}
        {state.status === "ready" && file && (
          <PreviewBody
            name={file.name}
            content={state.content}
            onDownload={() => void controller.download(file.sessionId, file.path, file.name)}
          />
        )}
      </TkModalBody>
      {file && (
        <TkModalFooter
          primary={
            <TkButton
              variant="primary"
              onClick={() => void controller.download(file.sessionId, file.path, file.name)}
            >
              {t("agentChat.file.download")}
            </TkButton>
          }
        />
      )}
    </TkModal>
  );
}
