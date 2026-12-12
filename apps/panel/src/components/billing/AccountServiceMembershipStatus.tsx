import { useTranslation } from "react-i18next";
import { observer } from "mobx-react-lite";
import type { BillingEntitlementStatus } from "@rivonclaw/core/models";
import { formatLocalizedDateTime } from "../../lib/format-datetime.js";
import { TkAccessCard, TkBadge } from "../design-system/index.js";
import "./AccountServiceMembershipStatus.css";

export const AccountServiceMembershipStatus = observer(function AccountServiceMembershipStatus({
  entitlement,
}: {
  entitlement: BillingEntitlementStatus;
}) {
  const { t, i18n } = useTranslation();
  return (
    <TkAccessCard
      className="account-service-membership"
      data-testid="account-service-membership"
      title={t("billing.accountCustomerService")}
      status={
        <TkBadge tone={entitlement.allowed ? "success" : "warning"}>
          {t(entitlement.allowed ? "billing.accountCoverage" : "billing.contactAdminRenewal")}
        </TkBadge>
      }
      facts={[
        {
          label: t("billing.validUntil"),
          value: formatLocalizedDateTime(entitlement.validUntil, i18n.language, undefined, "-"),
        },
        { label: t("billing.renewalMode"), value: t("billing.offlineSettlement") },
      ]}
    />
  );
});
