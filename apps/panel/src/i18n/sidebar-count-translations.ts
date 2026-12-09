import type { SupportedLanguageCode } from "./languages.js";

/**
 * What a screen reader says after a sidebar entry that shows a count. The sentence ends in the
 * number, so no language needs plural forms.
 */
function labels(toHandle: string, shopsNeedAttention: string) {
  return { nav: { countToHandle: toHandle, countNeedsCheck: shopsNeedAttention } };
}

export const SIDEBAR_COUNT_TRANSLATIONS = {
  en: labels("To handle: {{number}}", "Stores needing attention: {{number}}"),
  zh: labels("待处理：{{number}}", "需要关注的店铺：{{number}}"),
  de: labels("Zu bearbeiten: {{number}}", "Shops mit Handlungsbedarf: {{number}}"),
  es: labels("Por gestionar: {{number}}", "Tiendas que requieren atención: {{number}}"),
  fr: labels("À traiter : {{number}}", "Boutiques à vérifier : {{number}}"),
  id: labels("Perlu ditangani: {{number}}", "Toko yang perlu diperhatikan: {{number}}"),
  it: labels("Da gestire: {{number}}", "Negozi che richiedono attenzione: {{number}}"),
  th: labels("ต้องจัดการ: {{number}}", "ร้านค้าที่ต้องดูแล: {{number}}"),
} satisfies Record<SupportedLanguageCode, ReturnType<typeof labels>>;
