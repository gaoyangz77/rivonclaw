import { Check, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { TkBadge, TkCluster, TkText, TkVisuallyHidden } from "../design-system/index.js";

/** One place an instruction text is, or is not, read. */
export interface UsedForItem {
  used: boolean;
  text: string;
}

/**
 * "Used for": says where the text of one setting group is read and where it is not, so the seller
 * writes each instruction in the place that uses it (ADR-143). A place that does not use it names
 * the place that does. Built from design-system pieces only: a `TkCluster` of `TkBadge`s.
 */
export function UsedForStrip({ items }: { items: readonly UsedForItem[] }) {
  const { t } = useTranslation();
  return (
    <TkCluster role="group" aria-label={t("shopSettings.usedFor.title")}>
      <TkText tone="secondary">
        <strong>{t("shopSettings.usedFor.title")}</strong>
      </TkText>
      {items.map((item) => (
        <TkBadge key={item.text} tone={item.used ? "success" : "neutral"}>
          {item.used ? <Check size={12} aria-hidden="true" /> : <X size={12} aria-hidden="true" />}
          <TkVisuallyHidden>{t(item.used ? "shopSettings.usedFor.yes" : "shopSettings.usedFor.no")}</TkVisuallyHidden>
          {item.text}
        </TkBadge>
      ))}
    </TkCluster>
  );
}
