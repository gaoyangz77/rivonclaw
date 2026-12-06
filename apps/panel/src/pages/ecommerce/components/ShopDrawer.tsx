import { computed } from "mobx";
import { observer } from "mobx-react-lite";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  TkAlert,
  TkBadge,
  TkButton,
  TkFormStack,
  TkKeyValueList,
  TkModal,
  TkModalBody,
  TkModalHeader,
  TkModalTabs,
  TkPrivate,
  TkSection,
  TkText,
} from "../../../components/design-system/index.js";
import { formatShopRegionLabel } from "../../../lib/ecommerce-labels.js";
import { shopDisplayLabel } from "../../../lib/shop-display.js";
import { formatLocalizedDateTime } from "../../../lib/format-datetime.js";
import { getAuthStatusBadgeTone } from "../ecommerce-utils.js";
import {
  createAdsReadinessIndex,
  navigateToAdsManagement,
  readinessBadgeTone,
} from "../ads-readiness.js";
import { InventoryManagementTab } from "./InventoryManagementTab.js";
import { ShopAiStateBadge } from "../../../components/ecommerce/ShopAiStateBadge.js";
import { CustomerServiceBillingCta } from "../../../components/billing/CustomerServiceBillingCta.js";
import { isAccountServiceEntitlement } from "../../../components/billing/billing-labels.js";
import { useEntityStore } from "../../../store/EntityStoreProvider.js";
import type { DrawerTab } from "../ecommerce-types.js";

const ADS_ACCOUNT_COLLAPSE_THRESHOLD = 4;

interface ShopDrawerProps {
  shopId: string | null;
  isOpen: boolean;
  onClose: () => void;
  activeTab: DrawerTab;
  onTabChange: (tab: DrawerTab) => void;
  upgradePrompt: boolean;
  /** Whether the warehouse-mapping tab exists: the account has a WMS connection and the plan feature. */
  warehouseMappingAvailable: boolean;
}

export const ShopDrawer = observer(function ShopDrawer({
  shopId,
  isOpen,
  onClose,
  activeTab,
  onTabChange,
  upgradePrompt,
  warehouseMappingAvailable,
}: ShopDrawerProps) {
  const { t, i18n } = useTranslation();
  const entityStore = useEntityStore();
  const shop = shopId ? (entityStore.shops.find((item) => item.id === shopId) ?? null) : null;
  const shopAlias = shop?.alias?.trim() ?? "";
  const shopLabel = shopDisplayLabel(shop);
  const customerServiceEntitlement = shop
    ? (entityStore.billingOverview?.shops.find((item) => item.shopId === shop.id)
        ?.customerService ?? null)
    : null;
  const adsReadinessIndexComputed = useMemo(
    () =>
      computed(() =>
        createAdsReadinessIndex(entityStore.adsAdvertisers, entityStore.adsStoreBindings),
      ),
    [entityStore],
  );
  const showOverviewAds = Boolean(isOpen && shop && activeTab === "overview");
  const adsIndex = showOverviewAds ? adsReadinessIndexComputed.get() : null;
  const adsReadiness = shop && adsIndex ? adsIndex.resolveShopReadiness(shop) : null;
  const shopAdsAccounts =
    adsReadiness && adsIndex ? adsIndex.resolveShopAccounts(adsReadiness.bindings) : [];
  const currentGmvMaxAccount = shopAdsAccounts.find(
    ({ access }) => access.advertiserId === adsReadiness?.exclusiveAuthorizedAdvertiserId,
  );
  const hasGmvMaxAvailableAccount = shopAdsAccounts.some(({ access }) => access.isGmvMaxAvailable);
  const [adsAccountsExpanded, setAdsAccountsExpanded] = useState(false);

  const activeShopId = shop?.id ?? null;
  useEffect(() => {
    if (!isOpen || !activeShopId) return;
    void entityStore.ensureAdsLoaded?.().catch(() => {});
  }, [activeShopId, entityStore, isOpen]);

  useEffect(() => {
    setAdsAccountsExpanded(false);
  }, [shopId]);

  const isExpired = (value?: string | null) =>
    Boolean(value && new Date(value).getTime() < Date.now());
  const tokenExpiry = (value?: string | null) => {
    const label = formatLocalizedDateTime(value, i18n.language);
    return isExpired(value) ? <TkBadge tone="danger">{label}</TkBadge> : label;
  };

  return (
    <TkModal
      isOpen={isOpen}
      onClose={onClose}
      title={t("ecommerce.shopDrawer.title", {
        defaultValue: shopAlias || shop?.shopName || "Shop",
      })}
      hideHeader
      padding="none"
      size="2xl"
      data-tutorial-id="shops-drawer"
    >
      <TkModalHeader
        title={<TkPrivate sensitive={shopLabel.sensitive}>{shopLabel.text}</TkPrivate>}
        description={
          shopAlias && shop?.shopName ? (
            <TkPrivate title={shop.shopName}>{shop.shopName}</TkPrivate>
          ) : undefined
        }
        actions={
          shop ? (
            <TkBadge tone={getAuthStatusBadgeTone(shop.authStatus)}>
              {t(`tiktokShops.authStatus_${shop.authStatus}`)}
            </TkBadge>
          ) : undefined
        }
      />

      {shop && warehouseMappingAvailable && (
        <TkModalTabs
          data-tutorial-id="shops-drawer-tabs"
          idPrefix="shop-drawer"
          label={t("ecommerce.shopDrawer.title", { defaultValue: shop.shopName })}
          items={[
            { id: "overview", label: t("ecommerce.shopDrawer.tabs.overview") },
            { id: "warehouseMapping", label: t("ecommerce.inventory.shopMappings") },
          ]}
          value={activeTab}
          onChange={(value) => onTabChange(value as DrawerTab)}
        />
      )}

      {shop && (
        <TkModalBody scroll>
          <TkFormStack gap="lg">
            {upgradePrompt && <TkAlert tone="info">{t("ecommerce.upgradeRequired")}</TkAlert>}

            {activeTab === "overview" && (
              <>
                <TkSection title={t("ecommerce.shopDrawer.overview.shopInfo")}>
                  <TkKeyValueList
                    items={[
                      {
                        id: "name",
                        label: t("ecommerce.table.headers.name"),
                        value: shop.shopName,
                        sensitive: true,
                      },
                      {
                        id: "region",
                        label: t("ecommerce.table.headers.region"),
                        value: formatShopRegionLabel(shop.region, t),
                      },
                      {
                        id: "platform",
                        label: t("ecommerce.table.headers.platform"),
                        value: t(`ecommerce.platform.${shop.platform}`, {
                          defaultValue: shop.platform,
                        }),
                      },
                      {
                        id: "auth",
                        label: t("ecommerce.table.headers.authStatus"),
                        value: (
                          <TkBadge tone={getAuthStatusBadgeTone(shop.authStatus)}>
                            {t(`tiktokShops.authStatus_${shop.authStatus}`)}
                          </TkBadge>
                        ),
                      },
                    ]}
                  />
                </TkSection>

                <TkSection
                  title={t("ecommerce.shopDrawer.overview.adsReadiness")}
                  action={
                    <TkButton size="sm" onClick={navigateToAdsManagement}>
                      {t("ecommerce.table.manageAds")}
                    </TkButton>
                  }
                >
                  <TkFormStack gap="sm">
                    <TkKeyValueList
                      items={[
                        {
                          id: "status",
                          label: t("ecommerce.table.headers.adsStatus"),
                          value: adsReadiness ? (
                            <TkBadge tone={readinessBadgeTone(adsReadiness.status)}>
                              {t(`ecommerce.shopAdsStatus.${adsReadiness.status}`)}
                            </TkBadge>
                          ) : null,
                        },
                        {
                          id: "accounts",
                          label: t("adsManagement.shopColumns.advertiser"),
                          span: "full",
                          value: (
                            <>
                              {shopAdsAccounts.length > ADS_ACCOUNT_COLLAPSE_THRESHOLD && (
                                <TkButton
                                  size="sm"
                                  variant="ghost"
                                  aria-expanded={adsAccountsExpanded}
                                  aria-controls={`shop-ads-accounts-${shop.id}`}
                                  onClick={() => setAdsAccountsExpanded((expanded) => !expanded)}
                                >
                                  {shopAdsAccounts.length}{" "}
                                  {adsAccountsExpanded
                                    ? t("chat.collapseMessage")
                                    : t("chat.expandMessage")}
                                </TkButton>
                              )}
                              {shopAdsAccounts.length === 0 ? (
                                "-"
                              ) : shopAdsAccounts.length <= ADS_ACCOUNT_COLLAPSE_THRESHOLD ||
                                adsAccountsExpanded ? (
                                <TkFormStack gap="sm" id={`shop-ads-accounts-${shop.id}`}>
                                  {shopAdsAccounts.map(({ access, advertiser }) => (
                                    <div key={access.id}>
                                      {advertiser?.advertiserName || access.advertiserId}{" "}
                                      <TkText tone="muted">{access.advertiserId}</TkText>
                                    </div>
                                  ))}
                                </TkFormStack>
                              ) : null}
                            </>
                          ),
                        },
                        {
                          id: "gmvMax",
                          label: t("adsManagement.shopColumns.gmvMax"),
                          value: currentGmvMaxAccount ? (
                            <>
                              {currentGmvMaxAccount.advertiser?.advertiserName ||
                                currentGmvMaxAccount.access.advertiserId}{" "}
                              <TkText tone="muted">
                                {currentGmvMaxAccount.access.advertiserId}
                              </TkText>
                            </>
                          ) : hasGmvMaxAvailableAccount ? (
                            t("adsManagement.currentGmvMaxUnknown")
                          ) : (
                            "-"
                          ),
                        },
                      ]}
                    />
                    {adsReadiness && (
                      <TkText as="p" tone="muted" size="supporting" measure>
                        {t(`ecommerce.shopAdsStatus.hint_${adsReadiness.status}`)}
                      </TkText>
                    )}
                  </TkFormStack>
                </TkSection>

                <TkSection title={t("ecommerce.shopDrawer.overview.tokenExpiry")}>
                  <TkKeyValueList
                    items={[
                      {
                        id: "access",
                        label: t("tiktokShops.detail.accessTokenExpiry"),
                        value: tokenExpiry(shop.accessTokenExpiresAt),
                      },
                      {
                        id: "refresh",
                        label: t("tiktokShops.detail.refreshTokenExpiry"),
                        value: tokenExpiry(shop.refreshTokenExpiresAt),
                      },
                    ]}
                  />
                </TkSection>

                <TkSection title={t("ecommerce.shopDrawer.overview.services")}>
                  <TkKeyValueList
                    columns="single"
                    items={[
                      {
                        id: "customerService",
                        label: t("ecommerce.shopAi.customerService"),
                        value: (
                          <TkFormStack gap="sm">
                            <div>
                              <ShopAiStateBadge
                                kind="customerService"
                                enabled={shop.services?.customerService?.enabled ?? false}
                              />
                            </div>
                            <TkText as="p" tone="muted" size="supporting" measure>
                              {t("ecommerce.shopAi.customerServiceHint")}
                            </TkText>
                            {(!customerServiceEntitlement?.allowed ||
                              isAccountServiceEntitlement(customerServiceEntitlement)) && (
                              <CustomerServiceBillingCta
                                shopId={shop.id}
                                shopName={shopLabel.text}
                                shopNameSensitive={shopLabel.sensitive}
                                entitlement={customerServiceEntitlement}
                                variant="inline"
                              />
                            )}
                          </TkFormStack>
                        ),
                      },
                      {
                        id: "affiliate",
                        label: t("ecommerce.shopAi.affiliate"),
                        value: (
                          <TkFormStack gap="sm">
                            <div>
                              <ShopAiStateBadge
                                kind="affiliate"
                                enabled={shop.services?.affiliateService?.enabled ?? false}
                              />
                            </div>
                            <TkText as="p" tone="muted" size="supporting" measure>
                              {t("ecommerce.shopAi.affiliateHint")}
                            </TkText>
                          </TkFormStack>
                        ),
                      },
                    ]}
                  />
                </TkSection>
              </>
            )}

            {activeTab === "warehouseMapping" && warehouseMappingAvailable && (
              <InventoryManagementTab shop={shop} />
            )}
          </TkFormStack>
        </TkModalBody>
      )}
    </TkModal>
  );
});
