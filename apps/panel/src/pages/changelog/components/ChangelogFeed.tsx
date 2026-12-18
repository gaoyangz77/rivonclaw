import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import {
  TkBadge,
  TkCountPill,
  TkItemList,
  TkItemListGroup,
  TkItemListRow,
  TkText,
  type TkBadgeTone,
} from "../../../components/design-system/index.js";
import { formatLocalizedDate } from "../../../lib/format-datetime.js";
import {
  CHANGELOG_AREA_LABEL_KEY,
  groupChangelogByDay,
  isUnseen,
  type ChangelogItem,
} from "../../../lib/changelog.js";

const KIND_TONE: Record<GQL.ChangelogEntryKind, TkBadgeTone> = {
  [GQL.ChangelogEntryKind.Feature]: "success",
  [GQL.ChangelogEntryKind.Improvement]: "info",
  [GQL.ChangelogEntryKind.Fix]: "neutral",
};

/**
 * The entries, grouped under the day they went live. `seenBefore` is what the browser had seen when
 * the page opened: newer entries carry "New", and a day's heading counts them.
 */
export function ChangelogFeed({
  items,
  seenBefore,
}: {
  items: readonly ChangelogItem[];
  seenBefore: string | null;
}) {
  const { t, i18n } = useTranslation();
  return (
    <>
      {groupChangelogByDay(items).map((day) => {
        const unseen = day.items.filter((item) => isUnseen(item.releasedAt, seenBefore)).length;
        return (
          <TkItemListGroup
            key={day.day}
            title={formatLocalizedDate(day.releasedAt, i18n.language, { month: "long", day: "numeric" })}
            aside={formatLocalizedDate(day.releasedAt, i18n.language, { weekday: "long" })}
            trailing={
              unseen > 0 ? (
                <>
                  <TkCountPill count={unseen} tone="accent" />
                  <TkText tone="muted" size="supporting">
                    {t("changelog.dayUnread")}
                  </TkText>
                </>
              ) : undefined
            }
          >
            <TkItemList divided measure>
              {day.items.map((item) => (
                <TkItemListRow
                  key={item.id}
                  title={item.title}
                  description={item.body}
                  badges={
                    <>
                      <TkBadge tone={KIND_TONE[item.kind]}>{t(`changelog.kind.${item.kind}`)}</TkBadge>
                      <TkText tone="muted" size="supporting">
                        {t(CHANGELOG_AREA_LABEL_KEY[item.area])}
                      </TkText>
                      {isUnseen(item.releasedAt, seenBefore) ? (
                        <TkBadge tone="accent" dot>
                          {t("changelog.badgeNew")}
                        </TkBadge>
                      ) : null}
                      {item.reportedByViewer ? (
                        <TkBadge tone="warning">{t("changelog.badgeReported")}</TkBadge>
                      ) : null}
                    </>
                  }
                />
              ))}
            </TkItemList>
          </TkItemListGroup>
        );
      })}
    </>
  );
}
