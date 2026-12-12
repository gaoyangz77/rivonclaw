import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import { cloudRestPath } from "@rivonclaw/core/api-contract";
import { getHost } from "../../../host/index.js";
import {
  TkButton,
  TkPrivate,
  tkMediaFitClass,
  usePrivacyMode,
} from "../../../components/design-system/index.js";
import { MediaPreview } from "../../../components/media/MediaGallery.js";

/** Formats the browser draws itself; anything else (HTML, SVG) is never embedded in the application document. */
const RASTER_IMAGE_TYPES = ["image/png", "image/jpeg", "image/gif", "image/webp", "image/avif"];
const PLAYABLE_VIDEO_TYPES = ["video/mp4", "video/webm", "video/quicktime"];

/** Signed attachment routes are read only after user interaction, never via raw Provider URLs. */
/** i18n key of an attachment's type label (image, sticker, video or file). */
export function affiliateAttachmentTypeLabelKey(
  part: Pick<GQL.AffiliateHistoryPart, "mimeType" | "providerType">,
): string {
  const mimeType = part.mimeType?.toLowerCase() ?? "";
  const kind =
    part.providerType === "EMOTICONS"
      ? "emoticon"
      : mimeType.startsWith("image/") || part.providerType === "IMAGE"
        ? "image"
        : mimeType.startsWith("video/")
          ? "video"
          : "attachment";
  return `ecommerce.affiliateWorkspace.messageCards.${kind}`;
}

export function AffiliateMessageAttachmentCard({
  part,
  creatorRelationshipId,
}: {
  part: GQL.AffiliateHistoryPart;
  creatorRelationshipId: string;
}) {
  const { t } = useTranslation();
  const privacyMode = usePrivacyMode();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [preview, setPreview] = useState<{ url: string; kind: "image" | "video" } | null>(null);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview.url);
    },
    [preview],
  );
  const mimeType = part.mimeType?.toLowerCase() ?? "";
  const isImage = mimeType.startsWith("image/");
  const isVideo = mimeType.startsWith("video/");
  const isMedia = isImage || isVideo;
  const prefix = "ecommerce.affiliateWorkspace.messageCards.";
  const typeLabel = t(affiliateAttachmentTypeLabelKey(part));
  async function open() {
    const attachmentRef = part.attachmentRef;
    const fileName = part.fileName ?? "attachment";
    if (!attachmentRef || loading || (isMedia && privacyMode)) return;
    setLoading(true);
    setError(false);
    try {
      const response = await getHost().cloud.fetch(
        cloudRestPath("/api/ecommerce/affiliate/read-message-attachment"),
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-Creator-Relationship-Id": creatorRelationshipId,
            "X-Affiliate-Read-Mode": "DOWNLOAD",
          },
          body: JSON.stringify({ attachmentRef }),
        },
      );
      if (!response.ok) throw new Error(`Attachment ${response.status}`);
      const blob = await response.blob();
      if (!mounted.current) return;
      const blobType = blob.type.toLowerCase();
      const url = URL.createObjectURL(blob);
      if (isImage && RASTER_IMAGE_TYPES.includes(blobType)) setPreview({ url, kind: "image" });
      else if (isVideo && PLAYABLE_VIDEO_TYPES.includes(blobType))
        setPreview({ url, kind: "video" });
      else {
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = fileName;
        anchor.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
      }
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }
  const openLabel = isImage ? "viewImage" : isVideo ? "viewVideo" : "download";
  return (
    <div className="affiliate-message-attachment-card">
      <strong>{typeLabel}</strong>
      {!isMedia && part.fileName ? <TkPrivate>{part.fileName}</TkPrivate> : null}
      {part.caption ? <TkPrivate>{part.caption}</TkPrivate> : null}
      {preview && !privacyMode ? (
        <>
          {/* A click opens the conversation's shared viewer: full size, zoom, and the other pictures. */}
          <MediaPreview
            className="affiliate-message-media-preview"
            item={{
              kind: preview.kind,
              src: preview.url,
              alt: typeLabel,
              downloadName: part.fileName ?? undefined,
              sensitive: true,
            }}
          >
            {preview.kind === "image" ? (
              <img className={`${tkMediaFitClass} affiliate-message-image-preview`} src={preview.url} alt={typeLabel} />
            ) : (
              <video
                className={`${tkMediaFitClass} affiliate-message-image-preview`}
                src={preview.url}
                aria-label={typeLabel}
                muted
                playsInline
                preload="metadata"
              />
            )}
          </MediaPreview>
          <TkButton
            variant="link"
            size="sm"
            className="affiliate-inline-link-button"
            onClick={() => setPreview(null)}
          >
            {t("common.close")}
          </TkButton>
        </>
      ) : part.attachmentRef ? (
        <TkButton
          type="button"
          variant="secondary"
          size="sm"
          disabled={loading || (isMedia && privacyMode)}
          onClick={() => void open()}
        >
          {loading ? t("common.loading") : t(`${prefix}${openLabel}`)}
        </TkButton>
      ) : (
        <span>{t(`${prefix}unavailable`)}</span>
      )}
      {error ? <span role="alert">{t(`${prefix}mediaFailed`)}</span> : null}
    </div>
  );
}
