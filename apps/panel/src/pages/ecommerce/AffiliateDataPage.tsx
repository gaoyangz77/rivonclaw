import { useTranslation } from "react-i18next";
import { DataPage } from "../../components/DataPage.js";
import { AFFILIATE_SUPERVISOR_SCOPES } from "../../lib/permission-scope.js";
import { AffiliateAnalyticsPage, affiliateAnalyticsSection } from "./AffiliateAnalyticsPage.js";
import {
  AffiliateIntelligencePage,
  AffiliateIntelligenceRefreshButton,
} from "./AffiliateManagementPage.js";

/**
 * Affiliate › Data: one tab row, 总览 · 探索 · 明细 (the analytics page's views) and 智能分析
 * (intelligence). Overview and Explore are for full Affiliate control and Intelligence for
 * supervisors; a business developer is left with Details (as on the analytics page before), so no
 * tab row.
 */
export function AffiliateDataPage({ defaultSection }: { defaultSection: string }) {
  const { t } = useTranslation();
  return (
    <DataPage
      title={t("nav.affiliateData")}
      defaultSection={defaultSection}
      sections={[
        affiliateAnalyticsSection(t),
        {
          id: "intelligence",
          description: t("ecommerce.affiliateWorkspace.mlInsightsHint"),
          headerProps: { "data-tutorial-id": "affiliate-intelligence-header" },
          params: ["scope"],
          views: [
            {
              id: "intelligence",
              label: t("nav.affiliateIntelligence"),
              scopes: AFFILIATE_SUPERVISOR_SCOPES,
            },
          ],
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
