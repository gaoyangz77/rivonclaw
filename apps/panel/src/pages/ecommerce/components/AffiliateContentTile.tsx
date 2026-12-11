import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import { TkMediaTile, type TkMediaTileSize } from "../../../components/design-system/index.js";
import {
  formatLocalizedDate,
  formatLocalizedTime,
  formatShortDateTime,
} from "../../../lib/format-datetime.js";
import { formatContentCount, isLiveContent } from "../affiliate-sample-content.js";

/**
 * One posted video or LIVE as a Design System media tile. A video opens its TikTok page when TikTok
 * gave an address and is a plain, non-interactive tile when it did not; a LIVE never has a link.
 * A content of unknown format is treated as a video.
 */
export function AffiliateContentTile({
  content,
  size,
}: {
  content: GQL.AffiliateSampleContent;
  size: TkMediaTileSize;
}) {
  const { t, i18n } = useTranslation();
  const locale = i18n.language;
  const createdAt = content.contentCreatedAt;
  const when = formatShortDateTime(createdAt, locale);
  const metric =
    content.viewCount == null ? undefined : formatContentCount(content.viewCount, locale);

  if (isLiveContent(content)) {
    return (
      <TkMediaTile
        kind="live"
        size={size}
        label={t("ecommerce.affiliateWorkspace.sampleContent.liveLabel", { date: when })}
        badge={t("ecommerce.affiliateWorkspace.sampleContent.live")}
        primary={formatLocalizedDate(createdAt, locale, { month: "short", day: "numeric" })}
        secondary={formatLocalizedTime(createdAt, locale)}
        metric={metric}
        note={t("ecommerce.affiliateWorkspace.sampleContent.liveNoLink")}
      />
    );
  }
  return (
    <TkMediaTile
      kind="video"
      size={size}
      label={t("ecommerce.affiliateWorkspace.sampleContent.videoLabel", { date: when })}
      href={content.tiktokUrl}
      cover={content.coverImageUrl}
      metric={metric}
      openLabel={t("ecommerce.affiliateWorkspace.sampleContent.openInTiktok")}
    />
  );
}
