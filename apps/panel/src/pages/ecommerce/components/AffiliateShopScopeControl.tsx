import { useState } from "react";
import { useTranslation } from "react-i18next";

import {
  TkButton,
  TkCheckbox,
  TkChoiceSelect,
  TkField,
  TkPanel,
  TkPanelBody,
  TkPopover,
} from "../../../components/design-system/index.js";
import { shopDisplayLabel, shopSelectSearchTerms } from "../../../lib/shop-display.js";
import "./AffiliateShopScopeControl.css";
import type { AffiliateAnalyticsShop } from "../affiliate-analytics-scope.js";

/**
 * The region every selected shop belongs to, or "" (all regions) when the selection is empty,
 * spans regions, or names a shop this control does not offer.
 */
function regionOfSelection(shops: AffiliateAnalyticsShop[], selected: string[]): string {
  const selectedShops = shops.filter((shop) => selected.includes(shop.id));
  if (selectedShops.length === 0 || selectedShops.length !== selected.length) return "";
  const regions = new Set(selectedShops.map((shop) => shop.region ?? ""));
  return regions.size === 1 ? [...regions][0] : "";
}

/**
 * Region, then shops: picking a region selects its shops and narrows the shop list to that
 * region, where single shops can be unticked without leaving the region.
 */
export function AffiliateShopScopeControl({
  shops,
  selected,
  onChange,
  showRegion = true,
  label,
}: {
  shops: AffiliateAnalyticsShop[];
  selected: string[];
  onChange: (next: string[], region?: string) => void;
  showRegion?: boolean;
  label?: string;
}) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [shopSearch, setShopSearch] = useState("");
  const regions = [...new Set(shops.map((shop) => shop.region).filter(Boolean) as string[])].sort();
  const shopsInRegion = (region: string) =>
    region ? shops.filter((shop) => shop.region === region) : shops;
  // The region is the control's own choice: unticking shops inside it keeps it. A selection set
  // from outside that leaves the region (a reset, a restored filter) falls back to the region the
  // selection itself spans.
  const [pickedRegion, setPickedRegion] = useState(() => regionOfSelection(shops, selected));
  const pickedRegionShopIds = new Set(shopsInRegion(pickedRegion).map((shop) => shop.id));
  const scopeRegion = !showRegion
    ? ""
    : (pickedRegion === "" || regions.includes(pickedRegion)) &&
        selected.every((shopId) => pickedRegionShopIds.has(shopId))
      ? pickedRegion
      : regionOfSelection(shops, selected);
  // Adopt the fallback, so a later untick inside "all regions" never snaps back to a stale pick.
  if (showRegion && scopeRegion !== pickedRegion) setPickedRegion(scopeRegion);
  const regionShops = shopsInRegion(scopeRegion);
  const normalizedShopSearch = shopSearch.trim().toLocaleLowerCase();
  const visibleShops = normalizedShopSearch
    ? regionShops.filter((shop) =>
        shopSelectSearchTerms(shop, shop.id).some((term) =>
          term.toLocaleLowerCase().includes(normalizedShopSearch),
        ),
      )
    : regionShops;
  const toggle = (shopId: string) =>
    onChange(
      selected.includes(shopId) ? selected.filter((id) => id !== shopId) : [...selected, shopId],
    );
  // The bulk button acts on the shops the list currently shows (the region, narrowed by the
  // search), so a seller can clear everything and then pick a few, or take just the matches.
  const visibleShopIds = new Set(visibleShops.map((shop) => shop.id));
  const allVisibleSelected =
    visibleShops.length > 0 && visibleShops.every((shop) => selected.includes(shop.id));
  const toggleVisible = () =>
    onChange(
      allVisibleSelected
        ? selected.filter((id) => !visibleShopIds.has(id))
        : regionShops
            .filter((shop) => selected.includes(shop.id) || visibleShopIds.has(shop.id))
            .map((shop) => shop.id),
    );
  const options = [
    { value: "", label: t("ecommerce.affiliateAnalytics.allRegions") },
    ...regions.map((region) => ({ value: region, label: region })),
  ];
  const pickerLabel =
    label ?? t("ecommerce.affiliateAnalytics.selectedShops", { count: selected.length });
  return (
    <div className="affiliate-scope-controls">
      {showRegion && (
        <TkChoiceSelect
          width="sm"
          label={t("ecommerce.affiliateAnalytics.region")}
          value={scopeRegion}
          options={options}
          onChange={(region) => {
            setPickedRegion(region);
            onChange(
              shopsInRegion(region).map((shop) => shop.id),
              region,
            );
          }}
        />
      )}
      <div className="affiliate-shop-scope-field">
        {label && <span className="tk-v1-label">{label}</span>}
        <TkPopover
          label={pickerLabel}
          open={open}
          onOpenChange={setOpen}
          className="affiliate-shop-scope-popover"
          trigger={(triggerProps) => (
            <TkButton {...triggerProps} variant="secondary" aria-label={pickerLabel}>
              {t("ecommerce.affiliateAnalytics.selectedShops", { count: selected.length })}
            </TkButton>
          )}
        >
          <TkField
            type="search"
            value={shopSearch}
            onChange={(event) => setShopSearch(event.target.value)}
            placeholder={t("common.searchShops")}
            label={t("common.searchShops")}
            hideLabel
          />
          <TkButton
            variant="ghost"
            size="sm"
            disabled={visibleShops.length === 0}
            onClick={toggleVisible}
          >
            {allVisibleSelected
              ? t("ecommerce.affiliateAnalytics.deselectAll")
              : t("ecommerce.affiliateAnalytics.selectAll")}
          </TkButton>
          <TkPanel variant="subtle" padding="none">
            <TkPanelBody scroll className="affiliate-shop-scope-list">
              {visibleShops.map((shop) => {
                const display = shopDisplayLabel(shop, shop.id);
                return (
                  <TkCheckbox
                    key={shop.id}
                    label={display.text}
                    labelSensitive={display.sensitive}
                    description={shop.region ?? undefined}
                    checked={selected.includes(shop.id)}
                    onChange={() => toggle(shop.id)}
                  />
                );
              })}
            </TkPanelBody>
          </TkPanel>
        </TkPopover>
      </div>
    </div>
  );
}
