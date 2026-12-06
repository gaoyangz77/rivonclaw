import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import { useTranslation } from "react-i18next";
import {
  TkButton,
  TkCheckbox,
  TkCluster,
  TkField,
  TkPopover,
  TkText,
} from "../../../components/design-system/index.js";
import { shopDisplayLabel, shopSelectSearchTerms } from "../../../lib/shop-display.js";
import { SPS_LIVE_SHOP_LIMIT, type SpsScopeShop } from "../sps-analytics.js";

/**
 * The shop-scope filter of shop analytics: a field in the page's filter bar whose control opens a
 * popover with a search, "select visible" / "clear", and one checkbox per live shop (at most
 * {@link SPS_LIVE_SHOP_LIMIT} chosen).
 */
export function SpsShopScopeControl({
  shops,
  selectedIds,
  onChange,
}: {
  shops: SpsScopeShop[];
  selectedIds: string[];
  onChange: (shopIds: string[]) => void;
}) {
  const { t } = useTranslation();
  const labelId = useId();
  const triggerId = useId();
  const supportId = useId();
  const [search, setSearch] = useState("");
  const normalizedSearch = search.trim().toLocaleLowerCase();
  const visibleShops = normalizedSearch
    ? shops.filter((shop) =>
        shopSelectSearchTerms(shop, shop.id).some((term) =>
          term.toLocaleLowerCase().includes(normalizedSearch),
        ),
      )
    : shops;
  const selected = new Set(selectedIds);
  const selectionRequired = shops.length > 0 && selectedIds.length === 0;
  const selectedSummary = t("shopAnalytics.scope.selected", {
    selected: selectedIds.length,
    total: shops.length,
  });

  const toggleShop = (shopId: string) => {
    if (selected.has(shopId)) {
      onChange(selectedIds.filter((id) => id !== shopId));
      return;
    }
    if (selectedIds.length >= SPS_LIVE_SHOP_LIMIT) return;
    onChange([...selectedIds, shopId]);
  };

  return (
    <div className="tk-v1-field" data-tutorial-id="analytics-shop-scope">
      <span id={labelId} className="tk-v1-label">
        {t("shopAnalytics.scope.title")}
      </span>
      <TkPopover
        label={t("shopAnalytics.scope.title")}
        trigger={(props) => (
          <TkButton
            {...props}
            id={triggerId}
            aria-labelledby={`${labelId} ${triggerId}`}
            aria-describedby={supportId}
          >
            {selectedSummary}
            <ChevronDown size={15} strokeWidth={1.75} aria-hidden="true" />
          </TkButton>
        )}
      >
        <div className="tk-v1-popover-body">
          <TkField
            type="search"
            label={t("common.searchShops")}
            hideLabel
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={t("common.searchShops")}
          />
          <TkCluster justify="between">
            <TkButton
              variant="ghost"
              size="sm"
              onClick={() =>
                onChange(visibleShops.slice(0, SPS_LIVE_SHOP_LIMIT).map((shop) => shop.id))
              }
              disabled={visibleShops.length === 0}
            >
              {t("shopAnalytics.scope.selectVisible", { max: SPS_LIVE_SHOP_LIMIT })}
            </TkButton>
            <TkButton
              variant="ghost"
              size="sm"
              onClick={() => onChange([])}
              disabled={!selectedIds.length}
            >
              {t("shopAnalytics.scope.clear")}
            </TkButton>
          </TkCluster>
          <div className="sps-shop-picker-list">
            {visibleShops.length ? (
              visibleShops.map((shop) => {
                const label = shopDisplayLabel(shop, shop.id);
                const checked = selected.has(shop.id);
                return (
                  <TkCheckbox
                    key={shop.id}
                    label={label.text}
                    labelSensitive={label.sensitive}
                    checked={checked}
                    disabled={!checked && selectedIds.length >= SPS_LIVE_SHOP_LIMIT}
                    onChange={() => toggleShop(shop.id)}
                  />
                );
              })
            ) : (
              <TkText as="p" tone="muted" size="supporting">
                {t("shopAnalytics.scope.noMatches")}
              </TkText>
            )}
          </div>
        </div>
      </TkPopover>
      <div id={supportId} className="tk-v1-field-support">
        {selectionRequired
          ? t("shopAnalytics.scope.selectionRequired", {
              total: shops.length,
              max: SPS_LIVE_SHOP_LIMIT,
            })
          : t("shopAnalytics.scope.market")}
      </div>
    </div>
  );
}
