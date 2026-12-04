import { useTranslation } from "react-i18next";
import { TkSection } from "../../../components/design-system/index.js";
import { SettingGroupBrowser } from "../../../components/rules/SettingGroupBrowser.js";
import type { SettingGroupRegistration } from "../../../components/rules/setting-group-registration.js";

/**
 * The Affiliate settings that hold for the account and that a shop can except: each registered
 * group shows the account's default and the shops that follow or override it (ADR-139). The
 * section is the shared rules shell, so it only needs groups to appear; with none registered it
 * renders nothing.
 */
export function AffiliateShopExceptionSettings({
  groups,
}: {
  groups: readonly SettingGroupRegistration[];
}) {
  const { t } = useTranslation();
  if (groups.length === 0) return null;
  return (
    <TkSection
      headingLevel={2}
      title={t("ecommerce.affiliateRules.shopExceptionsTitle")}
      description={t("ecommerce.affiliateRules.shopExceptionsDescription")}
      className="affiliate-rules-exceptions"
      data-tutorial-id="affiliate-rules-exceptions"
    >
      <SettingGroupBrowser groups={groups} />
    </TkSection>
  );
}
