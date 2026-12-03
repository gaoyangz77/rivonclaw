import {
  LANGUAGE_META,
  SUPPORTED_LANGUAGE_CODES,
  normalizeLanguageCode,
  type LanguageMeta,
  type SupportedLanguageCode,
} from "./meta.js";
import type { TranslationResource } from "./merge-resource.js";
import {
  buildOptionResource as buildEnOptionResource,
  buildTranslation as buildEnTranslation,
} from "./locales/en.js";
import {
  buildOptionResource as buildZhOptionResource,
  buildTranslation as buildZhTranslation,
} from "./locales/zh.js";
import {
  buildOptionResource as buildDeOptionResource,
  buildTranslation as buildDeTranslation,
} from "./locales/de.js";
import {
  buildOptionResource as buildEsOptionResource,
  buildTranslation as buildEsTranslation,
} from "./locales/es.js";
import {
  buildOptionResource as buildFrOptionResource,
  buildTranslation as buildFrTranslation,
} from "./locales/fr.js";
import {
  buildOptionResource as buildIdOptionResource,
  buildTranslation as buildIdTranslation,
} from "./locales/id.js";
import {
  buildOptionResource as buildItOptionResource,
  buildTranslation as buildItTranslation,
} from "./locales/it.js";
import {
  buildOptionResource as buildThOptionResource,
  buildTranslation as buildThTranslation,
} from "./locales/th.js";

export {
  LANGUAGE_META,
  SUPPORTED_LANGUAGE_CODES,
  normalizeLanguageCode,
  type LanguageMeta,
  type SupportedLanguageCode,
};

interface LanguageOption {
  code: SupportedLanguageCode;
  label: string;
  resource: TranslationResource;
}

const LOCALE_BUILDERS: Record<
  SupportedLanguageCode,
  {
    buildOptionResource: () => TranslationResource;
    buildTranslation: () => TranslationResource;
  }
> = {
  en: { buildOptionResource: buildEnOptionResource, buildTranslation: buildEnTranslation },
  zh: { buildOptionResource: buildZhOptionResource, buildTranslation: buildZhTranslation },
  de: { buildOptionResource: buildDeOptionResource, buildTranslation: buildDeTranslation },
  es: { buildOptionResource: buildEsOptionResource, buildTranslation: buildEsTranslation },
  fr: { buildOptionResource: buildFrOptionResource, buildTranslation: buildFrTranslation },
  id: { buildOptionResource: buildIdOptionResource, buildTranslation: buildIdTranslation },
  it: { buildOptionResource: buildItOptionResource, buildTranslation: buildItTranslation },
  th: { buildOptionResource: buildThOptionResource, buildTranslation: buildThTranslation },
};

import { applyResourceOverlays } from "./locales/shared-overlays.js";
import type { TranslationResourceRecord } from "./merge-resource.js";

export const LANGUAGE_OPTIONS: readonly LanguageOption[] = LANGUAGE_META.map((meta) => ({
  code: meta.code,
  label: meta.label,
  resource: LOCALE_BUILDERS[meta.code].buildOptionResource(),
}));

export const LANGUAGE_RESOURCES = Object.fromEntries(
  LANGUAGE_OPTIONS.map((option) => [
    option.code,
    {
      translation: applyResourceOverlays(
        option.code,
        option.resource as TranslationResourceRecord,
      ),
    },
  ]),
) as Record<SupportedLanguageCode, { translation: TranslationResource }>;
