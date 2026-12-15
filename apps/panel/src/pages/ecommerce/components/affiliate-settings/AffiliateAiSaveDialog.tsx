import type { SaveConfirmationProps } from "../../../../components/rules/rules-types.js";
import type { AffiliateAiValue } from "../../affiliate-ai-values.js";
import { useAffiliateProtectedListConfirmation } from "../../hooks/useAffiliateProtectedListConfirmation.js";
import { AffiliateAiScopeOffDialog } from "./AffiliateAiScopeOffDialog.js";
import { AffiliateAiTurnOffDialog } from "./AffiliateAiTurnOffDialog.js";
import { AffiliateAiTurnOnDialog } from "./AffiliateAiTurnOnDialog.js";

/**
 * The question before AI Affiliate is saved: turning it off, turning it on before the protected
 * list is confirmed, or (with the AI staying on) switching a kind of work off.
 */
export function AffiliateAiSaveDialog(props: SaveConfirmationProps<AffiliateAiValue>) {
  const { confirmation } = useAffiliateProtectedListConfirmation();
  if (!props.value.enabled) return <AffiliateAiTurnOffDialog {...props} />;
  return confirmation === "confirmed" ? (
    <AffiliateAiScopeOffDialog {...props} />
  ) : (
    <AffiliateAiTurnOnDialog {...props} />
  );
}
