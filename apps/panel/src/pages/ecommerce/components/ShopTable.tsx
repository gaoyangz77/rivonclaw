import { Fragment, useEffect, useState } from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import type { Shop } from "@rivonclaw/core/models";
import {
  TkAlert,
  TkButton,
  TkCluster,
  TkEmptyState,
  TkFilterBar,
  TkInteractiveTableRow,
  TkField,
  TkLoadingState,
  TkPanel,
  TkBadge,
  type TkBadgeTone,
  TkPanelBody,
  TkPanelHeader,
  TkPrivate,
  TkTableFrame,
  TkTableSortLabel,
  TkTableSpacerRow,
  TkTableSummaryRow,
  TkTableToggle,
  usePrivacyMode,
  TkHoverTip,
} from "../../../components/design-system/index.js";
import { formatShopRegionLabel } from "../../../lib/ecommerce-labels.js";
import { getAuthStatusBadgeTone } from "../ecommerce-utils.js";
import { ShopAiStateBadge } from "../../../components/ecommerce/ShopAiStateBadge.js";
import { BalanceBadge } from "./BalanceBadge.js";
import { ShopCodeCopyChip } from "./ShopCodeCopyChip.js";
import {
  groupShopsByCollection,
  shopCollectionName,
  shopCollectionRegions,
  sortShopCollectionGroupsByName,
} from "../../../lib/shop-collections.js";
import { filterBarLabels } from "../../../lib/pattern-labels.js";
import {
  pendingSupplementaryAuthorizations,
  supplementaryBadgeTone,
  supplementaryButtonLabel,
  supplementaryButtonVariant,
  supplementaryListBadgeLabel,
} from "../shop-supplementary-authorization.js";

interface ShopTableProps {
  shops: Shop[];
  loading?: boolean;
  loadError?: string | null;
  oauthLoading: boolean;
  oauthWaiting: boolean;
  refreshing: boolean;
  onRefresh: () => void;
  onAddShop: () => void;
  onUpdateAlias: (shopId: string, alias: string) => Promise<void>;
  onOpenDrawer: (shopId: string) => void;
  onReauthorize: (shopId: string) => void;
  /** Starts the authorization of the extra TikTok app the shop still lacks (ADR-176). */
  onAuthorizeSupplementary: (shopId: string) => void;
  onRequestDelete: (shopId: string) => void;
}

function getAggregateStatusBadgeTone(activeCount: number, totalCount: number): TkBadgeTone {
  if (activeCount === totalCount) return "success";
  if (activeCount === 0) return "neutral";
  return "warning";
}

export const ShopTable = observer(function ShopTable({
  shops,
  loading = false,
  loadError = null,
  oauthLoading,
  oauthWaiting,
  refreshing,
  onRefresh,
  onAddShop,
  onUpdateAlias,
  onOpenDrawer,
  onReauthorize,
  onAuthorizeSupplementary,
  onRequestDelete,
}: ShopTableProps) {
  const { t } = useTranslation();
  const privacyMode = usePrivacyMode();
  const filterLabels = filterBarLabels(t);
  const [searchQuery, setSearchQuery] = useState("");
  const [draftAliases, setDraftAliases] = useState<Record<string, string>>({});
  const [savingAliasShopId, setSavingAliasShopId] = useState<string | null>(null);
  const [collapsedCollectionKeys, setCollapsedCollectionKeys] = useState<Set<string>>(
    () => new Set(),
  );
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredShops = normalizedQuery
    ? shops.filter((shop) =>
        [shop.shopName, shop.alias, shop.shopCode].some((value) =>
          value?.toLowerCase().includes(normalizedQuery),
        ),
      )
    : shops;
  const shopGroups = sortShopCollectionGroupsByName(groupShopsByCollection(filteredShops));
  const shopAliasSignature = shops.map((shop) => `${shop.id}:${shop.alias ?? ""}`).join("\u0001");

  useEffect(() => {
    setDraftAliases((prev) => {
      const next: Record<string, string> = {};
      for (const shop of shops) {
        next[shop.id] = prev[shop.id] ?? shop.alias ?? "";
      }
      return next;
    });
  }, [shopAliasSignature]);

  async function commitAlias(shopId: string, currentAlias: string) {
    const nextAlias = (draftAliases[shopId] ?? currentAlias).trim();
    if (nextAlias === currentAlias) {
      setDraftAliases((prev) => ({ ...prev, [shopId]: currentAlias }));
      return;
    }

    setSavingAliasShopId(shopId);
    try {
      await onUpdateAlias(shopId, nextAlias);
      setDraftAliases((prev) => ({ ...prev, [shopId]: nextAlias }));
    } catch {
      setDraftAliases((prev) => ({ ...prev, [shopId]: currentAlias }));
    } finally {
      setSavingAliasShopId((current) => (current === shopId ? null : current));
    }
  }

  function toggleCollection(key: string) {
    setCollapsedCollectionKeys((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  return (
    <TkPanel padding="none" clip data-tutorial-id="shops-list">
      <TkPanelHeader
        headingLevel={2}
        title={t("ecommerce.shops")}
        description={t("ecommerce.shopsSubtitle")}
        actions={
          <div className="tk-v1-page-action-group" data-tutorial-id="shops-actions">
            <TkButton
              variant="primary"
              data-tutorial-id="shops-add"
              onClick={onAddShop}
              disabled={oauthLoading}
            >
              {t("ecommerce.addShop")}
            </TkButton>
          </div>
        }
      />

      <TkFilterBar
        label={filterLabels.label}
        search={
          shops.length > 0 ? (
            <TkField
              width="lg"
              type="search"
              label={t("ecommerce.searchShops")}
              hideLabel
              placeholder={t("ecommerce.searchShopsPlaceholder")}
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
            />
          ) : undefined
        }
        refresh={{ label: t("ecommerce.refreshShops"), onClick: onRefresh, loading: refreshing }}
      />

      {loadError && (
        <TkPanelBody>
          <TkAlert
            tone="danger"
            actions={
              <TkButton size="sm" onClick={onRefresh} disabled={refreshing}>
                {t("common.refresh")}
              </TkButton>
            }
          >
            {loadError}
          </TkAlert>
        </TkPanelBody>
      )}

      {loading && shops.length === 0 ? (
        <TkPanelBody>
          <TkLoadingState size="inline" label={t("common.loading")} />
        </TkPanelBody>
      ) : shops.length === 0 ? (
        <TkPanelBody>
          <TkEmptyState headingLevel={3} title={t("ecommerce.noShops")} />
        </TkPanelBody>
      ) : filteredShops.length === 0 ? (
        <TkPanelBody role="status">
          <TkEmptyState headingLevel={3} title={t("ecommerce.noMatchingShops")} />
        </TkPanelBody>
      ) : (
        <TkTableFrame variant="embedded" nowrap busy={refreshing}>
          <table className="shop-table" data-tutorial-id="shops-table">
            <thead>
              <tr>
                <th className="shop-table-col-name" aria-sort="ascending">
                  <TkTableSortLabel>{t("ecommerce.table.headers.name")}</TkTableSortLabel>
                </th>
                <th className="tk-v1-table-cell-shrink">{t("ecommerce.table.headers.shopCode")}</th>
                <th className="shop-table-col-alias">{t("ecommerce.table.headers.alias")}</th>
                <th className="tk-v1-table-cell-shrink">{t("ecommerce.table.headers.platform")}</th>
                <th className="tk-v1-table-cell-shrink">{t("ecommerce.table.headers.region")}</th>
                <th className="tk-v1-table-cell-shrink">
                  {t("ecommerce.table.headers.authStatus")}
                </th>
                <th className="tk-v1-table-cell-shrink">{t("ecommerce.shopAi.customerService")}</th>
                <th className="tk-v1-table-cell-shrink">{t("ecommerce.shopAi.affiliate")}</th>
                <th className="tk-v1-table-cell-shrink tk-v1-table-cell-end">
                  {t("ecommerce.table.headers.actions")}
                </th>
              </tr>
            </thead>
            <tbody>
              {shopGroups.map((group, groupIndex) => {
                const isCollection = group.shops.length > 1;
                const previousGroupIsCollection =
                  groupIndex > 0 && shopGroups[groupIndex - 1]!.shops.length > 1;
                const headerShop = group.shops[0];
                const collectionName = shopCollectionName(group.shops);
                // The collection label is the shortest member shop name, and
                // only falls back to an alias or id when no member has one.
                const collectionNameSensitive = group.shops.some(
                  (shop) => shop.shopName?.trim() === collectionName,
                );
                const isExpanded = !!normalizedQuery || !collapsedCollectionKeys.has(group.key);
                const authorizedShopCount = group.shops.filter(
                  (shop) => shop.authStatus === "AUTHORIZED",
                ).length;
                const enabledCustomerServiceCount = group.shops.filter(
                  (shop) => shop.services?.customerService?.enabled,
                ).length;
                const enabledAffiliateCount = group.shops.filter(
                  (shop) => shop.services?.affiliateService?.enabled,
                ).length;
                return (
                  <Fragment key={group.key}>
                    {groupIndex > 0 && (isCollection || previousGroupIsCollection) && (
                      <TkTableSpacerRow colSpan={9} />
                    )}
                    {isCollection && (
                      <TkTableSummaryRow>
                        <td>
                          {normalizedQuery ? (
                            <TkPrivate
                              className="tk-v1-table-record-name shop-table-name"
                              sensitive={collectionNameSensitive}
                              title={collectionName}
                            >
                              {collectionName}
                            </TkPrivate>
                          ) : (
                            <TkTableToggle
                              expanded={isExpanded}
                              onClick={() => toggleCollection(group.key)}
                              aria-label={`${t(
                                isExpanded ? "chat.collapseMessage" : "chat.expandMessage",
                              )} ${collectionName}`}
                              title={
                                // An empty title keeps a masked shop name out of the tooltip.
                                collectionNameSensitive && privacyMode
                                  ? ""
                                  : `${t(
                                      isExpanded ? "chat.collapseMessage" : "chat.expandMessage",
                                    )} ${collectionName}`
                              }
                            >
                              <TkPrivate
                                className="tk-v1-table-record-name shop-table-name"
                                sensitive={collectionNameSensitive}
                                title={collectionName}
                              >
                                {collectionName}
                              </TkPrivate>
                              <TkBadge tone="neutral">
                                {group.shops.length} {t("ecommerce.shops")}
                              </TkBadge>
                            </TkTableToggle>
                          )}
                        </td>
                        <td className="tk-v1-table-cell-shrink">-</td>
                        <td className="shop-table-col-alias">-</td>
                        <td className="tk-v1-table-cell-shrink">
                          {t(`ecommerce.platform.${headerShop.platform}`, {
                            defaultValue: headerShop.platform,
                          })}
                        </td>
                        <td className="tk-v1-table-cell-shrink">
                          {(() => {
                            const regions = shopCollectionRegions(group.shops)
                              .map((region) => formatShopRegionLabel(region, t))
                              .join(", ");
                            return (
                              <TkHoverTip onlyWhenClipped className="tk-v1-table-truncate" label={regions}>
                                {regions}
                              </TkHoverTip>
                            );
                          })()}
                        </td>
                        <td className="tk-v1-table-cell-shrink">
                          <TkBadge
                            tone={getAggregateStatusBadgeTone(
                              authorizedShopCount,
                              group.shops.length,
                            )}
                          >
                            {authorizedShopCount}/{group.shops.length}{" "}
                            {t("tiktokShops.authStatus_AUTHORIZED")}
                          </TkBadge>
                        </td>
                        <td className="tk-v1-table-cell-shrink">
                          <TkBadge
                            tone={getAggregateStatusBadgeTone(
                              enabledCustomerServiceCount,
                              group.shops.length,
                            )}
                          >
                            {enabledCustomerServiceCount}/{group.shops.length}{" "}
                            {t("ecommerce.shopAi.on")}
                          </TkBadge>
                        </td>
                        <td className="tk-v1-table-cell-shrink">
                          <TkBadge
                            tone={getAggregateStatusBadgeTone(
                              enabledAffiliateCount,
                              group.shops.length,
                            )}
                          >
                            {enabledAffiliateCount}/{group.shops.length} {t("ecommerce.shopAi.on")}
                          </TkBadge>
                        </td>
                        <td className="tk-v1-table-cell-shrink tk-v1-table-cell-end" />
                      </TkTableSummaryRow>
                    )}
                    {(!isCollection || isExpanded) &&
                      group.shops.map((shop) => {
                        const shopId = shop.id;
                        const currentAlias = shop.alias ?? "";
                        const pendingSupplementary = pendingSupplementaryAuthorizations(shop);
                        return (
                          <TkInteractiveTableRow
                            key={shopId}
                            data-tutorial-id="shops-item"
                            child={isCollection}
                            aria-label={`${t("ecommerce.view")} ${shop.shopName}`}
                            onActivate={() => onOpenDrawer(shopId)}
                          >
                            <td>
                              <TkPrivate
                                className="tk-v1-table-record-name shop-table-name"
                                title={shop.shopName}
                              >
                                {shop.shopName}
                              </TkPrivate>
                            </td>
                            <td className="tk-v1-table-cell-shrink">
                              {shop.shopCode ? <ShopCodeCopyChip shopCode={shop.shopCode} /> : "-"}
                            </td>
                            <td
                              className="shop-table-col-alias"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <input
                                className="tk-v1-inline-input shop-alias-input"
                                aria-label={`${t("ecommerce.table.headers.alias")} ${shop.shopName}`}
                                value={draftAliases[shopId] ?? currentAlias}
                                placeholder={t("ecommerce.table.aliasPlaceholder")}
                                disabled={savingAliasShopId === shopId}
                                onChange={(e) => {
                                  const value = e.target.value;
                                  setDraftAliases((prev) => ({ ...prev, [shopId]: value }));
                                }}
                                onBlur={() => {
                                  commitAlias(shopId, currentAlias).catch(() => {});
                                }}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") {
                                    e.preventDefault();
                                    e.currentTarget.blur();
                                  } else if (e.key === "Escape") {
                                    setDraftAliases((prev) => ({
                                      ...prev,
                                      [shopId]: currentAlias,
                                    }));
                                    e.currentTarget.blur();
                                  }
                                }}
                              />
                            </td>
                            <td className="tk-v1-table-cell-shrink">
                              {t(`ecommerce.platform.${shop.platform}`, {
                                defaultValue: shop.platform,
                              })}
                            </td>
                            <td className="tk-v1-table-cell-shrink">
                              {formatShopRegionLabel(shop.region, t)}
                            </td>
                            <td className="tk-v1-table-cell-shrink">
                              <TkCluster nowrap>
                                <TkBadge tone={getAuthStatusBadgeTone(shop.authStatus)}>
                                  {t(`tiktokShops.authStatus_${shop.authStatus}`)}
                                </TkBadge>
                                {pendingSupplementary.map((entry) => (
                                  <TkBadge
                                    key={entry.features.join("+")}
                                    tone={supplementaryBadgeTone(entry.status)}
                                  >
                                    {supplementaryListBadgeLabel(t, entry)}
                                  </TkBadge>
                                ))}
                              </TkCluster>
                            </td>
                            <td className="tk-v1-table-cell-shrink">
                              <BalanceBadge shop={shop} />
                            </td>
                            <td className="tk-v1-table-cell-shrink">
                              <ShopAiStateBadge
                                kind="affiliate"
                                enabled={shop.services?.affiliateService?.enabled ?? false}
                              />
                            </td>
                            <td className="tk-v1-table-cell-shrink tk-v1-table-cell-end">
                              <TkCluster nowrap justify="end">
                                {shop.authStatus === "TOKEN_EXPIRED" && (
                                  <TkButton
                                    variant="primary"
                                    size="sm"
                                    onClick={() => onReauthorize(shopId)}
                                    disabled={oauthLoading || oauthWaiting}
                                  >
                                    {t("ecommerce.reauthorize")}
                                  </TkButton>
                                )}
                                {pendingSupplementary.map((entry) => (
                                  <TkButton
                                    key={entry.features.join("+")}
                                    variant={supplementaryButtonVariant(entry.status)}
                                    size="sm"
                                    onClick={() => onAuthorizeSupplementary(shopId)}
                                    disabled={oauthLoading || oauthWaiting}
                                  >
                                    {supplementaryButtonLabel(t, entry)}
                                  </TkButton>
                                ))}
                                <TkButton
                                  variant="danger"
                                  size="sm"
                                  onClick={() => onRequestDelete(shopId)}
                                >
                                  {t("ecommerce.disconnect")}
                                </TkButton>
                              </TkCluster>
                            </td>
                          </TkInteractiveTableRow>
                        );
                      })}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </TkTableFrame>
      )}
    </TkPanel>
  );
});
