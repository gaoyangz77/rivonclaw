import { useTranslation } from "react-i18next";
import { Download, Eye } from "lucide-react";
import { classifyChatFile, TkButton, TkHoverTip } from "../../../components/design-system/index.js";
import { formatBytes } from "../agent-chat-format.js";

export interface FileCardProps {
  path: string;
  name: string;
  sizeBytes: number | null;
  onPreview: (path: string, name: string) => void;
  onDownload: (path: string, name: string) => void;
}

/** One workspace file a message or tool produced, with file-type badge and preview/download actions. */
export function FileCard({ path, name, sizeBytes, onPreview, onDownload }: FileCardProps) {
  const { t } = useTranslation();
  const size = formatBytes(sizeBytes);
  const { ext, tone } = classifyChatFile(name);
  return (
    <div className="agent-chat-file tk-v1-chat-file-card">
      <span className={`tk-v1-chat-file-badge tone-${tone}`} aria-hidden="true">
        {ext}
      </span>
      <TkHoverTip className="agent-chat-file-name tk-v1-chat-file-name" label={path}>
        {name}
      </TkHoverTip>
      {size && <span className="tk-v1-chat-file-size">{size}</span>}
      <span className="agent-chat-file-actions">
        <TkButton
          size="sm"
          variant="ghost"
          className="tk-v1-chat-file-action-primary"
          leadingIcon={<Eye size={13} aria-hidden="true" />}
          onClick={() => onPreview(path, name)}
        >
          {t("agentChat.file.preview")}
        </TkButton>
        <TkButton
          size="sm"
          variant="ghost"
          className="tk-v1-chat-file-action-secondary"
          leadingIcon={<Download size={13} aria-hidden="true" />}
          onClick={() => onDownload(path, name)}
        >
          {t("agentChat.file.download")}
        </TkButton>
      </span>
    </div>
  );
}
