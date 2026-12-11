import { useTranslation } from "react-i18next";
import { Video } from "lucide-react";
import { GQL } from "@rivonclaw/core";
import {
  TkAlert,
  TkBadge,
  TkButton,
  TkEmptyState,
  TkMediaGrid,
  TkPrivate,
  TkText,
} from "../../../components/design-system/index.js";
import { LoadingSpinner } from "../../../components/LoadingSpinner.js";
import { AFFILIATE_RELATIONSHIP_CONTENTS_QUERY } from "../../../api/shops-queries.js";
import { formatShortDateTime } from "../../../lib/format-datetime.js";
import type { ShopDisplayLabel } from "../../../lib/shop-display.js";
import {
  SAMPLE_CONTENT_PAGE_SIZE,
  formatContentCount,
  mergeContentPages,
  newestContentLookupAt,
} from "../affiliate-sample-content.js";
import { useAffiliateLoadedQuery } from "../hooks/useAffiliateLoadedQuery.js";
import { AffiliateContentTile } from "./AffiliateContentTile.js";
import "./AffiliateSampleContent.css";

/**
 * The "Posts" tab body: every video and LIVE this creator posted for the viewer's shops, newest first,
 * for the shop scope the dialog is in. It is mounted only while its tab is open, so nothing is read
 * before the seller asks for it.
 */
export function AffiliateCreatorContentsPanel({
  creatorRelationshipId,
  scopeShopId,
  scopeKey,
  shopLabelFor,
}: {
  creatorRelationshipId: string;
  /** The dialog's shop scope; empty for all shops. */
  scopeShopId: string;
  scopeKey: string;
  shopLabelFor: (shopId: string) => ShopDisplayLabel;
}) {
  const { t, i18n } = useTranslation();
  const locale = i18n.language;
  const query = useAffiliateLoadedQuery<
    GQL.AffiliateSampleContent,
    GQL.AffiliateRelationshipContentPage,
    GQL.AffiliateRelationshipContentPageInput,
    "affiliateRelationshipContents"
  >(AFFILIATE_RELATIONSHIP_CONTENTS_QUERY, {
    field: "affiliateRelationshipContents",
    input: {
      creatorRelationshipId,
      shopId: scopeShopId || null,
      limit: SAMPLE_CONTENT_PAGE_SIZE,
    },
    queryKey: `${scopeKey}:contents`,
    enabled: true,
    rowKey: (content) => content.id,
    mergePages: mergeContentPages,
  });
  const page = query.data?.affiliateRelationshipContents;
  const items = page?.items ?? [];
  const asOf = newestContentLookupAt(items);
  const productTitle = (content: GQL.AffiliateSampleContent): string | null =>
    page?.productSummaries.find(
      (entry) => entry.shopId === content.shopId && entry.product.productId === content.productId,
    )?.product.title ?? null;

  return (
    <div className="affiliate-contents-panel">
      {query.error ? (
        <TkAlert
          tone="danger"
          role="alert"
          title={t("common.error", { defaultValue: "Unable to load data" })}
          actions={
            <TkButton variant="secondary" size="sm" onClick={() => void query.refetch()}>
              {t("common.retry", { defaultValue: "Retry" })}
            </TkButton>
          }
        >
          {query.error instanceof Error ? query.error.message : String(query.error)}
        </TkAlert>
      ) : null}
      {query.loading && items.length === 0 ? <LoadingSpinner variant="inline" /> : null}
      {!query.loading && !query.error && items.length === 0 ? (
        <TkEmptyState
          headingLevel={3}
          icon={<Video size={20} strokeWidth={1.75} aria-hidden="true" />}
          title={t("ecommerce.affiliateWorkspace.sampleContent.emptyTitle")}
          description={t("ecommerce.affiliateWorkspace.sampleContent.tabEmptyBody")}
        />
      ) : null}
      {items.length > 0 ? (
        <>
          <div className="affiliate-contents-panel-head">
            <TkText as="p" tone="secondary" size="supporting">
              {t("ecommerce.affiliateWorkspace.sampleContent.tabDescription")}
            </TkText>
            {asOf ? (
              <TkText as="p" tone="muted" size="supporting">
                {t("ecommerce.affiliateWorkspace.sampleContent.dataAsOf", {
                  time: formatShortDateTime(asOf, locale),
                })}
              </TkText>
            ) : null}
          </div>
          <TkMediaGrid
            size="grid"
            label={t("ecommerce.affiliateWorkspace.relationshipPanelContents")}
          >
            {items.map((content) => {
              const shopLabel = shopLabelFor(content.shopId);
              const title = productTitle(content);
              return (
                <div className="affiliate-contents-cell" key={content.id}>
                  <AffiliateContentTile content={content} size="grid" />
                  <div className="affiliate-contents-caption">
                    <TkText as="div" size="supporting">
                      {formatShortDateTime(content.contentCreatedAt, locale)}
                    </TkText>
                    <TkBadge tone="neutral">
                      <TkPrivate sensitive={shopLabel.sensitive}>{shopLabel.text}</TkPrivate>
                    </TkBadge>
                    {title ? (
                      <TkPrivate as="div" className="affiliate-contents-product-wrap" title={title}>
                        <TkText as="div" size="supporting" truncate>
                          {title}
                        </TkText>
                      </TkPrivate>
                    ) : null}
                    <TkText as="div" tone="muted" size="supporting">
                      {t("ecommerce.affiliateWorkspace.sampleContent.stats", {
                        views: formatContentCount(content.viewCount, locale),
                        likes: formatContentCount(content.likeCount, locale),
                        orders: formatContentCount(content.paidOrderCount, locale),
                      })}
                    </TkText>
                  </div>
                </div>
              );
            })}
          </TkMediaGrid>
          {page?.hasMore ? (
            <div className="affiliate-contents-more">
              <TkButton
                variant="secondary"
                disabled={query.loading}
                onClick={() => void query.loadMore()}
              >
                {query.loading
                  ? t("common.loading")
                  : t("ecommerce.affiliateWorkspace.workbench.loadMore")}
              </TkButton>
            </div>
          ) : null}
        </>
      ) : null}
    </div>
  );
}
