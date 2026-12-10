import type { SaveConfirmationProps } from "../../../../components/rules/rules-types.js";
import { AffiliateAiTurnOffDialog } from "./AffiliateAiTurnOffDialog.js";
import { AffiliateAiTurnOnDialog } from "./AffiliateAiTurnOnDialog.js";

/** The question before AI Affiliate is saved: turning it off, or turning it on before the protected list is confirmed. */
export function AffiliateAiSaveDialog(props: SaveConfirmationProps<boolean>) {
  return props.value ? <AffiliateAiTurnOnDialog {...props} /> : <AffiliateAiTurnOffDialog {...props} />;
}
