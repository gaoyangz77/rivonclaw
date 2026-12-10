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
    expect(t("shopSettings.groups.affiliateBusinessPrompt.title")).toBe("Reply to creators");
  });

  it("uses the product owner's Chinese terms", () => {
    const zh = i18n.getFixedT("zh");
    expect(zh("shopSettings.groups.affiliateBusinessPrompt.title")).toBe("回复达人");
    expect(zh("shopSettings.groups.affiliateSampleReviewInstructions.title")).toBe("样品审核");
    expect(zh("shopSettings.groups.affiliateDecisionThresholds.title")).toBe("寄样审核标准");
    expect(zh("shopSettings.groups.affiliateDailyOutreachLimit.title")).toBe("每日建联上限");
    expect(zh("shopSettings.groups.affiliateSamplePerformanceFollowUp.title")).toBe("履约后销量跟进");
    expect(zh("shopSettings.groups.affiliateBusinessPrompt.cardHint")).toContain("AI 回复达人消息时用的口吻和固定话术");
    expect(zh("shopSettings.groups.affiliateDecisionThresholds.cardHint")).toContain("预期销量低于多少不建议寄样");
    expect(zh("shopSettings.groups.affiliateDailyOutreachLimit.cardHint")).toContain("每个店铺每天最多主动联系多少达人");
    expect(zh("shopSettings.groups.affiliateSamplePerformanceFollowUp.cardHint")).toContain(
      "达人发布作品后出单少时，AI 在第几天跟进、少于多少单算少",
    );
    expect(zh("shopSettings.groups.affiliateBusinessPrompt.cardTitle")).toContain("账号设置");
  });

  it("uses the product owner's wording for the AI Affiliate switch", () => {
    const zh = i18n.getFixedT("zh");
    expect(zh("shopSettings.groups.affiliateAiEnabled.title")).toBe("AI 达人");
    expect(zh("shopSettings.groups.affiliateAiEnabled.cardHint")).toBe(
      "开着时，AI 自动回复达人消息、审核样品申请，并按规则跟进合作。受保护的达人和分配给人工 BD 的达人，AI 不会联系。",
    );
    expect(zh("shopSettings.groups.affiliateAiEnabled.editorNote")).toBe(
      "不管开不开：达人数据照常同步，工作台一直可用，人可以随时自己处理；定邀计划的建联不受这个开关影响。",
    );
    expect(zh("shopSettings.groups.affiliateAiEnabled.turnOff.title")).toBe("关闭 AI 达人？");
    expect(zh("shopSettings.groups.affiliateAiEnabled.turnOff.message")).toBe(
      "关闭后，AI 不再回复这些店铺的达人消息，也不再审核样品申请。达人数据照常同步，工作台照常可用，定邀计划照常建联。",
    );
    expect(zh("shopSettings.groups.affiliateAiEnabled.turnOff.messageShop")).toBe(
      "关闭后，AI 不再回复这家店铺的达人消息，也不再审核样品申请。达人数据照常同步，工作台照常可用，定邀计划照常建联。",
    );
    // Turning it on says what it does first, then asks for the protected-list confirmation.
    expect(zh("shopSettings.groups.affiliateAiEnabled.turnOn.title")).toBe("打开 AI 达人？");
    expect(zh("shopSettings.groups.affiliateAiEnabled.turnOn.message")).toBe(
      "打开后，AI 开始回复这些店铺的达人消息、审核样品申请，并按规则跟进合作。保护名单上的达人，AI 不会联系。",
    );
  });
});
