import { useState, type KeyboardEvent, type MouseEvent } from "react";
import { useTranslation } from "react-i18next";
import { TkCopyChip } from "../../../components/design-system/index.js";
import { useToast } from "../../../components/Toast.js";

/**
 * TikTok's shop code (the code Seller Center shows, e.g. CNUSCBWSELHP) as text in a shop table
 * cell; pressing it copies the code. Sits inside a clickable row, so it never opens the row.
 */
export function ShopCodeCopyChip({ shopCode }: { shopCode: string }) {
  const { t } = useTranslation();
  const { showToast } = useToast();
  const [copied, setCopied] = useState(false);

  async function copy(event: MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    event.stopPropagation();
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard is unavailable");
      await navigator.clipboard.writeText(shopCode);
      setCopied(true);
      showToast(t("ecommerce.table.shopCodeCopied"), "success");
      window.setTimeout(() => setCopied(false), 1200);
    } catch {
      showToast(t("ecommerce.table.copyShopCodeFailed"), "error");
    }
  }

  // Enter and Space press the chip; they must not also activate the row.
  function stopRowActivation(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === "Enter" || event.key === " ") event.stopPropagation();
  }

  return (
    <TkCopyChip
      tone="plain"
      copied={copied}
      onClick={copy}
      onKeyDown={stopRowActivation}
      aria-label={`${t("ecommerce.table.copyShopCode")} ${shopCode}`}
      title={copied ? t("ecommerce.table.shopCodeCopied") : t("ecommerce.table.copyShopCode")}
    >
      {shopCode}
    </TkCopyChip>
  );
}
