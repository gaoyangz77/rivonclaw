import type { SupportedLanguageCode } from "./languages.js";

/**
 * The "Data" page of Customer Service and of Affiliate (ADR-140): one sidebar page per business
 * line, with the former pages as its tabs. The tabs keep the former pages' own labels
 * (`nav.customerServicePerformance`, `nav.customerServiceExperiments`, `nav.affiliateAnalytics`,
 * `nav.affiliateIntelligence`); only the page's name and the tab bar's label are new.
 */
type DataPageTranslations = {
  nav: { customerServiceData: string; affiliateData: string };
  dataPage: { tabsLabel: string };
};

const labels = (data: string, tabsLabel: string): DataPageTranslations => ({
  nav: { customerServiceData: data, affiliateData: data },
  dataPage: { tabsLabel },
});

export const DATA_PAGE_TRANSLATIONS = {
  en: labels("Data", "Data views"),
  zh: labels("数据", "数据视图"),
  de: labels("Daten", "Datenansichten"),
  es: labels("Datos", "Vistas de datos"),
  fr: labels("Données", "Vues de données"),
  id: labels("Data", "Tampilan data"),
  it: labels("Dati", "Viste dei dati"),
  th: labels("ข้อมูล", "มุมมองข้อมูล"),
} as const satisfies Record<SupportedLanguageCode, DataPageTranslations>;
