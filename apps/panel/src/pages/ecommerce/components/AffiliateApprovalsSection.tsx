import { useTranslation } from "react-i18next";
import { AffiliateApprovalPolicyPanel } from "./AffiliateApprovalPolicyPanel.js";

/**
 * Which actions of the Affiliate AI need a person's approval, for every shop under the seller
 * account: the heading of the policy block and the policies themselves.
 */
export function AffiliateApprovalsSection() {
  const { t } = useTranslation();
  return (
    <section className="affiliate-team-policy-section is-open">
      <div className="affiliate-team-policy-heading">
        <div>
          <span className="affiliate-team-eyebrow">{t("ecommerce.affiliateWorkspace.policies.title")}</span>
          <h2>
            {t("ecommerce.affiliateTeam.globalApprovalPolicies", {
              defaultValue: "Account-wide approval policies",
            })}
          </h2>
        </div>
        <div className="affiliate-team-policy-heading-aside">
          <p>
            {t("ecommerce.affiliateTeam.globalApprovalPoliciesHint", {
              defaultValue:
                "Applies to every Affiliate shop under this seller account. SEND_MESSAGE rules review the exact draft before provider delivery.",
            })}
          </p>
        </div>
      </div>
      <div className="affiliate-team-policy-content">
        <AffiliateApprovalPolicyPanel />
      </div>
    </section>
  );
}
