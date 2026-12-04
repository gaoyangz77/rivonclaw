import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import { DataPage } from "../../components/DataPage.js";
import { CustomerServicePerformancePage } from "./CustomerServicePerformancePage.js";
import { CustomerServiceExperimentsPage } from "./CustomerServiceExperimentsPage.js";

const CUSTOMER_SERVICE_SCOPES = [GQL.PermissionScope.CustomerService];

/**
 * Customer Service › Data: one tab row, 实时 · 历史 · 催付 (the performance page's views) and
 * 催付实验 (the experiments page). Each former page keeps its content, filters and view parameters;
 * the row, which they used to draw themselves, is the page's.
 */
export function CustomerServiceDataPage({ defaultSection }: { defaultSection: string }) {
  const { t } = useTranslation();
  const view = (id: string, label: string) => ({
    id,
    label,
    view: id,
    scopes: CUSTOMER_SERVICE_SCOPES,
  });
  return (
    <DataPage
      title={t("nav.customerServiceData")}
      defaultSection={defaultSection}
      sections={[
        {
          id: "performance",
          description: t("ecommerce.customerServicePerformance.subtitle"),
          headerProps: { "data-tutorial-id": "cs-performance-header" },
          tabsProps: { "data-tutorial-id": "cs-performance-tabs" },
          viewParam: "view",
          defaultView: "realtime",
          params: ["view"],
          views: [
            view("realtime", t("ecommerce.customerServicePerformance.tabs.realtime")),
            view("history", t("ecommerce.customerServicePerformance.tabs.history")),
            view("unpaid", t("dataPage.unpaidReachout")),
          ],
        },
        {
          id: "experiments",
          description: t("ecommerce.customerServiceExperiments.subtitle"),
          headerProps: { "data-tutorial-id": "cs-experiments-header" },
          params: ["view", "experimentId", "metric", "range"],
          views: [
            {
              id: "experiments",
              label: t("nav.customerServiceExperiments"),
              scopes: CUSTOMER_SERVICE_SCOPES,
            },
          ],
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
