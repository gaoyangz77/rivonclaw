import { useWorkspaceViewParam } from "../../lib/workspace-tab-context.js";
import { useTranslation } from "react-i18next";
import { useEntityStore } from "../../store/EntityStoreProvider.js";
import type { TFunction } from "i18next";
import {
  AFFILIATE_ANALYTICS_DETAILS_SCOPES,
  AFFILIATE_ANALYTICS_OVERVIEW_SCOPES,
  isBusinessDeveloperOnly,
} from "../../lib/permission-scope.js";
import type { DataPageSection } from "../../components/DataPage.js";
import type { AffiliateAnalyticsShop } from "./affiliate-analytics-scope.js";
import { AffiliateExploreTab } from "./components/AffiliateExploreTab.js";
import { AffiliateDetailsTab } from "./components/AffiliateDetailsTab.js";
import { AffiliateOverviewTab } from "./components/AffiliateOverviewTab.js";
import { AffiliatePageFrame } from "../../components/affiliate-team/AffiliateUi.js";
import { TkEmptyState, TkPanel } from "../../components/design-system/index.js";
import "./AffiliateAnalyticsPage.css";
import "./components/AffiliateUi.css";

const ANALYTICS_TABS = ["OVERVIEW", "EXPLORE", "DETAILS"] as const;
type AnalyticsTab = (typeof ANALYTICS_TABS)[number];

/**
 * The analytics views as the Affiliate data page lists them: Overview and Explore for full
 * Affiliate control, Details for the business developer workspace too. The page reads the same
 * `view` parameter the tab row writes.
 */
export function affiliateAnalyticsSection(t: TFunction): DataPageSection {
  return {
    id: "analytics",
    description: t("ecommerce.affiliateAnalytics.subtitle"),
    headerProps: { "data-tutorial-id": "affiliate-analytics-header" },
    tabsProps: { "data-tutorial-id": "affiliate-analytics-tabs" },
    viewParam: "view",
    defaultView: "OVERVIEW",
    params: ["view"],
    views: [
      {
        id: "OVERVIEW",
        view: "OVERVIEW",
        label: t("ecommerce.affiliateAnalytics.overview"),
        scopes: AFFILIATE_ANALYTICS_OVERVIEW_SCOPES,
        buttonProps: { "data-tutorial-id": "affiliate-analytics-overview-tab" },
      },
      {
        id: "EXPLORE",
        view: "EXPLORE",
        label: t("ecommerce.affiliateAnalytics.explore.title"),
        scopes: AFFILIATE_ANALYTICS_OVERVIEW_SCOPES,
        buttonProps: { "data-tutorial-id": "affiliate-analytics-explore-tab" },
      },
      {
        id: "DETAILS",
        view: "DETAILS",
        label: t("ecommerce.affiliateAnalytics.details.tab"),
        scopes: AFFILIATE_ANALYTICS_DETAILS_SCOPES,
        buttonProps: { "data-tutorial-id": "affiliate-analytics-details-tab" },
      },
    ],
  };
}

export function AffiliateAnalyticsPage() {
  const { t } = useTranslation();
  const entityStore = useEntityStore();
  // The tab row is the data page's: it writes this same parameter.
  const [selectedTab] = useWorkspaceViewParam("view", ANALYTICS_TABS, "OVERVIEW");
  const user = entityStore.currentUser;
  // A business developer works from the Details tab only (ADR 085). Derived on
  // every render rather than seeded into state, so it follows the signed-in
  // user even when the page mounted before `me` arrived.
  const detailsOnly = isBusinessDeveloperOnly(user);
  const tab: AnalyticsTab = detailsOnly ? "DETAILS" : selectedTab;

  // Projected to plain DTOs during render: MST nodes must never be captured in
  // state, memos or closures (`.claude/rules/mst-react-state.md`).
  const allowed = new Set(
    entityStore.billingOverview?.shops
      .filter((item) => item.analytics.allowed)
      .map((item) => item.shopId) ?? [],
  );
  const shops: AffiliateAnalyticsShop[] = entityStore.shops
    .filter((shop) => allowed.has(shop.id))
    .map((shop) => ({
      id: shop.id,
      shopName: shop.shopName,
      alias: shop.alias,
      region: shop.region,
    }));

  if (!user) {
    return (
      <AffiliatePageFrame>
        <TkPanel as="section">
          <TkEmptyState
            title={t("ecommerce.affiliateAnalytics.signInTitle")}
            description={t("ecommerce.affiliateAnalytics.signInBody")}
          />
        </TkPanel>
      </AffiliatePageFrame>
    );
  }

  return (
    <AffiliatePageFrame className="affiliate-analytics-page">
      {shops.length === 0 ? (
        <TkPanel as="section">
          <TkEmptyState
            title={t("ecommerce.affiliateAnalytics.noEntitlementTitle")}
            description={t("ecommerce.affiliateAnalytics.noEntitlementBody")}
          />
        </TkPanel>
      ) : tab === "OVERVIEW" ? (
        <AffiliateOverviewTab shops={shops} />
      ) : tab === "EXPLORE" ? (
        <AffiliateExploreTab shops={shops} />
      ) : (
        <AffiliateDetailsTab shops={shops} businessDeveloperOnly={detailsOnly} />
      )}
    </AffiliatePageFrame>
  );
}
