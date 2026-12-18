import { describe, expect, it } from "vitest";
import { GQL } from "@rivonclaw/core";
import {
  CHANGELOG_AREAS,
  CHANGELOG_AREA_LABEL_KEY,
  changelogFiltersSet,
  changelogLocale,
  countUnseen,
  filterChangelog,
  groupChangelogByDay,
  isUnseen,
  NO_CHANGELOG_FILTERS,
  type ChangelogItem,
} from "./changelog.js";

function item(id: string, releasedAt: string, extra: Partial<ChangelogItem> = {}): ChangelogItem {
  return {
    id,
    kind: GQL.ChangelogEntryKind.Feature,
    area: GQL.ChangelogArea.Affiliate,
    title: id,
    body: "body",
    releasedAt,
    reportedByViewer: false,
    ...extra,
  };
}

describe("web changelog rules (ADR-182)", () => {
  it("asks in the Panel language, whatever regional form the language has", () => {
    expect(changelogLocale("zh")).toBe(GQL.AppLocale.Zh);
    expect(changelogLocale("de-DE")).toBe(GQL.AppLocale.De);
    expect(changelogLocale("xx")).toBe(GQL.AppLocale.En);
  });

  it("names every area the backend has, and no other", () => {
    expect([...CHANGELOG_AREAS].sort()).toEqual(Object.values(GQL.ChangelogArea).sort());
    expect(Object.keys(CHANGELOG_AREA_LABEL_KEY)).toHaveLength(CHANGELOG_AREAS.length);
  });

  it("counts the entries released after the newest one seen, and none for a visitor with nothing recorded", () => {
    const times = ["2026-12-18T10:00:00.000Z", "2026-12-17T10:00:00.000Z", "2026-12-12T00:00:00.000Z"];
    expect(countUnseen(times, "2026-12-17T10:00:00.000Z")).toBe(1);
    expect(countUnseen(times, "2026-12-18T10:00:00.000Z")).toBe(0);
    expect(countUnseen(times, "")).toBe(0);
    expect(isUnseen(times[0], null)).toBe(false);
    expect(isUnseen(times[0], "2026-12-01T00:00:00.000Z")).toBe(true);
  });

  it("filters by type, page and whether the viewer reported it", () => {
    const items = [
      item("a", "2026-12-18T10:00:00.000Z"),
      item("b", "2026-12-17T10:00:00.000Z", { kind: GQL.ChangelogEntryKind.Fix, reportedByViewer: true }),
      item("c", "2026-12-16T10:00:00.000Z", { area: GQL.ChangelogArea.Ads }),
    ];
    const ids = (filters: Parameters<typeof filterChangelog>[1]) => filterChangelog(items, filters).map((i) => i.id);
    expect(ids(NO_CHANGELOG_FILTERS)).toEqual(["a", "b", "c"]);
    expect(ids({ ...NO_CHANGELOG_FILTERS, kind: GQL.ChangelogEntryKind.Fix })).toEqual(["b"]);
    expect(ids({ ...NO_CHANGELOG_FILTERS, area: GQL.ChangelogArea.Ads })).toEqual(["c"]);
    expect(ids({ ...NO_CHANGELOG_FILTERS, onlyReported: true })).toEqual(["b"]);
    expect(changelogFiltersSet(NO_CHANGELOG_FILTERS)).toBe(false);
    expect(changelogFiltersSet({ ...NO_CHANGELOG_FILTERS, onlyReported: true })).toBe(true);
  });

  it("groups a newest-first list by the viewer's local day, keeping the order", () => {
    // Noon local time on two days, so the grouping does not depend on the machine's time zone.
    const day1 = new Date(2026, 11, 18, 12).toISOString();
    const day1Early = new Date(2026, 11, 18, 9).toISOString();
    const day2 = new Date(2026, 11, 17, 12).toISOString();
    const days = groupChangelogByDay([item("a", day1), item("b", day1Early), item("c", day2)]);
    expect(days.map((d) => [d.day, d.items.map((i) => i.id)])).toEqual([
      ["2026-12-18", ["a", "b"]],
      ["2026-12-17", ["c"]],
    ]);
  });
});
