import { useTranslation } from "react-i18next";
import { SettingGroupBrowser } from "../../components/rules/SettingGroupBrowser.js";
import { AffiliatePageFrame, AffiliatePageHeader } from "./components/AffiliateUi.js";
import "./components/AffiliateUi.css";
import { AFFILIATE_RULES_ENTRIES } from "./affiliate-rules-entries.js";
import "./AffiliateRulesPage.css";

/**
 * Creator rules (ADR-140): what the Affiliate AI may do. A header over the shared setting-group
 * browser, as Customer Service rules are: the AI Affiliate switch (ADR-141) and the settings a
 * shop may except, then the rules that hold for the whole account.
 */
export function AffiliateRulesPage() {
  const { t } = useTranslation();
  return (
    <AffiliatePageFrame className="affiliate-rules-page">
      <AffiliatePageHeader
        data-tutorial-id="affiliate-rules-header"
        title={t("ecommerce.affiliateRules.title")}
        subtitle={t("ecommerce.affiliateRules.subtitle")}
      />
      <SettingGroupBrowser groups={AFFILIATE_RULES_ENTRIES} />
    </AffiliatePageFrame>
  );
}
