import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import {
  TkBadge,
  TkCheckbox,
  TkEmptyState,
  TkInteractiveTableRow,
  TkLoadingState,
  TkPagination,
  TkPanelBody,
  TkPanelFooter,
  TkPrivate,
  TkTableFrame,
  TkText,
  tkTextClass,
} from "../../../../components/design-system/index.js";
import {
  paginationLabels,
  paginationPageSizeLabels,
  paginationSummary,
} from "../../../../lib/pattern-labels.js";
import { canBulkSendReview, wholeDaysBetween } from "../../../../lib/bad-review.js";
import { shopDisplayLabel } from "../../../../lib/shop-display.js";
import { useEntityStore } from "../../../../store/EntityStoreProvider.js";
import {
  BAD_REVIEW_PAGE_SIZES,
  type BadReviewRowNode,
} from "../../../../store/models/EcommerceBadReviewModel.js";
import {
  badReviewAiProgressLabel,
  badReviewReplyLabel,
  badReviewSourceLabel,
  badReviewStatusLabel,
} from "../../bad-review-labels.js";
import { formatCompactDateTime } from "../../customer-service-order-utils.js";
import { useNow } from "../../hooks/useNow.js";
import { AfterSaleCopyValue } from "../after-sale/AfterSaleCopyValue.js";
import { BadReviewActions } from "./BadReviewActions.js";

const PREFIX = "ecommerce.badReview";
const HEADERS = [
  "shop",
  "order",
  "rating",
  "review",
  "reviewTime",
  "source",
  "status",
  "ai",
  "actions",
];

const BadReviewRow = observer(function BadReviewRow({
  review,
  shopAlias,
  nowMs,
  busy,
  selected,
  onToggle,
  onOpen,
  onStart,
  onOpenConversation,
}: {
  review: BadReviewRowNode;
  shopAlias: string | null;
  nowMs: number;
  busy: boolean;
  selected: boolean;
  onToggle: (reviewId: string) => void;
  onOpen: (reviewId: string) => void;
  onStart: (shopId: string, reviewId: string) => void;
  onOpenConversation: (orderId: string) => void;
}) {
  const { t } = useTranslation();
  const inProgress = review.handlingStatus === GQL.ProductReviewHandlingStatus.InProgress;
  const id = review.id;
  const shop = shopDisplayLabel({ id: review.shopId, alias: shopAlias, shopName: review.shopName });
  return (
    <TkInteractiveTableRow onActivate={() => onOpen(id)} aria-label={t(`${PREFIX}.detail.title`)}>
      <td className="tk-v1-table-cell-shrink">
        {canBulkSendReview(review) ? (
          <TkCheckbox
            label={t(`${PREFIX}.bulk.selectRow`, { order: review.orderId })}
            hideLabel
            checked={selected}
            onChange={() => onToggle(id)}
          />
        ) : null}
      </td>
      <td className="bad-review-shop-cell">
        {shop.sensitive ? (
          <TkPrivate className={tkTextClass({ truncate: true })} title={shop.text}>
            {shop.text}
          </TkPrivate>
        ) : (
          <TkText truncate title={shop.text}>
            {shop.text}
          </TkText>
        )}
      </td>
      <td className="bad-review-order-cell">
        {review.orderId ? (
          <AfterSaleCopyValue value={review.orderId} label={t(`${PREFIX}.columns.order`)} />
        ) : (
          "-"
        )}
      </td>
      <td>{review.rating ?? "-"}</td>
      <td className="bad-review-content-cell">
        <TkPrivate
          className={tkTextClass({ truncate: true })}
          title={review.content || review.title || t(`${PREFIX}.detail.noContent`)}
        >
          {review.content || review.title || t(`${PREFIX}.detail.noContent`)}
        </TkPrivate>
      </td>
      <td>{review.reviewTime ? formatCompactDateTime(review.reviewTime) : "-"}</td>
      <td>{badReviewSourceLabel(t, review.source)}</td>
      <td>
        <span className="bad-review-status-cell">
          <TkBadge tone={inProgress ? "warning" : "neutral"}>
            {badReviewStatusLabel(t, review.handlingStatus)}
          </TkBadge>
          {inProgress && review.replyState ? (
            <TkBadge
              tone={
                review.replyState === GQL.ProductReviewReplyState.AwaitingSeller
                  ? "danger"
                  : "neutral"
              }
            >
              {badReviewReplyLabel(t, review.replyState)}
            </TkBadge>
          ) : null}
          {inProgress && review.handlingChangedAt ? (
            <TkText tone="muted" size="supporting">
              {t(`${PREFIX}.inProgressAge`, {
                count: wholeDaysBetween(review.handlingChangedAt, nowMs),
              })}
            </TkText>
          ) : null}
        </span>
      </td>
      <td>{badReviewAiProgressLabel(t, review)}</td>
      <td className="tk-v1-table-cell-end">
        <BadReviewActions
          review={review}
          busy={busy}
          onStart={onStart}
          onOpenConversation={onOpenConversation}
        />
      </td>
    </TkInteractiveTableRow>
  );
});

export const BadReviewTable = observer(function BadReviewTable({
  onStart,
  onOpenConversation,
}: {
  onStart: (shopId: string, reviewId: string) => void;
  onOpenConversation: (orderId: string) => void;
}) {
  const { t } = useTranslation();
  const entityStore = useEntityStore();
  const badReview = entityStore.ecommerceBadReview;
  const nowMs = useNow();

  // Every state sits in the panel body, the same place on every list page (README 6.19).
  if (badReview.loading && !badReview.loaded) {
    return (
      <TkPanelBody>
        <TkLoadingState label={t("common.loading")} />
      </TkPanelBody>
    );
  }
  if (badReview.loaded && badReview.rows.length === 0) {
    return (
      <TkPanelBody>
        <TkEmptyState title={t(`${PREFIX}.empty.title`)} description={t(`${PREFIX}.empty.body`)} />
      </TkPanelBody>
    );
  }

  const selectableCount = badReview.bulkSelectableIds.length;
  const aliasByShopId = new Map(entityStore.shops.map((shop) => [shop.id, shop.alias ?? null]));
  return (
    <>
      <TkTableFrame variant="embedded" nowrap>
        <table className="bad-review-table">
          <thead>
            <tr>
              <th className="tk-v1-table-cell-shrink">
                {selectableCount > 0 ? (
                  <TkCheckbox
                    label={t(`${PREFIX}.bulk.selectPage`)}
                    hideLabel
                    checked={badReview.bulkSelectedIds.length === selectableCount}
                    indeterminate={
                      badReview.bulkSelectedIds.length > 0 &&
                      badReview.bulkSelectedIds.length < selectableCount
                    }
                    onChange={() => badReview.toggleBulkSelectionOfPage()}
                  />
                ) : null}
              </th>
              {HEADERS.map((header) => (
                <th
                  key={header}
                  className={header === "actions" ? "tk-v1-table-cell-end" : undefined}
                >
                  {t(`${PREFIX}.columns.${header}`)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {badReview.rows.map((review) => (
              <BadReviewRow
                key={review.id}
                review={review}
                shopAlias={aliasByShopId.get(review.shopId) ?? null}
                nowMs={nowMs}
                busy={badReview.busyReviewIds.includes(review.id)}
                selected={badReview.bulkSelectedIds.includes(review.id)}
                onToggle={(reviewId) => badReview.toggleBulkSelection(reviewId)}
                onOpen={(reviewId) => badReview.selectReview(reviewId)}
                onStart={onStart}
                onOpenConversation={onOpenConversation}
              />
            ))}
          </tbody>
        </table>
      </TkTableFrame>
      <TkPanelFooter>
        <TkPagination
          {...paginationLabels(t)}
          summary={paginationSummary(t, {
            page: badReview.page,
            pageSize: badReview.pageSize,
            shown: badReview.rows.length,
            total: badReview.totalCount,
          })}
          page={badReview.page}
          pageCount={badReview.pageCount}
          loading={badReview.loading}
          onPageChange={(page) => badReview.setPage(page)}
          pageSize={{
            ...paginationPageSizeLabels(t),
            value: badReview.pageSize,
            options: BAD_REVIEW_PAGE_SIZES,
            onChange: (size) => badReview.setPageSize(size),
          }}
        />
      </TkPanelFooter>
    </>
  );
});
