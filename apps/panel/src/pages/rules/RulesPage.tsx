import { TkPageFrame, TkPageHeader } from "../../components/design-system/index.js";
import { SettingGroupBrowser } from "../../components/rules/SettingGroupBrowser.js";
import type { SettingGroupRegistration } from "../../components/rules/setting-group-registration.js";

interface RulesPageProps {
  title: string;
  description: string;
  groups: readonly SettingGroupRegistration[];
}

/**
 * The page of a rules page that holds nothing but shop settings (ADR-139, ADR-140): a header over
 * the setting-group browser. Customer Service rules are exactly this; Affiliate rules put the same
 * browser below the account-wide rules instead (`AffiliateRulesPage`).
 */
export function RulesPage({ title, description, groups }: RulesPageProps) {
  return (
    <TkPageFrame className="rules-page">
      <TkPageHeader data-tutorial-id="rules-header" title={title} description={description} />
      <SettingGroupBrowser groups={groups} />
    </TkPageFrame>
  );
}
