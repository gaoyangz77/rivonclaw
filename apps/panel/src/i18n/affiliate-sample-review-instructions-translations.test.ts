import { describe, expect, it } from "vitest";
import { GQL } from "@rivonclaw/core";
import { SUPPORTED_LANGUAGE_CODES } from "./languages.js";
import i18n from "./index.js";
import { AFFILIATE_SAMPLE_REVIEW_INSTRUCTIONS_TRANSLATIONS } from "./affiliate-sample-review-instructions-translations.js";

function leaves(value: unknown, prefix = ""): Array<[string, string]> {
  if (typeof value === "string") return [[prefix, value]];
  return Object.entries(value as object).flatMap(([key, child]) =>
    leaves(child, prefix ? `${prefix}.${key}` : key),
  );
}

const variables = (text: string) => [...text.matchAll(/{{\s*\w+\s*}}/g)].map((m) => m[0]).sort();

describe("Sample review instruction translations", () => {
  const english = leaves(AFFILIATE_SAMPLE_REVIEW_INSTRUCTIONS_TRANSLATIONS.en);

  it("covers every supported language", () => {
    expect(Object.keys(AFFILIATE_SAMPLE_REVIEW_INSTRUCTIONS_TRANSLATIONS).sort()).toEqual(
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

  it.each([...SUPPORTED_LANGUAGE_CODES])("names every metric, operator, outcome and group kind the backend can send, in %s", (code) => {
    const t = i18n.getFixedT(code);
    const stem = "shopSettings.groups.affiliateSampleReviewInstructions.understood";
    const keys = [
      ...Object.values(GQL.AffiliateSampleReviewRuleField).map((field) => `${stem}.fields.${field}`),
      ...Object.values(GQL.AffiliateSampleReviewRuleOperator).map((operator) => `${stem}.condition.${operator}`),
    ];
    for (const key of keys) expect(t(key), `${code} ${key}`).not.toBe(key);
  });

  it("uses the founder-approved Chinese names and card texts", () => {
    const zh = i18n.getFixedT("zh");
    expect(zh("shopSettings.groups.affiliateSampleReviewInstructions.title")).toBe("样品审核");
    expect(zh("shopSettings.groups.affiliateSampleReviewInstructions.cardTitle")).toBe("样品审核 · 账号设置");
    expect(zh("shopSettings.groups.affiliateSampleReviewInstructions.cardHint")).toBe(
      "AI 审核样品申请时按这里判断。写清楚的数字条件会变成自动规则，命中就直接拒绝，不用 AI 和人再看。",
    );
    expect(zh("shopSettings.groups.affiliateBusinessPrompt.title")).toBe("回复达人");
    expect(zh("shopSettings.groups.affiliateBusinessPrompt.cardTitle")).toBe("回复达人 · 账号设置");
    expect(zh("shopSettings.groups.affiliateBusinessPrompt.cardHint")).toBe(
      "AI 回复达人消息时用的口吻和固定话术。改这里，所有跟随的店铺一起变。",
    );
    expect(zh("shopSettings.usedFor.title")).toBe("用在哪");
    expect(zh("shopSettings.groups.affiliateSampleReviewInstructions.understood.title")).toBe("系统是这样理解的");
  });

  it("names the pages it points to as the sidebar and the list show them", () => {
    const zh = i18n.getFixedT("zh");
    expect(zh("shopSettings.accountOnly.affiliateApprovals.title")).toBe("人工审批");
    expect(zh("shopSettings.groups.affiliateBusinessPrompt.approvalHint")).toContain("「人工审批」");
    expect(zh("shopSettings.groups.affiliateBusinessPrompt.usedFor.sampleReview")).toContain("「样品审核」");
    expect(zh("shopSettings.groups.affiliateSampleReviewInstructions.usedFor.replies")).toContain("「回复达人」");
  });
});
