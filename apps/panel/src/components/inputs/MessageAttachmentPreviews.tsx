import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import type { MessageAttachmentDraft } from "../../hooks/useMessageAttachmentDrafts.js";
import { TkButton, TkCluster, TkFileRow } from "../design-system/index.js";
import { MediaGallery, MediaPreview } from "../media/MediaGallery.js";
import "./MessageAttachmentPreviews.css";

export function MessageAttachmentPreviews<T>({
  items,
  onRemove,
  disabled,
  extra,
}: {
  items: readonly MessageAttachmentDraft<T>[];
  onRemove: (id: string) => void;
  disabled?: boolean;
  extra?: (item: MessageAttachmentDraft<T>) => ReactNode;
}) {
  const { t } = useTranslation();
  if (!items.length) return null;
  return (
    <MediaGallery>
      <TkCluster aria-label={t("messageAttachments.pending")}>
        {items.map((item) => (
          <TkFileRow
            key={item.id}
            variant="tile"
            leading={
              item.previewUrl ? (
                <MediaPreview
                  item={{
                    kind: item.kind,
                    src: item.previewUrl,
                    alt: item.file.name,
                    downloadName: item.file.name,
                  }}
                >
                  {item.kind === "video" ? (
                    <video
                      src={item.previewUrl}
                      aria-label={item.file.name}
                      muted
                      preload="metadata"
                    />
                  ) : (
                    <img src={item.previewUrl} alt={item.file.name} />
                  )}
                </MediaPreview>
              ) : null
            }
            actions={
              <>
                {extra?.(item)}
                <TkButton
                  variant="ghost"
                  size="sm"
                  disabled={disabled}
                  aria-label={`${t("common.remove")} ${item.file.name}`}
                  onClick={() => onRemove(item.id)}
                >
                  {t("common.remove")}
                </TkButton>
              </>
            }
          >
            <span>
              {item.file.name} · {Math.ceil(item.file.size / 1024)} KB
            </span>
            {item.status === "uploading" ? (
              <span role="status">{t("messageAttachments.uploading")}</span>
            ) : null}
            {item.error ? <span role="alert">{item.error}</span> : null}
          </TkFileRow>
        ))}
      </TkCluster>
    </MediaGallery>
  );
}
