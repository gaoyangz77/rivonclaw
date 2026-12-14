import { resolveWebMediaSrc } from "../../../lib/tk-media-url.js";
import { useState } from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import type { GQL } from "@rivonclaw/core";
import { TkMediaThumb } from "../../../components/design-system/index.js";
import { usePrivacyMode } from "../../../components/design-system/Privacy.js";
import { MediaGallery, MediaPreview } from "../../../components/media/MediaGallery.js";

type EvidenceImage = Pick<GQL.EcomImage, "url" | "width" | "height">;
type EvidenceVideo = Pick<
  GQL.EcomReturnRecordVideo,
  "url" | "coverUrl" | "durationMillis" | "width" | "height"
>;

function formatDuration(durationMillis: number | null | undefined): string | null {
  if (!durationMillis || durationMillis < 0) return null;
  const totalSeconds = Math.round(durationMillis / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  return `${minutes}:${seconds}`;
}

function Placeholder({ label }: { label: string }) {
  return (
    <TkMediaThumb placeholder role="img" aria-label={label}>
      <span aria-hidden="true">?</span>
    </TkMediaThumb>
  );
}

const EvidenceImageThumb = observer(function EvidenceImageThumb({
  image,
  label,
}: {
  image: EvidenceImage;
  label: string;
}) {
  const [failed, setFailed] = useState(false);
  const privacyMode = usePrivacyMode();
  const unavailable = useUnavailableLabel();
  if (!image.url || failed || privacyMode) return <Placeholder label={unavailable} />;
  const src = resolveWebMediaSrc(image.url);
  return (
    <MediaPreview item={{ kind: "image", src, alt: label, sensitive: true }}>
      <TkMediaThumb>
        <img alt={label} loading="lazy" onError={() => setFailed(true)} src={src} />
      </TkMediaThumb>
    </MediaPreview>
  );
});

const EvidenceVideoThumb = observer(function EvidenceVideoThumb({
  video,
  label,
}: {
  video: EvidenceVideo;
  label: string;
}) {
  const [coverFailed, setCoverFailed] = useState(false);
  const privacyMode = usePrivacyMode();
  const unavailable = useUnavailableLabel();
  const duration = formatDuration(video.durationMillis);
  if (!video.url || privacyMode) return <Placeholder label={unavailable} />;
  const poster = video.coverUrl ? resolveWebMediaSrc(video.coverUrl) : undefined;
  return (
    <MediaPreview
      item={{
        kind: "video",
        src: video.url,
        poster,
        alt: duration ? `${label} (${duration})` : label,
        sensitive: true,
      }}
    >
      <TkMediaThumb duration={duration ?? undefined}>
        {poster && !coverFailed && (
          <img alt="" loading="lazy" onError={() => setCoverFailed(true)} src={poster} />
        )}
      </TkMediaThumb>
    </MediaPreview>
  );
});

function useUnavailableLabel(): string {
  const { t } = useTranslation();
  return t("ecommerce.customerServiceWorkspace.returnRecordEvidenceUnavailable");
}

/**
 * Buyer evidence (photos and videos) attached to one return record; renders nothing without any.
 * A thumbnail opens the shared media viewer over the page (README 6.39), never a new tab.
 */
export const ReturnRecordEvidence = observer(function ReturnRecordEvidence({
  images,
  videos,
}: {
  images?: ReadonlyArray<EvidenceImage | null> | null;
  videos?: ReadonlyArray<EvidenceVideo | null> | null;
}) {
  const { t } = useTranslation();
  const imageItems = (images ?? []).filter((image): image is EvidenceImage => image != null);
  const videoItems = (videos ?? []).filter((video): video is EvidenceVideo => video != null);
  if (imageItems.length === 0 && videoItems.length === 0) return null;
  const imageLabel = t("ecommerce.customerServiceWorkspace.returnRecordEvidenceImage");
  const videoLabel = t("ecommerce.customerServiceWorkspace.returnRecordEvidenceVideo");
  return (
    // One record's evidence is one gallery: the viewer opens over the page and switches between them.
    <MediaGallery>
      <span className="cs-order-evidence">
        {imageItems.map((image, index) => (
          <EvidenceImageThumb image={image} key={`image:${index}`} label={imageLabel} />
        ))}
        {videoItems.map((video, index) => (
          <EvidenceVideoThumb key={`video:${index}`} label={videoLabel} video={video} />
        ))}
      </span>
    </MediaGallery>
  );
});
