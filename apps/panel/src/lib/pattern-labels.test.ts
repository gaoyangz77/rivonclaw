import { describe, expect, it } from "vitest";
import i18n from "../i18n/index.js";
import { filterBarLabels, paginationLabels, paginationSummary } from "./pattern-labels.js";

describe("the shared words of the page-pattern parts", () => {
  it("names the range and the total of an offset-paged list", async () => {
    await i18n.changeLanguage("en");
    expect(paginationSummary(i18n.t, { page: 2, pageSize: 20, shown: 20, total: 143 })).toBe("21–40 of 143");
    expect(paginationSummary(i18n.t, { page: 8, pageSize: 20, shown: 3, total: 143 })).toBe("141–143 of 143");
  });

  it("leaves the total out when the list does not know it, and reads zero for an empty list", async () => {
    await i18n.changeLanguage("en");
    expect(paginationSummary(i18n.t, { page: 3, pageSize: 25, shown: 25 })).toBe("51–75");
    expect(paginationSummary(i18n.t, { page: 1, pageSize: 20, shown: 0, total: 0 })).toBe("0–0 of 0");
  });

  it("gives every part its labels in the product language", async () => {
    await i18n.changeLanguage("zh");
    expect(paginationLabels(i18n.t)).toEqual({ label: "分页", previousLabel: "上一页", nextLabel: "下一页" });
    expect(filterBarLabels(i18n.t).more).toBe("更多筛选");
    expect(paginationSummary(i18n.t, { page: 1, pageSize: 20, shown: 20, total: 143 })).toBe("第 1–20 个，共 143 个");
  });

  it("groups the numbers of the range for the current language", async () => {
    const range = { page: 62, pageSize: 20, shown: 20, total: 12345 };
    await i18n.changeLanguage("en");
    expect(paginationSummary(i18n.t, range)).toBe("1,221–1,240 of 12,345");
    expect(paginationSummary(i18n.t, { page: 62, pageSize: 20, shown: 20 })).toBe("1,221–1,240");
    await i18n.changeLanguage("de");
    expect(paginationSummary(i18n.t, range)).toBe("1.221–1.240 von 12.345");
    await i18n.changeLanguage("zh");
    expect(paginationSummary(i18n.t, range)).toBe("第 1,221–1,240 个，共 12,345 个");
  });
});
