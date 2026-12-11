import type { GQL } from "@rivonclaw/core";
import { useTranslation } from "react-i18next";
import { observer } from "mobx-react-lite";
import { useEntityStore } from "../../../store/EntityStoreProvider.js";
import { normalizeLanguageCode } from "../../../i18n/meta.js";
import {
  TkButton,
  TkChartDonut,
  TkChartShareList,
  TkEmptyState,
  TkMetric,
  TkPanel,
  TkPanelBody,
  TkPanelHeader,
  TkStatGrid,
  TkText,
  TkTooltip,
} from "../../../components/design-system/index.js";
import { formatLocalizedDateTime } from "../../../lib/format-datetime.js";
import "./CreatorPerformanceInsights.css";

type Share = GQL.AffiliateCreatorPerformanceShare;
const PREFIX = "ecommerce.affiliateWorkspace.creatorPerformance";

export const CreatorPerformanceInsights = observer(function CreatorPerformanceInsights({
  details,
  market,
}: {
  details: GQL.AffiliateCreatorPerformanceDetails | null | undefined;
  market?: string;
}) {
  const { t, i18n } = useTranslation();
  const store = useEntityStore();
  const locale = normalizeLanguageCode(i18n.resolvedLanguage ?? i18n.language);
  const text = (key: string) => t(`${PREFIX}.${key}`);
  const percent = (value: number) =>
    new Intl.NumberFormat(i18n.language, {
      style: "percent",
      maximumFractionDigits: 2,
    }).format(value);
  const count = (value: number | null | undefined) =>
    value == null
      ? null
      : new Intl.NumberFormat(i18n.language, { maximumFractionDigits: 0 }).format(value);
  const money = (value: GQL.AffiliateCreatorPerformanceDetailMoney | null | undefined) => {
    if (!value) return null;
    const format = (amount: number) =>
      new Intl.NumberFormat(i18n.language, {
        style: "currency",
        currency: value.currency,
        maximumFractionDigits: 2,
      }).format(amount);
    if (value.amount != null) return format(value.amount);
    if (value.minimumAmount != null && value.maximumAmount != null) {
      return `${format(value.minimumAmount)} – ${format(value.maximumAmount)}`;
    }
    if (value.minimumAmount != null) return `≥ ${format(value.minimumAmount)}`;
    if (value.maximumAmount != null) return `≤ ${format(value.maximumAmount)}`;
    return null;
  };
  const label = (key: string) => {
    const normalized = key.toUpperCase().replace(/_GMV$/, "");
    const labels: Record<string, string> = {
      VIDEO: "video",
      LIVE: "live",
      SHOWCASE: "showcase",
      PRODUCT_CARD: "showcase",
      MALE: "male",
      FEMALE: "female",
      OTHER: "other",
      UNKNOWN: "unknown",
      "-1": "other",
    };
    return labels[normalized] ? text(labels[normalized]) : key;
  };
  const card = (title: string, items: Share[], kind: "donut" | "bars", category = false) => (
    <TkPanel
      as="section"
      padding="none"
      className="creator-performance-chart"
      aria-label={text(title)}
    >
      <TkPanelHeader title={text(title)} />
      <TkPanelBody>
        {items.length ? (
          <ShareChart
            items={items.map((item) => ({
              ...item,
              label:
                category && item.key !== "-1"
                  ? ((market ? store.productCategoryName(locale, market, item.key) : null) ??
                    t(`${PREFIX}.categoryId`, { id: item.key }))
                  : label(item.key),
              tooltip: category ? item.key : undefined,
            }))}
            kind={kind}
            title={text(title)}
            formatPercent={percent}
          />
        ) : (
          <TkText as="p" tone="muted" size="supporting">
            {text("unavailable")}
          </TkText>
        )}
      </TkPanelBody>
    </TkPanel>
  );
  const metrics = (title: string, rows: Array<[string, string | null]>) => (
    <TkPanel as="section" padding="none" aria-label={text(title)}>
      <TkPanelHeader title={text(title)} />
      <TkPanelBody>
        <TkStatGrid minItemWidth="xs">
          {rows.map(([key, value]) => (
            <TkMetric key={key} label={text(key)} value={value ?? "—"} />
          ))}
        </TkStatGrid>
      </TkPanelBody>
    </TkPanel>
  );
  if (!details) {
    return (
      <div className="creator-performance-insights">
        <TkEmptyState title={text("noDetails")} />
      </div>
    );
  }
  return (
    <div className="creator-performance-insights">
      <div className="creator-performance-caption">
        <TkText tone="muted" size="supporting">
          {text("snapshot")}
        </TkText>
        <TkText as="time" tone="muted" size="supporting" dateTime={details.observedAt}>
          {formatLocalizedDateTime(details.observedAt, i18n.language)}
        </TkText>
      </div>
      <div className="creator-performance-sales">
        {card("channelGmv", details.contentGmvDistribution, "donut")}
        {card("categoryGmv", details.categoryGmvDistribution, "donut", true)}
      </div>
      <div className="creator-performance-audience">
        {card(
          "followerAge",
          [...details.followerAge].sort((a, b) => parseInt(a.key) - parseInt(b.key)),
          "bars",
        )}
        {card("followerGender", details.followerGender, "donut")}
        {card(
          "followerLocation",
          [...details.followerLocation].sort((a, b) => b.share - a.share),
          "bars",
        )}
      </div>
      <TkText as="p" tone="muted" size="supporting">
        {text("shareNote")}
      </TkText>
      <div className="creator-performance-activity">
        {metrics("collaboration", [
          ["promotedProducts", count(details.promotedProductCount)],
          ["brands", count(details.brandCollaborationCount)],
          [
            "commission",
            details.averageCommissionRate == null ? null : percent(details.averageCommissionRate),
          ],
          ["buyerGmv", money(details.averageGmvPerBuyer)],
          ["productPrice", money(details.productOriginalPriceRange)],
        ])}
        {metrics("videoPerformance", [
          ["gpm", money(details.videoGpm)],
          [
            "engagement",
            details.videoEngagementRate == null ? null : percent(details.videoEngagementRate),
          ],
          ["likes", count(details.averageVideoLikeCount)],
          ["comments", count(details.averageVideoCommentCount)],
          ["shares", count(details.averageVideoShareCount)],
        ])}
        {metrics("livePerformance", [
          ["gpm", money(details.liveGpm)],
          [
            "engagement",
            details.liveEngagementRate == null ? null : percent(details.liveEngagementRate),
          ],
          ["views", count(details.averageLiveViewCount)],
          ["likes", count(details.averageLiveLikeCount)],
          ["comments", count(details.averageLiveCommentCount)],
          ["shares", count(details.averageLiveShareCount)],
        ])}
      </div>
    </div>
  );
});

function ShareChart({
  items,
  kind,
  title,
  formatPercent,
}: {
  items: Array<Share & { label: string; tooltip?: string }>;
  kind: "donut" | "bars";
  title: string;
  formatPercent: (value: number) => string;
}) {
  const segments = items.map((item) => ({
    key: item.key,
    share: item.share,
    valueText: formatPercent(item.share),
    label: item.tooltip ? (
      <TkTooltip
        label={`${item.label} (${item.tooltip})`}
        trigger={(props) => (
          <TkButton {...props} variant="ghost" size="sm">
            {item.label}
          </TkButton>
        )}
      />
    ) : (
      item.label
    ),
  }));
  return (
    <div className={`creator-performance-share-chart creator-performance-share-chart-${kind}`}>
      {kind === "donut" ? (
        <TkChartDonut
          segments={segments}
          label={title}
          summary={items.map((item) => `${item.label}: ${formatPercent(item.share)}`).join(", ")}
        />
      ) : null}
      <TkChartShareList segments={segments} bars={kind === "bars"} />
    </div>
  );
}
