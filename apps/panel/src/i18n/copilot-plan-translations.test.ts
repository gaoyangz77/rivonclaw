import { describe, expect, it } from "vitest";
import { SUPPORTED_LANGUAGE_CODES } from "./languages.js";
import i18n from "./index.js";
import { COPILOT_PLAN_TRANSLATIONS } from "./copilot-plan-translations.js";

function leaves(value: unknown, prefix = ""): Array<[string, string]> {
  if (typeof value === "string") return [[prefix, value]];
  return Object.entries(value as object).flatMap(([key, child]) =>
    leaves(child, prefix ? `${prefix}.${key}` : key),
  );
}

const variables = (text: string) => [...text.matchAll(/{{\s*\w+\s*}}/g)].map((m) => m[0]).sort();

describe("plan and credits translations", () => {
  const english = leaves(COPILOT_PLAN_TRANSLATIONS.en);

  it("covers every supported language", () => {
    expect(Object.keys(COPILOT_PLAN_TRANSLATIONS).sort()).toEqual([...SUPPORTED_LANGUAGE_CODES].sort());
  });

  it.each([...SUPPORTED_LANGUAGE_CODES])("resolves every key in %s, with the same variables", (code) => {
    const t = i18n.getFixedT(code);
    const own = new Map(leaves(COPILOT_PLAN_TRANSLATIONS[code as keyof typeof COPILOT_PLAN_TRANSLATIONS]));
    expect([...own.keys()].sort()).toEqual(english.map(([key]) => key).sort());
    for (const [key, source] of english) {
      const text = t(key);
      expect(text, `${code} ${key}`).not.toBe(key);
      expect(text.trim(), `${code} ${key}`).not.toBe("");
      expect(variables(text), `${code} ${key}`).toEqual(variables(source));
    }
  });

  it("uses the product owner's Chinese terms", () => {
    const zh = i18n.getFixedT("zh");
    expect(zh("copilotPlan.title")).toBe("套餐与积分");
    expect(zh("copilotPlan.current.title")).toBe("当前套餐");
    expect(zh("copilotPlan.credits.title")).toBe("本月积分");
    expect(zh("copilotPlan.credits.used")).toBe("已用");
    expect(zh("copilotPlan.credits.remaining")).toBe("剩余");
    expect(zh("copilotPlan.catalog.title")).toBe("全部套餐");
    expect(zh("copilotPlan.current.upgrade")).toBe("升级");
    expect(zh("copilotPlan.current.renew")).toBe("续费");
    expect(zh("copilotPlan.payments.title")).toBe("付款记录");
    expect(zh("copilotPlan.current.subAccounts")).toBe("子账号");
    expect(zh("copilotPlan.credits.categories.customerService")).toBe("AI 客服");
    expect(zh("copilotPlan.credits.categories.affiliate")).toBe("AI 达人");
    expect(zh("copilotPlan.credits.categories.other")).toBe("其他");
  });
});
