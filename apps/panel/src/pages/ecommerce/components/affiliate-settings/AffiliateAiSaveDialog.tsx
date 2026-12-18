import type { SaveConfirmationProps } from "../../../../components/rules/rules-types.js";
import { newlyDirectSend, newlyDisabledScopes, type AffiliateAiValue } from "../../affiliate-ai-values.js";
import { useAffiliateProtectedListConfirmation } from "../../hooks/useAffiliateProtectedListConfirmation.js";
import { AffiliateAiDirectSendDialog } from "./AffiliateAiDirectSendDialog.js";
import { AffiliateAiScopeOffDialog } from "./AffiliateAiScopeOffDialog.js";
import { AffiliateAiTurnOffDialog } from "./AffiliateAiTurnOffDialog.js";
import { AffiliateAiTurnOnDialog } from "./AffiliateAiTurnOnDialog.js";

/**
 * The question before AI Affiliate is saved: turning it off, turning it on before the protected
 * list is confirmed, (with the AI staying on) switching a kind of work off, or (ADR-181) sending
 * video reminders without review. A save that needs several of these asks once: the first dialog
 * here carries the direct-send paragraphs after its own.
 */
export function AffiliateAiSaveDialog(props: SaveConfirmationProps<AffiliateAiValue>) {
  const { confirmation } = useAffiliateProtectedListConfirmation();
  if (!props.value.enabled) return <AffiliateAiTurnOffDialog {...props} />;
  if (confirmation !== "confirmed") return <AffiliateAiTurnOnDialog {...props} />;
  return newlyDisabledScopes(props.value, props.saved).length === 0 && newlyDirectSend(props.value, props.saved) ? (
    <AffiliateAiDirectSendDialog {...props} />
  ) : (
    <AffiliateAiScopeOffDialog {...props} />
  );
}
