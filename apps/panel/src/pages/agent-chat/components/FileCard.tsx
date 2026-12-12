import { useTranslation } from "react-i18next";
import { TkButton, TkFileRow } from "../../../components/design-system/index.js";
import { formatBytes } from "../agent-chat-format.js";

export interface FileCardProps {
  path: string;
  name: string;
  sizeBytes: number | null;
  onPreview: (path: string, name: string) => void;
  onDownload: (path: string, name: string) => void;
}

/** One workspace file a message or tool produced, with the two things to do with it. Primitives only. */
export function FileCard({ path, name, sizeBytes, onPreview, onDownload }: FileCardProps) {
  const { t } = useTranslation();
  const size = formatBytes(sizeBytes);
  return (
    <TkFileRow
      name={name}
      nameTitle={path}
      meta={size || undefined}
      actions={
        <>
          <TkButton size="sm" variant="ghost" onClick={() => onPreview(path, name)}>
            {t("agentChat.file.preview")}
          </TkButton>
          <TkButton size="sm" variant="ghost" onClick={() => onDownload(path, name)}>
            {t("agentChat.file.download")}
          </TkButton>
        </>
      }
    />
  );
}
