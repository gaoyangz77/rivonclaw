import { useState } from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import {
  TkAlert,
  TkButton,
  TkCheckbox,
  TkChoiceCards,
  TkDisclosure,
  TkField,
  TkFormGroup,
  TkFormStack,
  TkOptionGrid,
  TkPanel,
  TkPanelBody,
  TkText,
} from "../../../components/design-system/index.js";
import { formatShopRegionLabel } from "../../../lib/ecommerce-labels.js";
import { shopDisplayLabel, shopSelectSearchTerms } from "../../../lib/shop-display.js";
import {
  SHOP_REGIONS,
  clearShopScopeSelection,
  grantEveryShopScopeRegion,
  groupShopIdsByRegion,
  isGrantableShopRegion,
  isShopScopeDraftSaveable,
  scopeShopsFrom,
  shopScopeRegionState,
  toggleShopScopeRegion,
  toggleShopScopeShop,
  withShopScopeMode,
  type BusinessDeveloperShopScopeDraft,
  type ScopeShopDisplay,
  type ShopScopeMode,
} from "../../../lib/affiliate-bd-shop-scope.js";
import { useEntityStore } from "../../../store/EntityStoreProvider.js";
import "./AffiliateBusinessDeveloperShopScopeEditor.css";

/** Below this many shops the search box is noise. */
const SEARCH_MIN_SHOPS = 8;

/**
 * Edits which shops a business developer may serve (ADR-110).
 *
 * The first choice is explicit — all shops, or specific regions/shops — because
 * "nothing ticked" used to mean "everything" and was easy to misread. Under
 * "specific", a ticked REGION is a dynamic grant (shops connected later are
 * included) while ticked SHOPS are a static grant; the editor never treats the
 * two as interchangeable.
 *
 * The draft holds primitives only. The shop list is projected out of the entity
 * store during render, so a store refresh can never leave this component
 * holding a dead MST node.
 */
export const AffiliateBusinessDeveloperShopScopeEditor = observer(
  function AffiliateBusinessDeveloperShopScopeEditor({
    value,
    onChange,
    allHint,
    specificHint,
  }: {
    value: BusinessDeveloperShopScopeDraft;
    onChange: (next: BusinessDeveloperShopScopeDraft) => void;
    /**
     * Who the scope belongs to is only named in the two choice hints, so the
     * region admin editor (ADR-112) swaps those and reuses everything else.
     * Both default to the business developer wording.
     */
    allHint?: string;
    specificHint?: string;
  }) {
    const { t } = useTranslation();
    const entityStore = useEntityStore();
    const [search, setSearch] = useState("");
    const shops = scopeShopsFrom(entityStore.shops);
    const shopById = new Map(shops.map((shop) => [shop.id, shop]));
    const groups = groupShopIdsByRegion(shops);
    const regionsWithoutShops = SHOP_REGIONS.filter(
      (region) => !groups.some((group) => group.region === region),
    );
    const specific = value.shopScopeMode === "SPECIFIC";
    const query = search.trim().toLocaleLowerCase();
    const matchesSearch = (shop: ScopeShopDisplay) =>
      !query ||
      shopSelectSearchTerms(shop, shop.id).some((term) => term.toLocaleLowerCase().includes(query));
    const visibleGroups = groups
      .map((group) => ({
        ...group,
        visibleShopIds: group.shopIds.filter((shopId) => matchesSearch(shopById.get(shopId)!)),
      }))
      .filter((group) => !query || group.visibleShopIds.length > 0);
    const selectedEmptyRegionCount = regionsWithoutShops.filter((region) =>
      value.regions.includes(region),
    ).length;

    const modes: Array<{ id: ShopScopeMode; label: string; hint: string }> = [
      {
        id: "ALL",
        label: t("ecommerce.affiliateTeam.shopScopeAll"),
        hint: allHint ?? t("ecommerce.affiliateTeam.shopScopeAllHint"),
      },
      {
        id: "SPECIFIC",
        label: t("ecommerce.affiliateTeam.shopScopeSpecific"),
        hint: specificHint ?? t("ecommerce.affiliateTeam.shopScopeSpecificHint"),
      },
    ];

    return (
      <fieldset className="affiliate-bd-scope">
        <legend>{t("ecommerce.affiliateTeam.shopScopeLabel")}</legend>
        <TkChoiceCards
          label={t("ecommerce.affiliateTeam.shopScopeLabel")}
          value={value.shopScopeMode}
          onChange={(mode) => onChange(withShopScopeMode(value, mode))}
          options={modes.map((mode) => ({
            value: mode.id,
            title: mode.label,
            description: mode.hint,
          }))}
        />
        {specific && (
          <>
            <div className="affiliate-bd-scope-toolbar">
              {shops.length >= SEARCH_MIN_SHOPS && (
                <TkField
                  type="search"
                  width="lg"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder={t("common.searchShops")}
                  label={t("common.searchShops")}
                  hideLabel
                />
              )}
              <TkButton
                variant="ghost"
                size="sm"
                disabled={shops.length === 0}
                onClick={() => onChange(grantEveryShopScopeRegion(value, shops))}
              >
                {t("ecommerce.affiliateTeam.shopScopeSelectAllRegions")}
              </TkButton>
              <TkButton
                variant="ghost"
                size="sm"
                disabled={value.regions.length === 0 && value.shopIds.length === 0}
                onClick={() => onChange(clearShopScopeSelection(value))}
              >
                {t("ecommerce.affiliateTeam.shopScopeClear")}
              </TkButton>
            </div>
            {groups.length > 0 && (
              <TkPanel variant="subtle" padding="none">
                <TkPanelBody scroll className="affiliate-bd-scope-list">
                  <TkFormStack gap="sm">
                    {visibleGroups.length === 0 && (
                      <TkText tone="muted" size="supporting">
                        {t("ecommerce.affiliateTeam.shopScopeNoMatchingShops")}
                      </TkText>
                    )}
                    {visibleGroups.map((group) => {
                      const state = shopScopeRegionState(value, group.region, group.shopIds);
                      const grantableRegion = isGrantableShopRegion(group.region)
                        ? group.region
                        : null;
                      return (
                        <TkFormGroup
                          key={group.region ?? "__NO_REGION__"}
                          divider={group !== visibleGroups[0]}
                          title={
                            <>
                              {group.region
                                ? formatShopRegionLabel(group.region, t)
                                : t("ecommerce.affiliateTeam.shopScopeShopsWithoutRegion")}{" "}
                              <TkText tone="muted" size="supporting">
                                {t("ecommerce.affiliateTeam.shopScopeShopCount", {
                                  count: group.shopIds.length,
                                })}
                              </TkText>
                            </>
                          }
                          actions={
                            grantableRegion ? (
                              <TkCheckbox
                                label={t("ecommerce.affiliateTeam.shopScopeWholeRegion")}
                                checked={state.wholeRegion}
                                indeterminate={state.indeterminate}
                                onChange={(checked) =>
                                  onChange(
                                    toggleShopScopeRegion(
                                      value,
                                      grantableRegion,
                                      checked,
                                      group.shopIds,
                                    ),
                                  )
                                }
                              />
                            ) : undefined
                          }
                        >
                          {state.wholeRegion && (
                            <TkText as="p" tone="muted" size="supporting">
                              {t("ecommerce.affiliateTeam.shopScopeIncludedInRegion")}
                            </TkText>
                          )}
                          {state.everyCurrentShopTickedWithoutRegion && grantableRegion && (
                            <TkAlert
                              tone="warning"
                              actions={
                                <TkButton
                                  size="sm"
                                  onClick={() =>
                                    onChange(
                                      toggleShopScopeRegion(
                                        value,
                                        grantableRegion,
                                        true,
                                        group.shopIds,
                                      ),
                                    )
                                  }
                                >
                                  {t("ecommerce.affiliateTeam.shopScopeGrantWholeRegion")}
                                </TkButton>
                              }
                            >
                              {t("ecommerce.affiliateTeam.shopScopeEveryShopTicked")}
                            </TkAlert>
                          )}
                          <TkOptionGrid as="ul">
                            {group.visibleShopIds.map((shopId) => {
                              const shop = shopById.get(shopId)!;
                              const display = shopDisplayLabel(shop, shop.id);
                              return (
                                <li key={shopId}>
                                  <TkCheckbox
                                    label={display.text}
                                    labelSensitive={display.sensitive}
                                    checked={state.wholeRegion || value.shopIds.includes(shopId)}
                                    disabled={state.wholeRegion}
                                    onChange={(checked) =>
                                      onChange(toggleShopScopeShop(value, shopId, checked))
                                    }
                                  />
                                </li>
                              );
                            })}
                          </TkOptionGrid>
                        </TkFormGroup>
                      );
                    })}
                  </TkFormStack>
                </TkPanelBody>
              </TkPanel>
            )}
            <TkDisclosure
              label={t("ecommerce.affiliateTeam.shopScopeRegionsWithoutShops")}
              hint={
                selectedEmptyRegionCount > 0
                  ? t("ecommerce.affiliateTeam.shopScopeRegionsWithoutShopsSelected", {
                      count: selectedEmptyRegionCount,
                    })
                  : undefined
              }
            >
              <TkText as="p" tone="muted" size="supporting">
                {t("ecommerce.affiliateTeam.shopScopeRegionsWithoutShopsHint")}
              </TkText>
              <TkOptionGrid minWidth="xs" className="affiliate-bd-scope-region-grid">
                {regionsWithoutShops.map((region) => (
                  <TkCheckbox
                    key={region}
                    label={formatShopRegionLabel(region, t)}
                    checked={value.regions.includes(region)}
                    onChange={(checked) =>
                      onChange(toggleShopScopeRegion(value, region, checked, []))
                    }
                  />
                ))}
              </TkOptionGrid>
            </TkDisclosure>
            {!isShopScopeDraftSaveable(value) && (
              <TkText tone="danger" size="supporting" role="alert">
                {t("ecommerce.affiliateTeam.shopScopeNothingSelected")}
              </TkText>
            )}
          </>
        )}
      </fieldset>
    );
  },
);
