import { describe, expect, it } from "vitest";
import { SUPPORTED_LANGUAGE_CODES } from "./languages.js";
import i18n from "./index.js";
import { SHOP_SETTING_TRANSLATIONS } from "./shop-setting-translations.js";

function leaves(value: unknown, prefix = ""): Array<[string, string]> {
  if (typeof value === "string") return [[prefix, value]];
  return Object.entries(value as object).flatMap(([key, child]) =>
    leaves(child, prefix ? `${prefix}.${key}` : key),
  );
}

const variables = (text: string) => [...text.matchAll(/{{\s*\w+\s*}}/g)].map((m) => m[0]).sort();

describe("Customer Service rules translations", () => {
  const english = leaves(SHOP_SETTING_TRANSLATIONS.en);

  it("covers every supported language", () => {
    expect(Object.keys(SHOP_SETTING_TRANSLATIONS).sort()).toEqual([...SUPPORTED_LANGUAGE_CODES].sort());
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

  it("uses the product owner's Chinese terms", () => {
    const zh = i18n.getFixedT("zh");
    expect(zh("shopSettings.modes.INHERIT")).toBe("跟随账号设置");
    expect(zh("shopSettings.modes.APPEND")).toBe("跟随账号设置，并在后面追加");
    expect(zh("shopSettings.modes.OWN")).toBe("单独设置");
    expect(zh("shopSettings.exceptions.title", { count: 3 })).toBe("有例外的店铺 · 3");
    expect(zh("shopSettings.pageDescription")).toBe("告诉 AI 客服怎么干活。先定一份全账号通用的，个别店铺不一样再单独改。");
    expect(zh("shopSettings.modeHint.OWN")).toBe("不随账号设置变化");
    expect(zh("shopSettings.exceptions.sameBadge")).toBe("与账号设置相同");
    expect(zh("shopSettings.exceptions.followOne")).toBe("改为跟随");
    expect(zh("shopSettings.exceptions.sameSummary", { count: 2 })).toBe("有 2 家店铺的设置和账号设置相同");
    expect(zh("shopSettings.exceptions.followAllSame")).toBe("全部改为跟随");
    expect(zh("shopSettings.sameNotice.message", { count: 2 })).toBe("有 2 家例外店铺的设置现在和账号设置相同。");
    expect(zh("shopSettings.sameNotice.keep")).toBe("保持单独设置");
    expect(zh("shopSettings.account.neverSavedHint")).toBe(
      "这是系统默认的账号设置，还没有保存过。下面「店铺例外」里的店铺保留着各自的设置，可以改为跟随账号设置。",
    );
    expect(zh("nav.customerServiceRules")).toBe("客服规则");
  });

  it("calls following the account setting 跟随 everywhere, never 沿用", () => {
    const zh = SHOP_SETTING_TRANSLATIONS.zh;
    expect(JSON.stringify(zh)).not.toContain("沿用");
    expect(JSON.stringify(zh)).not.toContain("使用自己的");
  });

  it("uses the product owner's wording for the AI Customer Service switch", () => {
    const zh = i18n.getFixedT("zh");
    expect(zh("shopSettings.groups.csAiEnabled.cardTitle")).toBe("AI 客服 · 账号设置");
    expect(zh("shopSettings.groups.csAiEnabled.editorNote")).toBe(
      "不管开不开：所有已接入店铺的会话都会同步进来，“会话”页一直可用，人可以随时自己回复。",
    );
    expect(zh("shopSettings.groups.csAiEnabled.turnOff.title")).toBe("关闭 AI 客服？");
    expect(zh("shopSettings.groups.csAiEnabled.turnOff.releaseLabel")).toBe("同时让 TikTok 不再把会话自动分给店主账号");
    expect(zh("shopSettings.aiSwitch.listOnWithExceptions", { count: 2 })).toBe("账号设置：开 · 2 个店铺例外关着");
  });

  it("uses the product owner's wording for editing several shops together", () => {
    const zh = i18n.getFixedT("zh");
    expect(zh("shopSettings.bulk.edit")).toBe("批量修改");
    expect(zh("shopSettings.bulk.dialogTitle", { count: 3, group: "业务提示词" })).toBe("批量修改 3 家店铺 · 业务提示词");
    expect(zh("shopSettings.bulk.dialogWarning", { count: 3 })).toBe(
      "保存后，这 3 家店铺都改用这份设置，不再跟随账号设置；它们现在各自的设置会被替换。",
    );
    expect(zh("shopSettings.bulk.dialogSave", { count: 3 })).toBe("保存到 3 家店铺");
    expect(zh("shopSettings.bulk.retry")).toBe("重试失败的");
  });
});
