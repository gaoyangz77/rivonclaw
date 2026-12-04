import { useTranslation } from "react-i18next";
import { TkSection } from "../../../components/design-system/index.js";
import { AffiliateApprovalPolicyPanel } from "./AffiliateApprovalPolicyPanel.js";
import { AffiliateCreatorBusinessSettingsPanel } from "./AffiliateCreatorBusinessSettingsPanel.js";
import { AffiliateMessageLookbackPanel } from "./AffiliateMessageLookbackPanel.js";

/**
 * The Affiliate rules that hold for the whole seller account, whatever the shop: how far back an
 * unreplied Creator message still counts, which actions need a person's approval, and which
 * events assign a Creator to a BD.
 */
export function AffiliateAccountRulesSection() {
  const { t } = useTranslation();
  return (
    <TkSection
      headingLevel={2}
      title={t("ecommerce.affiliateRules.accountRulesTitle")}
      description={t("ecommerce.affiliateRules.accountRulesDescription")}
      className="affiliate-team-tokens affiliate-rules-account"
      data-tutorial-id="affiliate-rules-account"
    >
      <AffiliateMessageLookbackPanel />
      <section className="affiliate-team-policy-section is-open">
        <div className="affiliate-team-policy-heading">
          <div>
            <span className="affiliate-team-eyebrow">
              {t("ecommerce.affiliateWorkspace.policies.title")}
            </span>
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
      <div className="affiliate-rules-business">
        <AffiliateCreatorBusinessSettingsPanel />
      </div>
    </TkSection>
  );
}
