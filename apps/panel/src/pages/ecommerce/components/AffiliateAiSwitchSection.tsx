import { RulesLoadGate } from "../../../components/rules/RulesLoadGate.js";
import { AFFILIATE_AI_ENABLED_REGISTRATION } from "../affiliate-setting-groups.js";

/**
 * AI Affiliate (ADR-141) at the top of the Creator rules page: the one switch that says whether the AI
 * handles creator business, as an account setting with the shops that differ. It is the shared
 * setting-group section on its own, so it loads the shops and defaults itself.
 */
export function AffiliateAiSwitchSection() {
  const { Section } = AFFILIATE_AI_ENABLED_REGISTRATION;
  return (
    <section data-tutorial-id="affiliate-rules-ai-switch">
      <RulesLoadGate>
        <Section />
      </RulesLoadGate>
    </section>
  );
}
