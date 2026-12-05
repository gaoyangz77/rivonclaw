import { useState } from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import {
  TkChoiceSelect,
  TkField,
  TkFilterBar,
  TkSegmented,
} from "../../../../components/design-system/index.js";
import { filterBarLabels } from "../../../../lib/pattern-labels.js";
import {
  AFTER_SALE_KINDS,
  AFTER_SALE_SELLER_ACTIONS,
  AFTER_SALE_STATUSES,
} from "../../../../lib/after-sale.js";
import { useEntityStore } from "../../../../store/EntityStoreProvider.js";
import {
  AFTER_SALE_MAX_WINDOW_DAYS,
  type AfterSaleView,
} from "../../../../store/models/EcommerceAfterSaleModel.js";
import {
  afterSaleKindLabel,
  afterSaleSellerActionLabel,
  afterSaleStatusLabel,
} from "../../after-sale-labels.js";
import type { AffiliateAnalyticsShop } from "../../affiliate-analytics-scope.js";
import { MAX_ORDER_SEARCH_IDS } from "../../../../lib/order-search.js";
import { AffiliateShopScopeControl } from "../AffiliateShopScopeControl.js";
import { OrderSearchField } from "../OrderSearchField.js";

/** "" is "every value"; the model keeps a list so the query can take several. */
function singleValue(values: readonly string[]): string {
  return values[0] ?? "";
}

/**
 * The list's filter bar (README 6.20): the order search, then the view, the shop scope and the
 * request type; in the ALL view the seller action, status and dates sit under "more filters".
 */
export const AfterSaleFilters = observer(function AfterSaleFilters() {
  const { t } = useTranslation();
  const entityStore = useEntityStore();
  const afterSale = entityStore.ecommerceAfterSale;
  // Whether "more filters" is open is a UI flag only; the filters themselves live in the store.
  const [moreOpen, setMoreOpen] = useState(false);

  // Plain DTOs projected during render; MST shop nodes never reach the scope control's state.
  const shops: AffiliateAnalyticsShop[] = entityStore.shops.map((shop) => ({
    id: shop.id,
    shopName: shop.shopName,
    alias: shop.alias,
    region: shop.region,
  }));
  const selectedShopIds = afterSale.allShops
    ? shops.map((shop) => shop.id)
    : [...afterSale.shopIds];
  const windowIssue = afterSale.windowIssue;
  // An order search drops the window, so its dates are shown but cannot be edited.
  const anyDate = afterSale.view === "ALL" && !afterSale.windowApplies;
  const choices = (all: string, values: readonly string[], labelOf: (value: string) => string) => [
    { value: "", label: all },
    ...values.map((value) => ({ value, label: labelOf(value) })),
  ];

  // The extra filters exist only in the ALL view; a set one is counted on the toggle so it is
  // never out of sight, and a date problem opens them so its error shows.
  const moreActive =
    (afterSale.sellerActions.length > 0 ? 1 : 0) + (afterSale.statuses.length > 0 ? 1 : 0);
  const labels = filterBarLabels(t);

  return (
    <TkFilterBar
      data-tutorial-id="after-sale-filters"
      label={labels.label}
      search={
        <OrderSearchField
          label={t("ecommerce.afterSale.filters.orderSearch")}
          placeholder={t("ecommerce.afterSale.filters.orderSearchPlaceholder")}
          error={
            afterSale.orderSearchTooMany
              ? t("ecommerce.afterSale.filters.orderSearchTooMany", { max: MAX_ORDER_SEARCH_IDS })
              : undefined
          }
          draft={afterSale.orderSearchDraft}
          onDraftChange={(value) => afterSale.setOrderSearchDraft(value)}
          onSearch={() => afterSale.applyOrderSearch()}
        />
      }
      filters={[
        <div key="view" className="tk-v1-field">
          <span className="tk-v1-label">{t("ecommerce.afterSale.viewLabel")}</span>
          <TkSegmented
            label={t("ecommerce.afterSale.viewLabel")}
            items={[
              { id: "TO_REVIEW", label: t("ecommerce.afterSale.views.toReview") },
              { id: "ALL", label: t("ecommerce.afterSale.views.all") },
            ]}
            value={afterSale.view}
            onChange={(view) => afterSale.setView(view as AfterSaleView)}
          />
        </div>,
        <AffiliateShopScopeControl
          key="shops"
          shops={shops}
          selected={selectedShopIds}
          showRegion={false}
          label={t("ecommerce.afterSale.filters.shops")}
          onChange={(next) => afterSale.setShopScope(next, shops.length)}
        />,
        <TkChoiceSelect
          key="kinds"
          width="sm"
          label={t("ecommerce.afterSale.filters.kinds")}
          value={singleValue(afterSale.kinds)}
          options={choices(t("ecommerce.afterSale.filters.allKinds"), AFTER_SALE_KINDS, (kind) =>
            afterSaleKindLabel(t, kind),
          )}
          onChange={(kind) => afterSale.setKinds(kind ? [kind] : [])}
        />,
      ]}
      moreFilters={
        afterSale.view === "ALL"
          ? {
              label: labels.more,
              activeCount: moreActive,
              open: moreOpen || Boolean(windowIssue),
              onOpenChange: setMoreOpen,
              content: (
                <>
                  <TkChoiceSelect
                    width="md"
                    label={t("ecommerce.afterSale.filters.sellerActions")}
                    value={singleValue(afterSale.sellerActions)}
                    options={choices(
                      t("ecommerce.afterSale.filters.allSellerActions"),
                      AFTER_SALE_SELLER_ACTIONS,
                      (action) => afterSaleSellerActionLabel(t, action),
                    )}
                    onChange={(action) => afterSale.setSellerActions(action ? [action] : [])}
                  />
                  <TkChoiceSelect
                    width="md"
                    label={t("ecommerce.afterSale.filters.statuses")}
                    value={singleValue(afterSale.statuses)}
                    options={choices(
                      t("ecommerce.afterSale.filters.allStatuses"),
                      AFTER_SALE_STATUSES,
                      (status) => afterSaleStatusLabel(t, status),
                    )}
                    searchable
                    searchPlaceholder={t("ecommerce.afterSale.filters.search")}
                    onChange={(status) => afterSale.setStatuses(status ? [status] : [])}
                  />
                  <TkField
                    type="date"
                    width="sm"
                    label={t("ecommerce.afterSale.filters.createdFrom")}
                    value={afterSale.windowFrom}
                    max={afterSale.windowTo || undefined}
                    disabled={anyDate}
                    onChange={(event) =>
                      afterSale.setWindow(event.target.value, afterSale.windowTo)
                    }
                  />
                  <TkField
                    type="date"
                    width="sm"
                    label={t("ecommerce.afterSale.filters.createdTo")}
                    value={afterSale.windowTo}
                    min={afterSale.windowFrom || undefined}
                    disabled={anyDate}
                    hint={anyDate ? t("ecommerce.afterSale.filters.orderSearchAnyDate") : undefined}
                    error={
                      windowIssue
                        ? t(`ecommerce.afterSale.windowIssue.${windowIssue}`, {
                            days: AFTER_SALE_MAX_WINDOW_DAYS,
                          })
                        : undefined
                    }
                    onChange={(event) =>
                      afterSale.setWindow(afterSale.windowFrom, event.target.value)
                    }
                  />
                </>
              ),
            }
          : undefined
      }
      refresh={{
        label: labels.refresh,
        loading: afterSale.loading,
        onClick: () => afterSale.fetchRequests().catch(() => {}),
      }}
    />
  );
});
