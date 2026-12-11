import { describe, expect, it } from "vitest";
import { GQL } from "@rivonclaw/core";
import { ShopModel } from "../../store/models/index.js";
import type { ShopSettingRow } from "../../components/rules/rules-types.js";
import {
  buildShopRows,
  previewSections,
  exceptionRows,
  filterRows,
  isFailed,
  isPending,
  pageOf,
  settingErrorKey,
  tallyBundleRows,
  tallyRows,
} from "../../components/rules/rules-utils.js";
import { csBusinessPromptGroup, csLogisticsRemindersGroup } from "./setting-groups.js";

const { Own, Inherit, Append } = GQL.ShopSettingSourceMode;

function row(
  id: string,
  mode: GQL.ShopSettingSourceMode,
  extra: Partial<ShopSettingRow<string>> = {},
): ShopSettingRow<string> {
  return {
    id,
    label: `Shop ${id}`,
    labelSensitive: false,
    market: "US",
    searchText: `shop ${id}`,
    mode,
    addition: "",
    appliedRevision: 3,
    failedAt: null,
    failureCode: null,
    value: "",
    platformText: "",
    ...extra,
  };
}

describe("buildShopRows", () => {
  it("reads each shop's source, label and effective value as plain data", () => {
    const own = ShopModel.create({
      id: "s1",
      platform: "TIKTOK_SHOP",
      platformShopId: "P1",
      shopName: "Alpha",
      accessTokenExpiresAt: null,
      refreshTokenExpiresAt: null,
      services: { customerService: { businessPrompt: "Own prompt" } },
    });
    const following = ShopModel.create({
      id: "s2",
      alias: "Beta alias",
      platform: "TIKTOK_SHOP",
      platformShopId: "P2",
      shopName: "Beta",
      accessTokenExpiresAt: null,
      refreshTokenExpiresAt: null,
      settingSources: [
        {
          group: GQL.ShopSettingGroup.CsBusinessPrompt,
          mode: Append,
          addition: "Tail",
          appliedRevision: 4,
          failedAt: null,
          failureCode: null,
          failureMessage: null,
        },
      ],
      services: { customerService: { businessPrompt: "Account\n\nTail" } },
    });

    const [a, b] = buildShopRows([own, following], csBusinessPromptGroup);

    expect(a).toMatchObject({ id: "s1", label: "Alpha", labelSensitive: true, mode: Own, value: "Own prompt" });
    expect(b).toMatchObject({
      id: "s2",
      label: "Beta alias",
      labelSensitive: false,
      mode: Append,
      addition: "Tail",
      appliedRevision: 4,
      value: "Account\n\nTail",
    });
    // The search index covers the alias, the platform name and the ids.
    expect(b!.searchText).toContain("beta");
    expect(b!.searchText).toContain("p2");
  });
});

describe("pending and failed shops", () => {
  it("is pending when a following shop has not taken the current revision", () => {
    expect(isPending(row("a", Inherit, { appliedRevision: 2 }), 3)).toBe(true);
    expect(isPending(row("a", Append, { appliedRevision: 2 }), 3)).toBe(true);
    expect(isPending(row("a", Inherit, { appliedRevision: 3 }), 3)).toBe(false);
    expect(isPending(row("a", Own, { appliedRevision: 0 }), 3)).toBe(false);
    expect(isPending(row("a", Inherit, { appliedRevision: 2 }), null)).toBe(false);
  });

  it("is not pending once it has failed", () => {
    const failed = row("a", Inherit, {
      appliedRevision: 2,
      failedAt: "2026-12-03T08:00:00.000Z",
      failureCode: GQL.ShopSettingApplyFailureCode.PlanFeatureRequired,
    });
    expect(isPending(failed, 3)).toBe(false);
    expect(isFailed(failed)).toBe(true);
    expect(isFailed(row("b", Own, { failedAt: "2026-12-03T08:00:00.000Z" }))).toBe(false);
  });

  it("tallies followers, exceptions, pending and failed by reason", () => {
    const tally = tallyRows(
      [
        row("1", Inherit),
        row("2", Inherit),
        row("3", Inherit, { appliedRevision: 2 }),
        row("4", Own),
        row("5", Append),
        row("6", Inherit, {
          failedAt: "2026-12-03T08:00:00.000Z",
          failureCode: GQL.ShopSettingApplyFailureCode.PlanFeatureRequired,
        }),
        row("7", Append, { failedAt: "2026-12-03T08:00:00.000Z", failureCode: null }),
      ],
      3,
    );
    expect(tally).toMatchObject({ following: 4, exceptions: 3, pending: 1, failed: 2 });
    expect(tally.failedByCode).toEqual([
      { code: "PLAN_FEATURE_REQUIRED", count: 1 },
      // A failure that names no reason is reported as a failed write.
      { code: "APPLY_FAILED", count: 1 },
    ]);
  });
});

describe("the exception list", () => {
  const rows = [
    row("1", Inherit),
    row("2", Own, { searchText: "north shop\nus-north" }),
    row("3", Append),
  ];

  it("lists OWN and APPEND shops only", () => {
    expect(exceptionRows(rows).map((r) => r.id)).toEqual(["2", "3"]);
  });

  it("searches names and ids without regard to case or surrounding spaces", () => {
    expect(filterRows(rows, "  US-North ").map((r) => r.id)).toEqual(["2"]);
    expect(filterRows(rows, "").map((r) => r.id)).toEqual(["1", "2", "3"]);
    expect(filterRows(rows, "nothing")).toEqual([]);
  });

  it("pages and holds a stale page number inside the range", () => {
    const items = Array.from({ length: 45 }, (_, index) => index);
    expect(pageOf(items, 0, 20)).toMatchObject({ page: 0, pageCount: 3, from: 1, to: 20, total: 45 });
    expect(pageOf(items, 2, 20)).toMatchObject({ page: 2, from: 41, to: 45 });
    expect(pageOf(items, 9, 20)).toMatchObject({ page: 2 });
    expect(pageOf([], 4, 20)).toMatchObject({ page: 0, pageCount: 1, from: 0, to: 0, total: 0 });
  });
});

describe("what the AI receives", () => {
  const shop = { value: "Shop own", platformText: "Platform rules" };
  const sections = (mode: GQL.ShopSettingSourceMode) =>
    previewSections(csBusinessPromptGroup, mode, "Account text", shop, "Shop tail").map(
      (section) => [section.kind, section.text],
    );

  it("puts the platform rules, the account setting and nothing else for a following shop", () => {
    expect(sections(Inherit)).toEqual([
      ["platform", "Platform rules"],
      ["account", "Account text"],
      ["addition", ""],
    ]);
  });

  it("adds the shop's own text after the account setting for an appending shop", () => {
    expect(sections(Append)).toEqual([
      ["platform", "Platform rules"],
      ["account", "Account text"],
      ["addition", "Shop tail"],
    ]);
  });

  it("leaves the account setting out for a shop with its own", () => {
    expect(sections(Own)).toEqual([
      ["platform", "Platform rules"],
      ["account", ""],
      ["own", "Shop own"],
    ]);
  });
});

describe("what a group without platform text or addition receives", () => {
  it("leaves out the platform and addition parts the group does not have", () => {
    const value = { pickupReminderEnabled: true, deliveryFailureReminderEnabled: false };
    const account = { pickupReminderEnabled: false, deliveryFailureReminderEnabled: false };
    const kinds = (mode: GQL.ShopSettingSourceMode) =>
      previewSections(csLogisticsRemindersGroup, mode, account, { value, platformText: "" }, "").map(
        (section) => section.kind,
      );
    expect(kinds(Inherit)).toEqual(["account"]);
    expect(kinds(Own)).toEqual(["account", "own"]);
  });
});

describe("error messages", () => {
  it.each([
    "SHOP_SETTING_VALUE_INVALID",
    "SHOP_SETTING_APPEND_NOT_SUPPORTED",
    "SHOP_SETTING_SHOP_NOT_FOUND",
  ])("maps %s to its own message", (code) => {
    expect(settingErrorKey({ errors: [{ extensions: { code } }] })).toBe(`shopSettings.errors.${code}`);
  });

  it("falls back to the generic message for anything else", () => {
    expect(settingErrorKey({ errors: [{ extensions: { code: "SOMETHING_ELSE" } }] })).toBe(
      "shopSettings.errors.generic",
    );
    expect(settingErrorKey(new Error("network down"))).toBe("shopSettings.errors.generic");
  });
});

describe("tallyBundleRows", () => {
  it("counts a shop as following only when it follows every group of the bundle", () => {
    const first = [row("a", Inherit), row("b", Inherit), row("c", Own), row("d", Inherit)];
    const second = [row("a", Inherit), row("b", Append), row("c", Inherit), row("d", Inherit)];
    expect(tallyBundleRows([first, second])).toEqual({ following: 2, exceptions: 2 });
  });

  it("does not count a shop twice when it differs in both groups", () => {
    expect(tallyBundleRows([[row("a", Own)], [row("a", Own)]])).toEqual({ following: 0, exceptions: 1 });
  });

  it("has no shops to count for an empty bundle", () => {
    expect(tallyBundleRows([])).toEqual({ following: 0, exceptions: 0 });
  });
});
