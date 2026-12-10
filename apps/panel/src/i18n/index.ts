import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import {
  SUPPORTED_LANGUAGE_CODES,
  normalizeLanguageCode,
  type SupportedLanguageCode,
} from "./meta.js";
import type { TranslationResource } from "./merge-resource.js";

type LocaleModuleLoader = () => Promise<{ buildTranslation: () => TranslationResource }>;

// One chunk per language: `vite-locale-bundles.ts` compiles each locale's
// merged resource at build time, so a user downloads only their own language.
const LOCALE_LOADERS: Record<SupportedLanguageCode, LocaleModuleLoader> = {
  en: () => import("virtual:panel-locale/en"),
  zh: () => import("virtual:panel-locale/zh"),
  de: () => import("virtual:panel-locale/de"),
  es: () => import("virtual:panel-locale/es"),
  fr: () => import("virtual:panel-locale/fr"),
  id: () => import("virtual:panel-locale/id"),
  it: () => import("virtual:panel-locale/it"),
  th: () => import("virtual:panel-locale/th"),
};

const inFlightLoads = new Map<SupportedLanguageCode, Promise<void>>();

const initialLng =
  typeof navigator !== "undefined" ? normalizeLanguageCode(navigator.language) : "en";

i18n.use(initReactI18next).init({
  resources: {},
  lng: initialLng,
  supportedLngs: SUPPORTED_LANGUAGE_CODES,
  fallbackLng: false,
  load: "languageOnly",
  interpolation: { escapeValue: false },
});

const rawChangeLanguage = i18n.changeLanguage.bind(i18n);
let latestLanguageSwitchId = 0;

export async function ensureLanguageLoaded(
  lng: string | undefined | null,
): Promise<SupportedLanguageCode> {
  const code = normalizeLanguageCode(lng);
  if (i18n.hasResourceBundle(code, "translation")) {
    return code;
  }

  let pending = inFlightLoads.get(code);
  if (!pending) {
    pending = LOCALE_LOADERS[code]()
      .then((mod) => {
        if (!i18n.hasResourceBundle(code, "translation")) {
          i18n.addResourceBundle(code, "translation", mod.buildTranslation(), true, true);
        }
      })
      .finally(() => {
        inFlightLoads.delete(code);
      });
    inFlightLoads.set(code, pending);
  }
  await pending;
  return code;
}

i18n.changeLanguage = (async (
  lng?: string,
  callback?: Parameters<typeof rawChangeLanguage>[1],
) => {
  const switchId = ++latestLanguageSwitchId;
  const code = await ensureLanguageLoaded(lng ?? i18n.language);
  if (switchId !== latestLanguageSwitchId) {
    return i18n.getFixedT(i18n.language);
  }
  return rawChangeLanguage(code, callback);
}) as typeof i18n.changeLanguage;

export async function initPanelI18n(
  initialLocale?: string | null,
): Promise<SupportedLanguageCode> {
  const target = normalizeLanguageCode(
    initialLocale ?? (typeof navigator !== "undefined" ? navigator.language : "en"),
  );
  await ensureLanguageLoaded(target);
  if (i18n.language !== target) {
    await rawChangeLanguage(target);
  }
  return target;
}

export default i18n;
