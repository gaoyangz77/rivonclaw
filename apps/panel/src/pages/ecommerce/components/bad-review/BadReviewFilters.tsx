import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import {
  TkChoiceSelect,
  TkField,
  TkFilterBar,
} from "../../../../components/design-system/index.js";
import { filterBarLabels } from "../../../../lib/pattern-labels.js";
import {
  BAD_REVIEW_HANDLING_STATUSES,
  type BadReviewHandlingStatus,
} from "../../../../lib/bad-review.js";
import { useEntityStore } from "../../../../store/EntityStoreProvider.js";
import type { AffiliateAnalyticsShop } from "../../affiliate-analytics-scope.js";
import {
  badReviewReplyLabel,
  badReviewSourceLabel,
  badReviewStatusLabel,
} from "../../bad-review-labels.js";
import { MAX_ORDER_SEARCH_IDS } from "../../../../lib/order-search.js";
import { AffiliateShopScopeControl } from "../AffiliateShopScopeControl.js";
import { OrderSearchField } from "../OrderSearchField.js";

const PREFIX = "ecommerce.badReview.filters";
const RATINGS = [1, 2, 3, 4, 5];
/** Nothing ends a follow-up by itself, so the page must be able to find the forgotten ones. */
const STALE_DAYS = [3, 7, 14, 30];

/** The list's filter bar (README 6.20): order search, shop, rating and status; the rest under "more filters". */
export const BadReviewFilters = observer(function BadReviewFilters() {
  const { t } = useTranslation();
  const entityStore = useEntityStore();
  const badReview = entityStore.ecommerceBadReview;

  // Plain DTOs projected during render; MST shop nodes never reach the scope control's state.
  const shops: AffiliateAnalyticsShop[] = entityStore.shops.map((shop) => ({
    id: shop.id,
    shopName: shop.shopName,
    alias: shop.alias,
    region: shop.region,
  }));
  const selectedShopIds = badReview.allShops ? shops.map((shop) => shop.id) : [...badReview.shopIds];

  const labels = filterBarLabels(t);
  // A set filter behind "more filters" is counted on the toggle, so it is never out of sight.
  const moreActive = [
    badReview.replyState,
    badReview.source,
    badReview.inProgressOverDays,
    badReview.reviewFrom || null,
    badReview.reviewTo || null,
  ].filter((value) => value != null).length;

  return (
    <TkFilterBar
      data-tutorial-id="bad-review-filters"
      label={labels.label}
      search={
        <OrderSearchField
          label={t(`${PREFIX}.orderSearch`)}
          placeholder={t(`${PREFIX}.orderSearchPlaceholder`)}
          error={
            badReview.orderSearchTooMany
              ? t(`${PREFIX}.orderSearchTooMany`, { max: MAX_ORDER_SEARCH_IDS })
              : undefined
          }
          draft={badReview.orderSearchDraft}
          onDraftChange={(value) => badReview.setOrderSearchDraft(value)}
          onSearch={() => badReview.applyOrderSearch()}
        />
      }
      filters={[
        <AffiliateShopScopeControl
          key="shops"
          shops={shops}
          selected={selectedShopIds}
          showRegion={false}
          label={t(`${PREFIX}.shops`)}
          onChange={(next) => badReview.setShopScope(next, shops.length)}
        />,
        <TkChoiceSelect
          key="rating"
          width="sm"
          label={t(`${PREFIX}.rating`)}
          value={badReview.rating == null ? "" : String(badReview.rating)}
          options={[
            { value: "", label: t(`${PREFIX}.allRatings`) },
            ...RATINGS.map((rating) => ({
              value: String(rating),
              label: t(`${PREFIX}.ratingValue`, { count: rating }),
            })),
          ]}
          onChange={(value) => badReview.setRating(value ? Number(value) : null)}
        />,
        <TkChoiceSelect
          key="status"
          width="sm"
          label={t(`${PREFIX}.status`)}
          value={badReview.handlingStatus ?? ""}
          options={[
            { value: "", label: t(`${PREFIX}.allStatuses`) },
            ...BAD_REVIEW_HANDLING_STATUSES.map((status) => ({
              value: status,
              label: badReviewStatusLabel(t, status),
            })),
          ]}
          onChange={(value) =>
            badReview.setHandlingStatus(value ? (value as BadReviewHandlingStatus) : null)
          }
        />,
      ]}
      moreFilters={{
        label: labels.more,
        activeCount: moreActive,
        content: (
          <>
            <TkChoiceSelect
              width="sm"
              label={t(`${PREFIX}.reply`)}
              value={badReview.replyState ?? ""}
              options={[
                { value: "", label: t(`${PREFIX}.allReplies`) },
                ...Object.values(GQL.ProductReviewReplyState).map((replyState) => ({
                  value: replyState,
                  label: badReviewReplyLabel(t, replyState),
                })),
              ]}
              onChange={(value) =>
                badReview.setReplyState(value ? (value as GQL.ProductReviewReplyState) : null)
              }
            />
            <TkChoiceSelect
              width="sm"
              label={t(`${PREFIX}.source`)}
              value={badReview.source ?? ""}
              options={[
                { value: "", label: t(`${PREFIX}.allSources`) },
                ...Object.values(GQL.ProductReviewSource).map((source) => ({
                  value: source,
                  label: badReviewSourceLabel(t, source),
                })),
              ]}
              onChange={(value) =>
                badReview.setSource(value ? (value as GQL.ProductReviewSource) : null)
              }
            />
            <TkChoiceSelect
              width="sm"
              label={t(`${PREFIX}.stale`)}
              value={badReview.inProgressOverDays == null ? "" : String(badReview.inProgressOverDays)}
              options={[
                { value: "", label: t(`${PREFIX}.staleAny`) },
                ...STALE_DAYS.map((days) => ({
                  value: String(days),
                  label: t(`${PREFIX}.staleDays`, { count: days }),
                })),
              ]}
              onChange={(value) => badReview.setInProgressOverDays(value ? Number(value) : null)}
            />
            <TkField
              type="date"
              width="sm"
              label={t(`${PREFIX}.reviewFrom`)}
              value={badReview.reviewFrom}
              onChange={(event) => badReview.setReviewFrom(event.target.value)}
            />
            <TkField
              type="date"
              width="sm"
              label={t(`${PREFIX}.reviewTo`)}
              value={badReview.reviewTo}
              onChange={(event) => badReview.setReviewTo(event.target.value)}
            />
          </>
        ),
      }}
      refresh={{
        label: labels.refresh,
        loading: badReview.loading,
        onClick: () => badReview.fetchReviews().catch(() => {}),
      }}
    />
  );
});
