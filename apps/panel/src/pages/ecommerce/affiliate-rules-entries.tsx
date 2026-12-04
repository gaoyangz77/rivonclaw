import {
  registerAccountEntry,
  type SettingGroupRegistration,
} from "../../components/rules/setting-group-registration.js";
import { TkFormStack } from "../../components/design-system/index.js";
import { AffiliateAiEnablementGate } from "./components/AffiliateAiEnablementGate.js";
import { AffiliateApprovalsSection } from "./components/AffiliateApprovalsSection.js";
import { AffiliateCreatorBusinessSettingsPanel } from "./components/AffiliateCreatorBusinessSettingsPanel.js";
import { AffiliateMessageLookbackPanel } from "./components/AffiliateMessageLookbackPanel.js";
import { AFFILIATE_SAMPLE_REVIEW_REGISTRATION } from "./affiliate-sample-review-entry.js";
import { AFFILIATE_AI_ENABLED_REGISTRATION, AFFILIATE_SETTING_GROUPS } from "./affiliate-setting-groups.js";

const { Section: AiEnabledSection } = AFFILIATE_AI_ENABLED_REGISTRATION;

/** AI 达人: the one-off set-up gate above the switch's account setting and the shops that differ. */
function AiEnabledWithGateSection() {
  return (
    <TkFormStack>
      <AffiliateAiEnablementGate />
      <div data-tutorial-id="affiliate-rules-ai-switch">
        <AiEnabledSection />
      </div>
    </TkFormStack>
  );
}

/**
 * The account-wide rules own the Affiliate team styles' token aliases, so each opts in with
 * `affiliate-team-tokens` on the element that wraps it.
 */
function ApprovalsEntrySection() {
  return (
    <div className="affiliate-team-tokens affiliate-rules-approvals" data-tutorial-id="affiliate-rules-approvals">
      <AffiliateApprovalsSection />
    </div>
  );
}

function BdTeamEntrySection() {
  return (
    <div className="affiliate-team-tokens" data-tutorial-id="affiliate-rules-bd-team">
      <AffiliateCreatorBusinessSettingsPanel />
    </div>
  );
}

function MessageLookbackEntrySection() {
  return (
    <div className="affiliate-team-tokens" data-tutorial-id="affiliate-rules-message-lookback">
      <AffiliateMessageLookbackPanel />
    </div>
  );
}

/**
 * The entries of the Creator rules page, in list order (ADR-140, ADR-143): the AI 达人 switch,
 * 样品审核 (with the minimum expected sales below it), the other detail settings a shop may except,
 * then the rules that hold the same for every shop. Adding a rule is
 * one registration here, as Customer Service does in `pages/rules/setting-groups.tsx` and
 * `pages/rules/per-shop-entries.tsx`; translations of an account-only entry live under
 * `shopSettings.accountOnly.<id>`.
 */
export const AFFILIATE_RULES_ENTRIES: readonly SettingGroupRegistration[] = [
  { ...AFFILIATE_AI_ENABLED_REGISTRATION, Section: AiEnabledWithGateSection },
  AFFILIATE_SAMPLE_REVIEW_REGISTRATION,
  ...AFFILIATE_SETTING_GROUPS,
  registerAccountEntry("affiliateApprovals", ApprovalsEntrySection),
  registerAccountEntry("affiliateBdTeam", BdTeamEntrySection),
  registerAccountEntry("affiliateMessageLookback", MessageLookbackEntrySection),
];
