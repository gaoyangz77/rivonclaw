import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import { RulesGuideBanner } from "../../components/onboarding/ModuleNuxBanner.js";
import { SettingGroupBrowser } from "../../components/rules/SettingGroupBrowser.js";
import {
  AffiliatePageFrame,
  AffiliatePageHeader,
} from "../../components/affiliate-team/AffiliateUi.js";
import { useEntityStore } from "../../store/EntityStoreProvider.js";
import "./components/AffiliateUi.css";
import { AffiliateLifecycleValueStrip } from "./components/AffiliateLifecycleValueStrip.js";
import { AFFILIATE_RULES_ENTRIES } from "./affiliate-rules-entries.js";

/**
 * Creator rules (ADR-140): what the Affiliate AI may do. A header over the shared setting-group
 * browser, as Customer Service rules are: the AI Affiliate switch (ADR-141) and the settings a
 * shop may except, then the rules that hold for the whole account.
 */
export const AffiliateRulesPage = observer(function AffiliateRulesPage() {
  const { t } = useTranslation();
  const entityStore = useEntityStore();
  return (
    <AffiliatePageFrame className="affiliate-rules-page">
      <AffiliatePageHeader
        data-tutorial-id="affiliate-rules-header"
        title={t("ecommerce.affiliateRules.title")}
        subtitle={t("ecommerce.affiliateRules.subtitle")}
      />
      <RulesGuideBanner
        moduleKey="affiliateRulesPageNux"
        badgeLabel={t("onboardingModules.affiliateRulesGuideBadge")}
        title={t("onboardingModules.affiliateRulesGuideTitle")}
        description={t("onboardingModules.affiliateRulesGuideDesc")}
      />
      <AffiliateLifecycleValueStrip
        surface="rules"
        shops={(entityStore.shops ?? []) as readonly {
          id: string;
          platform?: string | null;
          authStatus?: string | null;
          services?: {
            affiliateService?: {
              enabled?: boolean | null;
              disabledScopes?: readonly string[] | null;
            } | null;
          } | null;
        }[]}
        permissions={{
          canManageProtections: true,
          canManageRules: true,
          canViewAnalytics: true,
          canViewCreators: true,
        }}
      />
      <SettingGroupBrowser groups={AFFILIATE_RULES_ENTRIES} />
    </AffiliatePageFrame>
  );
});
