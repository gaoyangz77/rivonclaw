import { useEffect, useRef } from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import { TkAlert } from "../../../components/design-system/index.js";
import { shopDisplayLabel } from "../../../lib/shop-display.js";
import {
  findUsCrossBorderShops,
  isUsCrossBorderShop,
  type ShopForSellerTypeCheck,
} from "../../../lib/shop-onboarding-options.js";
import { useEntityStore } from "../../../store/EntityStoreProvider.js";
import type { PanelRootStore } from "../../../store/entity-store.js";

export interface UsCrossBorderAffiliateNoticeProps {
  /** When provided, render a warning alert for that specific selected shop if it is US Cross-Border. */
  shopId?: string;
  /** Optional shop object (useful when the caller already has a query DTO outside entityStore.shops). */
  shop?: (ShopForSellerTypeCheck & { platformShopId?: string | null }) | null;
}

/**
 * Informs sellers on Affiliate surfaces when one or more connected shops are US Cross-Border
 * (whose Creator Outreach API integration is still pending), while reaffirming that CS and other
 * shop capabilities work normally.
 */
export const UsCrossBorderAffiliateNotice = observer(function UsCrossBorderAffiliateNotice({
  shopId,
  shop,
}: UsCrossBorderAffiliateNoticeProps) {
  const { t } = useTranslation();
  const entityStore = useEntityStore() as Partial<PanelRootStore> | null | undefined;
  const fetchedPlatformAppsRef = useRef(false);

  const shops = Array.isArray(entityStore?.shops) ? entityStore.shops : [];
  const platformApps = Array.isArray(entityStore?.platformApps) ? entityStore.platformApps : [];
  const hasUsShop =
    shops.some((item) => item.region === GQL.PlatformMarket.Us) ||
    shop?.region === GQL.PlatformMarket.Us;
  const fetchPlatformApps = entityStore?.fetchPlatformApps;
  const currentUser = entityStore?.currentUser;

  useEffect(() => {
    if (
      fetchedPlatformAppsRef.current ||
      !currentUser ||
      platformApps.length > 0 ||
      !hasUsShop ||
      typeof fetchPlatformApps !== "function"
    ) {
      return;
    }
    fetchedPlatformAppsRef.current = true;
    void fetchPlatformApps().catch(() => {});
  }, [currentUser, fetchPlatformApps, hasUsShop, platformApps.length]);

  if (shopId !== undefined || shop !== undefined) {
    const targetShop = shop ?? (shopId ? shops.find((item) => item.id === shopId) : undefined);
    if (!targetShop || !isUsCrossBorderShop(targetShop, platformApps)) {
      return null;
    }
    const label = shopDisplayLabel(targetShop, targetShop.id).text;
    return (
      <TkAlert
        tone="warning"
        data-testid="affiliate-campaign-us-cb-shop-notice"
        title={t("onboardingAffiliate.usCrossBorderTitle")}
      >
        {t("onboardingAffiliate.usCrossBorderBody", { shops: label })}
      </TkAlert>
    );
  }

  const candidateShops = shops.filter(
    (item) => !item.authStatus || item.authStatus === GQL.ShopAuthStatus.Authorized,
  );
  const crossBorderShops = findUsCrossBorderShops(candidateShops, platformApps);
  if (crossBorderShops.length === 0) {
    return null;
  }

  const shopNames = crossBorderShops
    .map((item) => shopDisplayLabel(item, item.id).text)
    .join(", ");

  return (
    <TkAlert
      tone="info"
      data-testid="affiliate-us-cross-border-notice"
      title={t("onboardingAffiliate.usCrossBorderTitle")}
    >
      {t("onboardingAffiliate.usCrossBorderBody", { shops: shopNames })}
    </TkAlert>
  );
});
