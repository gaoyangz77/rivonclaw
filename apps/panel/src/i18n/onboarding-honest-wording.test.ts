import { describe, expect, it } from "vitest";
import { ONBOARDING_ASSISTANT_TRANSLATIONS } from "./onboarding-assistant-translations.js";
import { ONBOARDING_CS_TRANSLATIONS } from "./onboarding-cs-translations.js";
import { ONBOARDING_ENTRY_TRANSLATIONS } from "./onboarding-entry-translations.js";
import { ONBOARDING_HUB_TRANSLATIONS } from "./onboarding-hub-translations.js";
import { ONBOARDING_MODULES_TRANSLATIONS } from "./onboarding-modules-translations.js";
import { SUPPORTED_LANGUAGE_CODES } from "./languages.js";

/**
 * The guided onboarding copy must not promise what the product does not do. Each phrase below was
 * a claim that did not hold (see the onboarding wording review); keep them out of every locale's
 * source of truth.
 */
const RETIRED_ZH_CLAIMS = [
  "全功能",
  "只出草稿",
  "不自动发送",
  "一键生成卖点",
  "未经你确认，绝不擅自",
  "盯盘",
  "实时拦截",
  "黄金安抚",
  "已自动开启 14 天",
  "14 天试用与 AI 额度已生效",
  "14 天试用",
  "获赠 14 天",
  "免费试用",
  "自动补偿上限",
  "立即冻结自动退款",
  "真实美区美妆演示店",
];

function collectStrings(value: unknown, out: string[] = []): string[] {
  if (typeof value === "string") out.push(value);
  else if (value && typeof value === "object") {
    for (const child of Object.values(value)) collectStrings(child, out);
  }
  return out;
}

describe("guided onboarding wording", () => {
  it("keeps retired claims out of the Chinese copy", () => {
    const text = [
      ONBOARDING_MODULES_TRANSLATIONS.zh,
      ONBOARDING_ENTRY_TRANSLATIONS.zh,
      ONBOARDING_ASSISTANT_TRANSLATIONS.zh,
      ONBOARDING_CS_TRANSLATIONS.zh,
      ONBOARDING_HUB_TRANSLATIONS.zh,
    ]
      .flatMap((bundle) => collectStrings(bundle))
      .join("\n");
    for (const claim of RETIRED_ZH_CLAIMS) {
      expect(text, claim).not.toContain(claim);
    }
  });

  it("has dropped the strings of the removed selling-point generator and the unused rewards", () => {
    for (const code of SUPPORTED_LANGUAGE_CODES) {
      const modules = ONBOARDING_MODULES_TRANSLATIONS[code].onboardingModules as Record<string, unknown>;
      const entry = ONBOARDING_ENTRY_TRANSLATIONS[code].onboardingEntry as Record<string, unknown>;
      expect(Object.keys(modules).filter((key) => key.startsWith("knowledge")), code).toEqual([]);
      for (const key of ["afterSaleBanner", "badReviewBanner", "compliantDraftHint", "adsDescription", "adsQuickReportTitle"]) {
        expect(modules, `${code}.${key}`).not.toHaveProperty(key);
      }
      expect(entry, `${code}.rewardHint`).not.toHaveProperty("rewardHint");
    }
  });

  it("never promises a 14-day trial in any supported locale", () => {
    const retired14DayPattern = /14[\s-]*(day|天|Tage|días|jours|hari|giorni|วัน)/i;
    for (const code of SUPPORTED_LANGUAGE_CODES) {
      const entryText = collectStrings(ONBOARDING_ENTRY_TRANSLATIONS[code]).join("\n");
      const assistantText = collectStrings(ONBOARDING_ASSISTANT_TRANSLATIONS[code]).join("\n");
      const hubText = collectStrings(ONBOARDING_HUB_TRANSLATIONS[code]).join("\n");
      expect(entryText, `${code} entry`).not.toMatch(retired14DayPattern);
      expect(assistantText, `${code} assistant`).not.toMatch(retired14DayPattern);
      expect(hubText, `${code} hub`).not.toMatch(retired14DayPattern);
    }
  });

  it("keeps the persona guide inside the product's real boundaries in every locale", () => {
    for (const code of SUPPORTED_LANGUAGE_CODES) {
      const hub = ONBOARDING_HUB_TRANSLATIONS[code].onboardingHub;
      // The creator follow-up runs on day 3, 7 and 12 after delivery (SAMPLE_CONTENT_FOLLOW_UP_DAY_*).
      expect(hub.cap.creatorWorkbench.desc, code).toMatch(/12/);
      // GMV Max stays read-only and US cross-border shops are not supported yet.
      expect(hub.cap.shopAnalytics.desc, code).toMatch(/GMV[ -]Max/);
      expect(hub.sandboxOps.adsLine3, code).toBeTruthy();
      expect(hub.cap.shopOauth.desc.length, code).toBeGreaterThan(20);
    }
    // The persona guide names no day count that reads like a trial length.
    const hubZh = collectStrings(ONBOARDING_HUB_TRANSLATIONS.zh).join("\n");
    expect(hubZh).not.toContain("14 天");
    expect(ONBOARDING_HUB_TRANSLATIONS.zh.onboardingHub.cap.shopOauth.desc).toContain("美区跨境店暂不支持");
    expect(ONBOARDING_HUB_TRANSLATIONS.zh.onboardingHub.sandboxOps.adsLine3).toContain("只读");
  });
});
