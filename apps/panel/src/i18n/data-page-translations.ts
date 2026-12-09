import type { SupportedLanguageCode } from "./languages.js";

/**
 * The "Data" page of Customer Service and of Affiliate (ADR-140): one sidebar page per business
 * line, with the views of the former pages as one row of tabs. The entries keep the former pages'
 * own labels (Realtime, History, Overview, Explore, Details, `nav.customerServiceExperiments`,
 * `nav.affiliateIntelligence`); new here are the page's name, the tab row's label and the
 * "Unpaid reachout" entry, which was an untranslated English string on the performance page.
 */
type DataPageTranslations = {
  nav: { customerServiceData: string; affiliateData: string };
  dataPage: { tabsLabel: string; unpaidReachout: string };
};

const labels = (
  data: string,
  tabsLabel: string,
  unpaidReachout: string,
): DataPageTranslations => ({
  nav: { customerServiceData: data, affiliateData: data },
  dataPage: { tabsLabel, unpaidReachout },
});

export const DATA_PAGE_TRANSLATIONS = {
  en: labels("Analytics", "Data views", "Unpaid order follow-up"),
  zh: labels("数据分析", "数据视图", "催付"),
  de: labels("Analysen", "Datenansichten", "Zahlungserinnerung"),
  es: labels("Análisis", "Vistas de datos", "Recordatorio de pago"),
  fr: labels("Analyses", "Vues de données", "Relance de paiement"),
  id: labels("Analitik", "Tampilan data", "Pengingat pembayaran"),
  it: labels("Analisi", "Viste dei dati", "Sollecito di pagamento"),
  th: labels("การวิเคราะห์", "มุมมองข้อมูล", "เตือนชำระเงิน"),
} as const satisfies Record<SupportedLanguageCode, DataPageTranslations>;
