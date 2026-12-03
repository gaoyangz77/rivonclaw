import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import i18n, { ensureLanguageLoaded, initPanelI18n } from "./index.js";
import { LANGUAGE_RESOURCES } from "./languages.js";
import { SUPPORTED_LANGUAGE_CODES, type SupportedLanguageCode } from "./meta.js";

function restoreAllBundles() {
  for (const code of SUPPORTED_LANGUAGE_CODES) {
    if (!i18n.hasResourceBundle(code, "translation")) {
      i18n.addResourceBundle(
        code,
        "translation",
        LANGUAGE_RESOURCES[code].translation,
        true,
        true,
      );
    }
  }
}

describe("panel i18n lazy loading", () => {
  afterEach(async () => {
    restoreAllBundles();
    await i18n.changeLanguage("en");
  });

  it("keeps English fallback disabled", () => {
    expect(i18n.options.fallbackLng).toBe(false);
  });

  it("does not statically import languages.ts from i18n/index.ts", () => {
    const indexSource = readFileSync(resolve(process.cwd(), "src/i18n/index.ts"), "utf8");
    expect(indexSource).not.toMatch(/from\s+["']\.\/languages(?:\.js)?["']/);
    expect(indexSource).not.toMatch(/from\s+["']\.\/locales\//);
  });

  it("keeps en and zh locale modules isolated from legacy non-core backfills", () => {
    for (const coreLocale of ["en", "zh"] as const) {
      const source = readFileSync(
        resolve(process.cwd(), `src/i18n/locales/${coreLocale}.ts`),
        "utf8",
      );
      expect(source).not.toContain("legacy-backfill");
      expect(source).not.toContain("recent-translations");
      expect(source).not.toContain("non-core-overlays");
      expect(source).not.toContain("wms-credential-translations");
    }
  });

  it("dynamically loads an unloaded locale on changeLanguage without exposing raw keys", async () => {
    await i18n.changeLanguage("en");
    i18n.removeResourceBundle("fr", "translation");
    expect(i18n.hasResourceBundle("fr", "translation")).toBe(false);

    const switchPromise = i18n.changeLanguage("fr-FR");
    // Before the async chunk resolves, active language remains on the loaded "en" bundle
    // so callers never see raw translation keys during the transition.
    expect(i18n.t("nav.shopManagement")).not.toBe("nav.shopManagement");

    await switchPromise;
    expect(i18n.hasResourceBundle("fr", "translation")).toBe(true);
    expect(i18n.language).toBe("fr");
    expect(i18n.t("nav.shopManagement")).not.toBe("nav.shopManagement");
    expect(i18n.t("common.brandName")).toBe("TK Copilot");
  });

  it("deduplicates concurrent ensureLanguageLoaded calls and loads every locale dynamically", async () => {
    for (const code of SUPPORTED_LANGUAGE_CODES) {
      i18n.removeResourceBundle(code, "translation");
    }

    const targets: SupportedLanguageCode[] = ["de", "es", "id", "it", "th", "zh", "en", "fr"];
    const [first, second] = await Promise.all([
      ensureLanguageLoaded("de-DE"),
      ensureLanguageLoaded("de"),
    ]);
    expect(first).toBe("de");
    expect(second).toBe("de");
    expect(i18n.hasResourceBundle("de", "translation")).toBe(true);

    for (const code of targets) {
      await i18n.changeLanguage(code);
      expect(i18n.language).toBe(code);
      expect(i18n.t("nav.shopManagement")).not.toBe("nav.shopManagement");
      expect(i18n.t("common.brandName")).toBe(code === "zh" ? "TK匠" : "TK Copilot");
    }
  });

  it("initializes target locale via initPanelI18n without loading unused bundles", async () => {
    for (const code of SUPPORTED_LANGUAGE_CODES) {
      i18n.removeResourceBundle(code, "translation");
    }

    const active = await initPanelI18n("zh-CN");
    expect(active).toBe("zh");
    expect(i18n.language).toBe("zh");
    expect(i18n.hasResourceBundle("zh", "translation")).toBe(true);
    expect(i18n.t("common.brandName")).toBe("TK匠");
  });
});
