import { useTranslation } from "react-i18next";
import { TkPanel, TkPanelBody, TkPanelHeader } from "../../../components/design-system/index.js";
import { AffiliateApprovalPolicyPanel } from "./AffiliateApprovalPolicyPanel.js";

/**
 * Which actions of the Affiliate AI need a person's approval, for every shop under the seller
 * account: the heading of the policy block and the policies themselves.
 */
export function AffiliateApprovalsSection() {
  const { t } = useTranslation();
  return (
    <TkPanel as="section" padding="none">
      <TkPanelHeader
        eyebrow={t("ecommerce.affiliateWorkspace.policies.title")}
        title={t("ecommerce.affiliateTeam.globalApprovalPolicies", {
          defaultValue: "Account-wide approval policies",
        })}
        description={t("ecommerce.affiliateTeam.globalApprovalPoliciesHint", {
          defaultValue:
            "Applies to every Affiliate shop under this seller account. SEND_MESSAGE rules review the exact draft before provider delivery.",
        })}
      />
      <TkPanelBody>
        <AffiliateApprovalPolicyPanel />
      </TkPanelBody>
    </TkPanel>
  );
}
