import { useTranslation } from "react-i18next";
import { RulesGuideBanner } from "../../components/onboarding/ModuleNuxBanner.js";
import { RulesPage } from "./RulesPage.js";
import { CUSTOMER_SERVICE_SETTING_GROUPS } from "./setting-groups.js";

/** Customer Service rules (ADR-139, ADR-140): the setting groups of the Customer Service agent. */
export function CustomerServiceRulesPage() {
  const { t } = useTranslation();
  return (
    <RulesPage
      title={t("shopSettings.pageTitle")}
      description={t("shopSettings.pageDescription")}
      groups={CUSTOMER_SERVICE_SETTING_GROUPS}
      banner={
        <RulesGuideBanner
          moduleKey="csRulesPageNux"
          badgeLabel={t("onboardingModules.csRulesGuideBadge")}
          title={t("onboardingModules.csRulesGuideTitle")}
          description={t("onboardingModules.csRulesGuideDesc")}
        />
      }
    />
  );
}
