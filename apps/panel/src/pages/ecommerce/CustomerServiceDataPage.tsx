import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import { DataPage } from "../../components/DataPage.js";
import { CustomerServicePerformancePage } from "./CustomerServicePerformancePage.js";
import { CustomerServiceExperimentsPage } from "./CustomerServiceExperimentsPage.js";

const CUSTOMER_SERVICE_SCOPES = [GQL.PermissionScope.CustomerService];

/**
 * Customer Service › Data: the performance page and the unpaid-order experiments page as two tabs
 * of one page. Each keeps its own content, filters and view parameters; the page header is shared.
 */
export function CustomerServiceDataPage({ defaultSection }: { defaultSection: string }) {
  const { t } = useTranslation();
  return (
    <DataPage
      title={t("nav.customerServiceData")}
      defaultSection={defaultSection}
      sections={[
        {
          id: "performance",
          label: t("nav.customerServicePerformance"),
          description: t("ecommerce.customerServicePerformance.subtitle"),
          headerProps: { "data-tutorial-id": "cs-performance-header" },
          params: ["view"],
          scopes: CUSTOMER_SERVICE_SCOPES,
        },
        {
          id: "experiments",
          label: t("nav.customerServiceExperiments"),
          description: t("ecommerce.customerServiceExperiments.subtitle"),
          headerProps: { "data-tutorial-id": "cs-experiments-header" },
          params: ["view", "experimentId", "metric", "range"],
          scopes: CUSTOMER_SERVICE_SCOPES,
        },
      ]}
    >
      {(section) =>
        section === "performance" ? (
          <CustomerServicePerformancePage />
        ) : (
          <CustomerServiceExperimentsPage />
        )
      }
    </DataPage>
  );
}
