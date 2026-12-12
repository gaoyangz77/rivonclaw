import { Fragment, memo, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  TkBadge,
  TkButton,
  TkCluster,
  TkEmptyState,
  TkLoadingState,
  TkPanel,
  TkPanelBody,
  TkPanelHeader,
  TkPrivate,
  TkSegmented,
  TkStack,
  TkTableChildRow,
  TkTableFrame,
  TkTableMoreRow,
  TkTableToggle,
  TkText,
  TkHoverTip,
} from "../../../../components/design-system/index.js";
import { ShopIcon } from "../../../../components/icons.js";
import { formatShopRegionLabel } from "../../../../lib/ecommerce-labels.js";
import {
  readinessBadgeTone,
  sortShopAdsAccounts,
  type ShopAdsAccountEntry,
  type ShopCoverageGroup,
} from "../../ads-readiness.js";

export const ADS_COVERAGE_PAGE_SIZE = 50;

type CoverageFilter = "partial" | "needs_link" | "connected" | "all";

export interface ShopCoveragePanelProps {
  loading?: boolean;
  shopCoverageGroups: readonly ShopCoverageGroup[];
  totalShops: number;
}

export const ShopCoveragePanel = memo(function ShopCoveragePanel({
  loading = false,
  shopCoverageGroups,
  totalShops,
}: ShopCoveragePanelProps) {
  const { t } = useTranslation();
  const [coverageFilter, setCoverageFilter] = useState<CoverageFilter>("all");
  const [expandedCoverageGroups, setExpandedCoverageGroups] = useState<Record<string, boolean>>({});
  const [visibleCountByGroup, setVisibleCountByGroup] = useState<Record<string, number>>({});

  const filteredCoverageGroups = useMemo(() => {
    return shopCoverageGroups.filter((group) => {
      if (coverageFilter === "partial") return group.status === "partial";
      if (coverageFilter === "needs_link")
        return group.status === "needs_link" || group.status === "needs_advertiser";
      if (coverageFilter === "connected") return group.status === "connected";
      return true;
    });
  }, [coverageFilter, shopCoverageGroups]);

  const regionLabelsByGroupKey = useMemo(() => {
    const map = new Map<string, string>();
    for (const group of shopCoverageGroups) {
      map.set(
        group.key,
        group.regions.map((region) => formatShopRegionLabel(region, t)).join(", "),
      );
    }
    return map;
  }, [shopCoverageGroups, t]);

  const sortedAccountsByShopId = useMemo(() => {
    const map = new Map<string, ShopAdsAccountEntry[]>();
    for (const group of filteredCoverageGroups) {
      if (!expandedCoverageGroups[group.key]) continue;
      const visibleLimit = visibleCountByGroup[group.key] ?? ADS_COVERAGE_PAGE_SIZE;
      for (const row of group.rows.slice(0, visibleLimit)) {
        map.set(row.shop.id, sortShopAdsAccounts(row.accounts));
      }
    }
    return map;
  }, [expandedCoverageGroups, filteredCoverageGroups, visibleCountByGroup]);

  function toggleCoverageGroup(groupKey: string) {
    setExpandedCoverageGroups((prev) => ({ ...prev, [groupKey]: !prev[groupKey] }));
  }

  function showMoreForGroup(groupKey: string) {
    setVisibleCountByGroup((prev) => ({
      ...prev,
      [groupKey]: (prev[groupKey] ?? ADS_COVERAGE_PAGE_SIZE) + ADS_COVERAGE_PAGE_SIZE,
    }));
  }

  return (
    <TkPanel
      as="section"
      padding="none"
      clip
      data-tutorial-id="ads-coverage"
    >
      <TkPanelHeader
        headingLevel={2}
        title={
          <>
            {t("adsManagement.shopCoverageTitle")} <TkText tone="muted">{totalShops}</TkText>
          </>
        }
        description={t("adsManagement.shopCoverageSubtitle")}
        actions={
          <TkSegmented
            data-tutorial-id="ads-coverage-filters"
            size="sm"
            items={[
              { id: "all", label: t("adsManagement.filters.all", { defaultValue: "All" }) },
              {
                id: "partial",
                label: t("adsManagement.shopAdsStatus.partial", {
                  defaultValue: "Partially covered",
                }),
              },
              { id: "needs_link", label: t("adsManagement.shopAdsStatus.needs_link") },
              { id: "connected", label: t("adsManagement.shopAdsStatus.connected") },
            ]}
            value={coverageFilter}
            onChange={(value) => setCoverageFilter(value as CoverageFilter)}
            label={t("adsManagement.shopCoverageTitle")}
          />
        }
      />

      {loading && totalShops === 0 ? (
        <TkPanelBody>
          <TkLoadingState size="inline" label={t("common.loading")} />
        </TkPanelBody>
      ) : totalShops === 0 ? (
        <TkPanelBody>
          <TkEmptyState headingLevel={3} title={t("adsManagement.noShops")} />
        </TkPanelBody>
      ) : filteredCoverageGroups.length === 0 ? (
        <TkPanelBody>
          <TkEmptyState
            headingLevel={3}
            title={t("adsManagement.noMatchingResults", {
              defaultValue: "No matching results.",
            })}
          />
        </TkPanelBody>
      ) : (
        <TkTableFrame variant="embedded" stickyHeader busy={loading} className="ads-coverage-table-wrap">
          <table className="ads-coverage-table">
            <thead>
              <tr>
                <th className="ads-coverage-col-shop">{t("adsManagement.shopColumns.shop")}</th>
                <th className="tk-v1-table-cell-shrink">{t("adsManagement.shopColumns.region")}</th>
                <th className="tk-v1-table-cell-shrink">{t("adsManagement.shopColumns.coverage")}</th>
                <th className="ads-coverage-col-advertisers">
                  {t("adsManagement.shopColumns.advertiser")}
                </th>
                <th className="ads-coverage-col-gmvmax">
                  {t("adsManagement.shopColumns.gmvMax")}
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredCoverageGroups.map((group) => {
                const expanded = Boolean(expandedCoverageGroups[group.key]);
                const regions = regionLabelsByGroupKey.get(group.key) ?? "";
                const advertiserLabel =
                  group.advertisers.length === 0
                    ? "-"
                    : group.advertisers.length === 1
                      ? group.advertisers[0].advertiserName || group.advertisers[0].advertiserId
                      : t("adsManagement.totalAdvertisers", { defaultValue: "Advertisers" }) +
                        `: ${group.advertisers.length}`;
                const visibleLimit = visibleCountByGroup[group.key] ?? ADS_COVERAGE_PAGE_SIZE;
                const visibleRows = expanded ? group.rows.slice(0, visibleLimit) : [];
                const hasMore = expanded && group.rows.length > visibleLimit;

                return (
                  <Fragment key={group.key}>
                    <tr>
                      <td>
                        <TkTableToggle
                          expanded={expanded}
                          onClick={() => toggleCoverageGroup(group.key)}
                        >
                          <ShopIcon />
                          <span className="ads-coverage-group-copy">
                            <TkPrivate
                              className="tk-v1-table-record-name"
                              sensitive={group.collectionNameSensitive}
                              title={group.collectionDisplayName}
                            >
                              {group.collectionDisplayName}
                            </TkPrivate>
                            <TkText tone="muted" size="supporting">
                              {group.shops.length} {t("ecommerce.shops", { defaultValue: "shops" })}
                            </TkText>
                          </span>
                        </TkTableToggle>
                      </td>
                      <td className="tk-v1-table-cell-shrink">
                        <TkHoverTip onlyWhenClipped className="tk-v1-table-truncate" label={regions}>
                          {regions || "-"}
                        </TkHoverTip>
                      </td>
                      <td className="tk-v1-table-cell-shrink">
                        <TkBadge tone={readinessBadgeTone(group.status)}>
                          {t(`adsManagement.shopAdsStatus.${group.status}`, {
                            defaultValue:
                              group.status === "partial" ? "Partially covered" : group.status,
                          })}
                        </TkBadge>
                        <TkText as="div" tone="muted" size="supporting">
                          {group.connectedCount}/{group.shops.length}
                        </TkText>
                      </td>
                      <td>
                        <TkHoverTip onlyWhenClipped className="tk-v1-table-truncate" label={advertiserLabel}>
                          {advertiserLabel}
                        </TkHoverTip>
                      </td>
                      <td>
                        {group.currentGmvMaxCount > 0
                          ? `${group.currentGmvMaxCount}/${group.shops.length}`
                          : "-"}
                      </td>
                    </tr>
                    {expanded &&
                      visibleRows.map(
                        ({
                          shop,
                          shopLabel,
                          readiness,
                          accounts,
                          currentGmvMaxAccount,
                          hasGmvMaxAvailableAccount,
                        }) => {
                          const sortedAccounts = sortedAccountsByShopId.get(shop.id) ?? accounts;
                          return (
                          <TkTableChildRow key={shop.id}>
                            <td>
                              <TkPrivate
                                as="div"
                                className="tk-v1-table-record-name"
                                sensitive={shopLabel.sensitive}
                                title={shopLabel.text}
                              >
                                {shopLabel.text}
                              </TkPrivate>
                              <TkText as="div" tone="muted" size="supporting">{shop.platformShopId}</TkText>
                            </td>
                            <td className="tk-v1-table-cell-shrink">{formatShopRegionLabel(shop.region, t)}</td>
                            <td className="tk-v1-table-cell-shrink">
                              <TkBadge tone={readinessBadgeTone(readiness.status)}>
                                {t(`adsManagement.shopAdsStatus.${readiness.status}`)}
                              </TkBadge>
                            </td>
                            <td>
                              {sortedAccounts.length > 0 ? (
                                <TkStack divided gap="sm">
                                  {sortedAccounts.map(({ access, advertiser }) => {
                                    const isCurrentGmvMax =
                                      access.advertiserId ===
                                      readiness.exclusiveAuthorizedAdvertiserId;
                                    return (
                                      <div key={access.id}>
                                        <TkCluster>
                                          <TkHoverTip onlyWhenClipped
                                            className="tk-v1-table-record-name"
                                            label={advertiser?.advertiserName || access.advertiserId}
                                          >
                                            {advertiser?.advertiserName || access.advertiserId}
                                          </TkHoverTip>
                                          {isCurrentGmvMax ? (
                                            <TkBadge tone="success">
                                              {t("adsManagement.currentGmvMaxAccount")}
                                            </TkBadge>
                                          ) : null}
                                        </TkCluster>
                                        <TkText as="div" tone="muted" size="supporting">
                                          {access.advertiserId}
                                        </TkText>
                                      </div>
                                    );
                                  })}
                                </TkStack>
                              ) : (
                                "-"
                              )}
                            </td>
                            <td>
                              {currentGmvMaxAccount ? (
                                <>
                                  <TkHoverTip as="div" onlyWhenClipped
                                    className="tk-v1-table-record-name"
                                    label={
                                      currentGmvMaxAccount.advertiser?.advertiserName ||
                                      currentGmvMaxAccount.access.advertiserId
                                    }
                                  >
                                    {currentGmvMaxAccount.advertiser?.advertiserName ||
                                      currentGmvMaxAccount.access.advertiserId}
                                  </TkHoverTip>
                                  <TkText as="div" tone="muted" size="supporting">
                                    {currentGmvMaxAccount.access.advertiserId}
                                  </TkText>
                                </>
                              ) : hasGmvMaxAvailableAccount ? (
                                <>
                                  <TkBadge tone="warning">
                                    {t("adsManagement.gmvMaxAvailable")}
                                  </TkBadge>
                                  <TkText as="div" tone="muted" size="supporting">
                                    {t("adsManagement.currentGmvMaxUnknown")}
                                  </TkText>
                                </>
                              ) : (
                                "-"
                              )}
                            </td>
                          </TkTableChildRow>
                          );
                        },
                      )}
                    {hasMore ? (
                      <TkTableMoreRow colSpan={5}>
                        <TkButton
                          type="button"
                          variant="secondary"
                          size="sm"
                          onClick={() => showMoreForGroup(group.key)}
                        >
                          {`${t("crons.loadMore", { defaultValue: "Load more" })} (${visibleRows.length}/${group.rows.length})`}
                        </TkButton>
                      </TkTableMoreRow>
                    ) : null}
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
