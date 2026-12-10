import { useState } from "react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import {
  TkAlert,
  TkButton,
  TkLoadingState,
  TkPageFrame,
  TkPageHeader,
  TkStack,
  TkTabs,
} from "../../components/design-system/index.js";
import { useEntityStore } from "../../store/EntityStoreProvider.js";
import { useWorkspaceViewParam } from "../../lib/workspace-tab-context.js";
import { CommissionPanel } from "./components/CommissionPanel.js";
import { CustomerDetailModal } from "./components/CustomerDetailModal.js";
import { CustomersPanel } from "./components/CustomersPanel.js";
import { AliasDialog } from "./components/AliasDialog.js";
import { EmptyCustomers } from "./components/EmptyCustomers.js";
import { InvitePanel } from "./components/InvitePanel.js";
import { PartnerStats } from "./components/PartnerStats.js";
import { useCustomerDirectory } from "./hooks/useCustomerDirectory.js";
import { usePartnerCommissions } from "./hooks/usePartnerCommissions.js";
import { usePartnerCustomers } from "./hooks/usePartnerCustomers.js";
import { usePartnerSummary } from "./hooks/usePartnerSummary.js";
import "./partner.css";
import { customerTotal } from "./partner-utils.js";

const TABS = ["customers", "commissions"] as const;

/**
 * The agent's page (ADR-153): the customers they invited, what each pays and when the plan ends, and
 * the commission booked. The invite link is on top; the numbers, the two tabs and the dialogs
 * follow once there is a customer. Only an agent sees the route; the backend reads are agent-only too.
 */
export const PartnerCustomersPage = observer(function PartnerCustomersPage() {
  const { t } = useTranslation();
  const user = useEntityStore().currentUser;
  // The invite code is a primitive read while rendering; the user node is replaced on every `me` ingestion.
  const inviteCode = user?.agent?.active ? (user.agent.inviteCode ?? null) : null;

  const [tab, setTab] = useWorkspaceViewParam("tab", TABS, "customers");
  const summary = usePartnerSummary();
  const customers = usePartnerCustomers();
  const directory = useCustomerDirectory();
  const commissions = usePartnerCommissions();
  // Which customer's record or name dialog is open: ids only, the records are read when shown.
  const [detailId, setDetailId] = useState<string | null>(null);
  const [aliasId, setAliasId] = useState<string | null>(null);
  // Read once, so every row measures "ends in" from the same moment.
  const [now] = useState(() => Date.now());

  const aliasOf = (customerUserId: string): string =>
    (customers.rows.find((row) => row.customerUserId === customerUserId) ??
      directory.customers.find((entry) => entry.customerUserId === customerUserId))?.alias ?? "";

  const hasCustomers = summary.summary !== null && customerTotal(summary.summary.counts) > 0;

  return (
    <TkPageFrame>
      <TkPageHeader title={t("partner.title")} description={t("partner.description")} />
      {inviteCode ? <InvitePanel inviteCode={inviteCode} /> : null}

      {summary.error && !summary.summary ? (
        <TkAlert
          tone="danger"
          actions={
            <TkButton size="sm" variant="secondary" onClick={() => void summary.refetch()}>
              {t("partner.retry")}
            </TkButton>
          }
        >
          {t("partner.loadFailed")}
        </TkAlert>
      ) : !summary.summary ? (
        <TkLoadingState label={t("common.loading")} />
      ) : !hasCustomers ? (
        <EmptyCustomers inviteCode={inviteCode} />
      ) : (
        <>
          <PartnerStats summary={summary.summary} />
          <TkTabs
            label={t("partner.tabs.label")}
            idPrefix="partner-tab"
            items={[
              {
                id: "customers",
                label: t("partner.tabs.customers"),
                buttonProps: { "aria-controls": "partner-panel-customers" },
              },
              {
                id: "commissions",
                label: t("partner.tabs.commissions"),
                buttonProps: { "aria-controls": "partner-panel-commissions" },
              },
            ]}
            value={tab}
            onChange={(value) => setTab(value as (typeof TABS)[number])}
          />
          {tab === "customers" ? (
            <TkStack id="partner-panel-customers" role="tabpanel" aria-labelledby="partner-tab-customers">
              <CustomersPanel
                customers={customers}
                now={now}
                onOpen={setDetailId}
                onEditAlias={setAliasId}
              />
            </TkStack>
          ) : (
            <TkStack
              id="partner-panel-commissions"
              role="tabpanel"
              aria-labelledby="partner-tab-commissions"
            >
              {/* The customer filter lists every customer: without the directory it would be incomplete. */}
              {directory.error ? (
                <TkAlert
                  tone="danger"
                  actions={
                    <TkButton size="sm" variant="secondary" onClick={() => void directory.refetch()}>
                      {t("partner.retry")}
                    </TkButton>
                  }
                >
                  {t("partner.loadFailed")}
                </TkAlert>
              ) : null}
              <CommissionPanel commissions={commissions} directory={directory.customers} />
            </TkStack>
          )}
        </>
      )}

      {detailId ? (
        <CustomerDetailModal
          key={`detail-${detailId}`}
          customerUserId={detailId}
          now={now}
          onClose={() => setDetailId(null)}
          onEditAlias={() => setAliasId(detailId)}
        />
      ) : null}
      {aliasId ? (
        <AliasDialog
          key={`alias-${aliasId}`}
          customerUserId={aliasId}
          initialAlias={aliasOf(aliasId)}
          onClose={() => setAliasId(null)}
        />
      ) : null}
    </TkPageFrame>
  );
});
