import { applyPatch } from "mobx-state-tree";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GQL } from "@rivonclaw/core";
import { getHost, installHost, type HostAdapter } from "../host/index.js";
import {
  ALIGN_SHOP_SETTING_SOURCES_MUTATION,
  FOLLOW_SHOP_SETTING_DEFAULT_MUTATION,
  SET_SHOP_SETTING_DEFAULT_MUTATION,
  SET_SHOP_SETTING_SOURCE_MUTATION,
  SHOP_SETTING_DEFAULTS_QUERY,
} from "../api/shop-setting-defaults-queries.js";

const mocks = vi.hoisted(() => ({ query: vi.fn(), mutate: vi.fn() }));
vi.mock("../api/apollo-client.js", () => ({
  getClient: () => ({ query: mocks.query, mutate: mocks.mutate }),
}));

import { entityStore } from "./entity-store.js";
import { COPILOT_PLAN_STATUS_QUERY } from "../api/copilot-plan-queries.js";
import { planStatus } from "../../test/copilot-plan-fixtures.js";

const desktopHost = getHost();

function host(stateFeed: "local" | "stream"): HostAdapter {
  return { ...desktopHost, stateFeed } as HostAdapter;
}

const TEXT_DEFAULT = {
  __typename: "ShopSettingTextDefault",
  revision: 2,
  updatedAt: "2026-12-03T08:00:00.000Z",
  value: "Be kind.",
};

function defaultsAnswer(csBusinessPrompt: typeof TEXT_DEFAULT | null) {
  return { __typename: "ShopSettingDefaults", csBusinessPrompt };
}

function shopAnswer(id: string, mode: string, addition: string | null = null) {
  return {
    __typename: "Shop",
    id,
    platform: "TIKTOK_SHOP",
    platformShopId: `platform-${id}`,
    shopName: `Shop ${id}`,
    accessTokenExpiresAt: null,
    refreshTokenExpiresAt: null,
    settingSources: [
      {
        __typename: "ShopSettingSourceView",
        group: "CS_BUSINESS_PROMPT",
        mode,
        addition,
        appliedRevision: 2,
        failedAt: null,
        failureCode: null,
        failureMessage: null,
      },
    ],
  };
}

const GROUP = GQL.ShopSettingGroup.CsBusinessPrompt;

describe("shop setting actions on the Desktop host (event stream)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    installHost(host("stream"));
    entityStore.clearCloudEntities();
  });
  afterEach(() => installHost(desktopHost));

  it("reads the defaults into the store", async () => {
    mocks.query.mockResolvedValue({ data: { shopSettingDefaults: defaultsAnswer(TEXT_DEFAULT) } });
    await entityStore.fetchShopSettingDefaults();
    expect(mocks.query.mock.calls[0]![0]).toMatchObject({
      query: SHOP_SETTING_DEFAULTS_QUERY,
      fetchPolicy: "network-only",
    });
    expect(entityStore.shopSettingDefaults?.csBusinessPrompt?.value).toBe("Be kind.");
  });

  it("setShopSettingDefault sends the input and stores the answer", async () => {
    mocks.mutate.mockResolvedValue({ data: { setShopSettingDefault: defaultsAnswer(TEXT_DEFAULT) } });
    const input = { group: GROUP, csBusinessPrompt: "Be kind." };
    await entityStore.setShopSettingDefault(input);
    expect(mocks.mutate.mock.calls[0]![0]).toMatchObject({
      mutation: SET_SHOP_SETTING_DEFAULT_MUTATION,
      variables: { input },
    });
    expect(entityStore.shopSettingDefaults?.csBusinessPrompt).toEqual({
      revision: 2,
      updatedAt: "2026-12-03T08:00:00.000Z",
      value: "Be kind.",
    });
  });

  describe("plan status refresh after a write to a plan-gated group", () => {
    const statusReads = () =>
      mocks.query.mock.calls.filter(([options]) => options.query === COPILOT_PLAN_STATUS_QUERY);

    beforeEach(() => {
      applyPatch(entityStore, {
        op: "replace",
        path: "/currentUser",
        value: {
          userId: "user-a",
          email: "a@test.com",
          name: null,
          createdAt: "2026-01-01T00:00:00.000Z",
          defaultRunProfileId: null,
          roleName: null,
        },
      });
      mocks.mutate.mockResolvedValue({ data: { setShopSettingDefault: defaultsAnswer(TEXT_DEFAULT) } });
    });
    afterEach(() => {
      entityStore.copilotPlan.clear();
      applyPatch(entityStore, { op: "replace", path: "/currentUser", value: null });
    });

    it("re-reads the plan status so the paused banner drops a feature just turned off", async () => {
      mocks.query.mockResolvedValue({
        data: { copilotPlanStatus: planStatus({ pausedFeatures: [] }) },
      });
      await entityStore.setShopSettingDefault({
        group: GQL.ShopSettingGroup.CsLogisticsReminders,
        logisticsReminders: { pickupReminderEnabled: false, deliveryFailureReminderEnabled: false },
      });
      expect(statusReads()).toHaveLength(1);
      expect(entityStore.copilotPlan.accountStatus?.pausedFeatures.length).toBe(0);
    });

    it("leaves the plan status alone for a group no plan feature gates", async () => {
      await entityStore.setShopSettingDefault({ group: GROUP, csBusinessPrompt: "Be kind." });
      expect(statusReads()).toHaveLength(0);
    });

    it("does not fail a saved setting when the status read fails", async () => {
      vi.spyOn(console, "error").mockImplementation(() => {});
      mocks.query.mockRejectedValue(new Error("offline"));
      await expect(
        entityStore.setShopSettingDefault({
          group: GQL.ShopSettingGroup.CsBadReviewFollowUp,
          badReviewFollowUp: {
            enabled: false,
            badReviewReachout: { enabled: false, mode: GQL.BadReviewFollowUpMode.Ai, stars: 3, recentDays: 14, maxAttempts: 3 },
          },
        }),
      ).resolves.toBeUndefined();
      vi.restoreAllMocks();
    });
  });

  it("alignShopSettingSources stores the answer", async () => {
    mocks.mutate.mockResolvedValue({ data: { alignShopSettingSources: defaultsAnswer(TEXT_DEFAULT) } });
    await entityStore.alignShopSettingSources(GROUP);
    expect(mocks.mutate.mock.calls[0]![0]).toMatchObject({
      mutation: ALIGN_SHOP_SETTING_SOURCES_MUTATION,
      variables: { group: GROUP },
    });
    expect(entityStore.shopSettingDefaults?.csBusinessPrompt?.value).toBe("Be kind.");
  });

  it("followShopSettingDefault names the shops and stores the answer", async () => {
    mocks.mutate.mockResolvedValue({ data: { followShopSettingDefault: defaultsAnswer(TEXT_DEFAULT) } });
    await entityStore.followShopSettingDefault(GROUP, ["shop-1", "shop-2"]);
    expect(mocks.mutate.mock.calls[0]![0]).toMatchObject({
      mutation: FOLLOW_SHOP_SETTING_DEFAULT_MUTATION,
      variables: { group: GROUP, shopIds: ["shop-1", "shop-2"] },
    });
    expect(entityStore.shopSettingDefaults?.csBusinessPrompt?.value).toBe("Be kind.");
  });

  it("followShopSettingDefault lets a refusal through and keeps the defaults", async () => {
    entityStore.ingestGraphQLResponse({ shopSettingDefaults: defaultsAnswer(TEXT_DEFAULT) });
    const refusal = { errors: [{ extensions: { code: "SHOP_SETTING_SHOP_NOT_FOUND" } }] };
    mocks.mutate.mockRejectedValue(refusal);
    await expect(entityStore.followShopSettingDefault(GROUP, ["gone"])).rejects.toBe(refusal);
    expect(entityStore.shopSettingDefaults?.csBusinessPrompt?.revision).toBe(2);
  });

  it("stores the new groups' defaults from the defaults query", async () => {
    mocks.query.mockResolvedValue({
      data: {
        shopSettingDefaults: {
          __typename: "ShopSettingDefaults",
          csUnpaidOrderReachout: {
            __typename: "ShopSettingUnpaidOrderReachoutDefault",
            revision: 2,
            updatedAt: "2026-12-03T08:00:00.000Z",
            value: {
              __typename: "ShopSettingUnpaidOrderReachout",
              enabled: true,
              stages: [
                { __typename: "ShopSettingUnpaidOrderReachoutStage", delayMinutes: 3, messageTemplate: null },
              ],
            },
          },
          csLogisticsReminders: {
            __typename: "ShopSettingLogisticsRemindersDefault",
            revision: 1,
            updatedAt: "2026-12-03T08:00:00.000Z",
            value: {
              __typename: "ShopSettingLogisticsReminders",
              pickupReminderEnabled: true,
              deliveryFailureReminderEnabled: false,
            },
          },
        },
      },
    });
    await entityStore.fetchShopSettingDefaults();
    expect(entityStore.shopSettingDefaults?.csLogisticsReminders?.value).toEqual({
      pickupReminderEnabled: true,
      deliveryFailureReminderEnabled: false,
    });
    expect(entityStore.shopSettingDefaults?.csUnpaidOrderReachout?.value).toMatchObject({
      enabled: true,
      stages: [{ delayMinutes: 3 }],
    });
  });

  it("setShopSettingSource puts the shop's new source into its row", async () => {
    entityStore.replaceShopsFromGraphQL([shopAnswer("s1", "OWN")], "test");
    mocks.mutate.mockResolvedValue({
      data: { setShopSettingSource: shopAnswer("s1", "APPEND", "Ship on Friday.") },
    });
    await entityStore.setShopSettingSource({
      shopId: "s1",
      group: GROUP,
      mode: GQL.ShopSettingSourceMode.Append,
      addition: "Ship on Friday.",
    });
    expect(mocks.mutate.mock.calls[0]![0]).toMatchObject({
      mutation: SET_SHOP_SETTING_SOURCE_MUTATION,
      variables: { shopId: "s1", group: GROUP, mode: "APPEND", addition: "Ship on Friday." },
    });
    const source = entityStore.shops[0]!.settingSource(GROUP);
    expect(source.mode).toBe("APPEND");
    expect(source.addition).toBe("Ship on Friday.");
    expect(entityStore.shops).toHaveLength(1);
  });

  it("leaves the store as it was when the backend refuses, and lets the refusal through", async () => {
    entityStore.ingestGraphQLResponse({ shopSettingDefaults: defaultsAnswer(TEXT_DEFAULT) });
    const refusal = { errors: [{ extensions: { code: "SHOP_SETTING_VALUE_INVALID" } }] };
    mocks.mutate.mockRejectedValue(refusal);
    await expect(entityStore.setShopSettingDefault({ group: GROUP, csBusinessPrompt: "" })).rejects.toBe(refusal);
    expect(entityStore.shopSettingDefaults?.csBusinessPrompt?.revision).toBe(2);
  });

  it("fails loudly when an answer carries no data", async () => {
    mocks.mutate.mockResolvedValue({ data: undefined });
    await expect(entityStore.alignShopSettingSources(GROUP)).rejects.toThrow(/no data/);
  });
});

describe("shop setting actions on the web host (local state feed)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    installHost(host("local"));
    entityStore.clearCloudEntities();
  });
  afterEach(() => installHost(desktopHost));

  it("leaves writing to the host's GraphQL link: the answer alone does not reach the store", async () => {
    mocks.mutate.mockResolvedValue({ data: { setShopSettingDefault: defaultsAnswer(TEXT_DEFAULT) } });
    await entityStore.setShopSettingDefault({ group: GROUP, csBusinessPrompt: "Be kind." });
    expect(entityStore.shopSettingDefaults).toBeNull();
  });

  it("leaves the follow answer to the link as well", async () => {
    mocks.mutate.mockResolvedValue({ data: { followShopSettingDefault: defaultsAnswer(TEXT_DEFAULT) } });
    await entityStore.followShopSettingDefault(GROUP, ["shop-1"]);
    expect(entityStore.shopSettingDefaults).toBeNull();
  });

  it("shows what the link ingested while the request was in flight", async () => {
    mocks.mutate.mockImplementation(async () => {
      entityStore.ingestGraphQLResponse({ setShopSettingDefault: defaultsAnswer(TEXT_DEFAULT) });
      return { data: { setShopSettingDefault: defaultsAnswer(TEXT_DEFAULT) } };
    });
    await entityStore.setShopSettingDefault({ group: GROUP, csBusinessPrompt: "Be kind." });
    expect(entityStore.shopSettingDefaults?.csBusinessPrompt?.value).toBe("Be kind.");
  });
});

describe("shop settingSources in the Panel store", () => {
  beforeEach(() => {
    installHost(host("stream"));
    entityStore.clearCloudEntities();
  });
  afterEach(() => installHost(desktopHost));

  const shopRow = (extra: Record<string, unknown> = {}) => ({ ...shopAnswer("s1", "INHERIT"), ...extra });

  it("reads OWN for a shop with nothing recorded", () => {
    entityStore.replaceShopsFromGraphQL([shopRow({ settingSources: [] })], "test");
    expect(entityStore.shops[0]!.settingSource(GROUP).mode).toBe("OWN");
  });

  it("keeps the stored sources when a document that does not select them answers", () => {
    entityStore.replaceShopsFromGraphQL([shopRow()], "panel");
    // Desktop's own refresh, the web host's startup and subscription documents.
    const { settingSources: _omitted, ...withoutSources } = shopRow({ shopName: "Renamed" });
    entityStore.replaceShopsFromGraphQL([withoutSources], "other-document");
    entityStore.upsertShopFromGraphQL({ ...withoutSources, shopName: "Again" }, "other-document");
    entityStore.upsertShopsFromGraphQL([{ ...withoutSources, shopName: "And again" }], "other-document");
    expect(entityStore.shops[0]!.shopName).toBe("And again");
    expect(entityStore.shops[0]!.settingSource(GROUP).mode).toBe("INHERIT");
  });

  it("takes the new sources when the response carries them, including an empty list", () => {
    entityStore.replaceShopsFromGraphQL([shopRow()], "panel");
    entityStore.upsertShopFromGraphQL(shopRow({ settingSources: [] }), "panel");
    expect(entityStore.shops[0]!.settingSources).toEqual([]);
  });
});
