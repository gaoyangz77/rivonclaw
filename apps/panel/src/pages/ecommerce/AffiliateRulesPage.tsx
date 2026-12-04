import { useTranslation } from "react-i18next";
import { AffiliateAccountRulesSection } from "./components/AffiliateAccountRulesSection.js";
import { AffiliateAiSwitchSection } from "./components/AffiliateAiSwitchSection.js";
import { AffiliateAiEnablementGate } from "./components/AffiliateAiEnablementGate.js";
import { AffiliateShopExceptionSettings } from "./components/AffiliateShopExceptionSettings.js";
import { AffiliatePageFrame, AffiliatePageHeader } from "./components/AffiliateUi.js";
import "./components/AffiliateUi.css";
import { AFFILIATE_SETTING_GROUPS } from "./affiliate-setting-groups.js";
import "./AffiliateRulesPage.css";

/**
 * Creator rules (ADR-140): what the Affiliate AI may do. Top to bottom: the AI Affiliate switch
 * (ADR-141), whether the AI is set up, the rules that hold for the whole account, and the settings a shop may except.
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
      <div className="affiliate-rules-ai-switch">
        <AffiliateAiSwitchSection />
      </div>
      <AffiliateAiEnablementGate />
      <AffiliateAccountRulesSection />
      <AffiliateShopExceptionSettings groups={AFFILIATE_SETTING_GROUPS} />
    </AffiliatePageFrame>
  );
}
