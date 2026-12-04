import { useTranslation } from "react-i18next";
import { DataPage } from "../../components/DataPage.js";
import { AFFILIATE_SUPERVISOR_SCOPES, AFFILIATE_WORKSPACE_SCOPES } from "../../lib/permission-scope.js";
import { AffiliateAnalyticsPage } from "./AffiliateAnalyticsPage.js";
import {
  AffiliateIntelligencePage,
  AffiliateIntelligenceRefreshButton,
} from "./AffiliateManagementPage.js";

/**
 * Affiliate › Data: analytics and intelligence as two tabs of one page. Intelligence is for
 * Affiliate supervisors; a business developer gets the page with the analytics tab only (and
 * inside it the Details view, as before), so no tab bar.
 */
export function AffiliateDataPage({ defaultSection }: { defaultSection: string }) {
  const { t } = useTranslation();
  return (
    <DataPage
      title={t("nav.affiliateData")}
      defaultSection={defaultSection}
      sections={[
        {
          id: "analytics",
          label: t("nav.affiliateAnalytics"),
          description: t("ecommerce.affiliateAnalytics.subtitle"),
          headerProps: { "data-tutorial-id": "affiliate-analytics-header" },
          params: ["view"],
          scopes: AFFILIATE_WORKSPACE_SCOPES,
        },
        {
          id: "intelligence",
          label: t("nav.affiliateIntelligence"),
          description: t("ecommerce.affiliateWorkspace.mlInsightsHint"),
          headerProps: { "data-tutorial-id": "affiliate-intelligence-header" },
          params: ["scope"],
          scopes: AFFILIATE_SUPERVISOR_SCOPES,
          actions: <AffiliateIntelligenceRefreshButton />,
        },
      ]}
    >
      {(section) =>
        section === "analytics" ? <AffiliateAnalyticsPage /> : <AffiliateIntelligencePage />
      }
    </DataPage>
  );
}
