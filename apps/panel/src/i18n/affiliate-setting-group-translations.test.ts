import { describe, expect, it } from "vitest";
import { SUPPORTED_LANGUAGE_CODES } from "./languages.js";
import i18n from "./index.js";
import { AFFILIATE_SETTING_GROUP_TRANSLATIONS } from "./affiliate-setting-group-translations.js";

function leaves(value: unknown, prefix = ""): Array<[string, string]> {
  if (typeof value === "string") return [[prefix, value]];
  return Object.entries(value as object).flatMap(([key, child]) =>
    leaves(child, prefix ? `${prefix}.${key}` : key),
  );
}

const variables = (text: string) => [...text.matchAll(/{{\s*\w+\s*}}/g)].map((m) => m[0]).sort();

describe("Affiliate setting group translations", () => {
  const english = leaves(AFFILIATE_SETTING_GROUP_TRANSLATIONS.en);

  it("covers every supported language", () => {
    expect(Object.keys(AFFILIATE_SETTING_GROUP_TRANSLATIONS).sort()).toEqual(
      [...SUPPORTED_LANGUAGE_CODES].sort(),
    );
  });

  it.each([...SUPPORTED_LANGUAGE_CODES])("resolves every key in %s, with the same variables", (code) => {
    const t = i18n.getFixedT(code);
    for (const [key, source] of english) {
      const text = t(key);
      expect(text, `${code} ${key}`).not.toBe(key);
      expect(text.trim(), `${code} ${key}`).not.toBe("");
      expect(variables(text), `${code} ${key}`).toEqual(variables(source));
    }
  });

  it("joins the shared shell's group translations instead of replacing them", () => {
    const t = i18n.getFixedT("en");
    expect(t("shopSettings.groups.csBusinessPrompt.title")).not.toBe("shopSettings.groups.csBusinessPrompt.title");
    expect(t("shopSettings.groups.affiliateBusinessPrompt.title")).toBe("Creator business prompt");
  });

  it("uses the product owner's Chinese terms", () => {
    const zh = i18n.getFixedT("zh");
    expect(zh("shopSettings.groups.affiliateBusinessPrompt.title")).toBe("达人业务提示词");
    expect(zh("shopSettings.groups.affiliateDecisionThresholds.title")).toBe("寄样审核标准");
    expect(zh("shopSettings.groups.affiliateDailyOutreachLimit.title")).toBe("每日建联上限");
    expect(zh("shopSettings.groups.affiliateSamplePerformanceFollowUp.title")).toBe("履约后销量跟进");
    expect(zh("shopSettings.groups.affiliateBusinessPrompt.cardHint")).toContain("AI 和达人沟通时遵守的规则");
    expect(zh("shopSettings.groups.affiliateDecisionThresholds.cardHint")).toContain("预期销量低于多少不建议寄样");
    expect(zh("shopSettings.groups.affiliateDailyOutreachLimit.cardHint")).toContain("每个店铺每天最多主动联系多少达人");
    expect(zh("shopSettings.groups.affiliateSamplePerformanceFollowUp.cardHint")).toContain(
      "达人收到样品后多久跟进、出单少于多少算低",
    );
    expect(zh("shopSettings.groups.affiliateBusinessPrompt.cardTitle")).toContain("账号设置");
  });

  it("uses the product owner's wording for the AI Affiliate switch", () => {
    const zh = i18n.getFixedT("zh");
    expect(zh("shopSettings.groups.affiliateAiEnabled.title")).toBe("AI 达人");
    expect(zh("shopSettings.groups.affiliateAiEnabled.cardHint")).toBe(
      "关掉后 AI 不再处理达人业务；达人数据照常同步，两个工作台照常可用。开着时，受保护的达人和分配给人工 BD 的达人，AI 也不会联系。",
    );
    expect(zh("shopSettings.groups.affiliateAiEnabled.turnOff.title")).toBe("关闭 AI 达人？");
    expect(zh("shopSettings.groups.affiliateAiEnabled.turnOff.message")).toBe(
      "关闭后 AI 不再处理这些店铺的达人业务；达人数据照常同步，两个工作台照常可用。",
    );
  });
});
