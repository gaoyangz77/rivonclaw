import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GQL } from "@rivonclaw/core";
import { getHost, installHost, type HostAdapter } from "../host/index.js";
import {
  ADOPT_SHOP_SETTING_DEFAULT_MUTATION,
  ALIGN_SHOP_SETTING_SOURCES_MUTATION,
  CLEAR_SHOP_SETTING_DEFAULT_MUTATION,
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

  it("clearShopSettingDefault empties the group", async () => {
    entityStore.ingestGraphQLResponse({ shopSettingDefaults: defaultsAnswer(TEXT_DEFAULT) });
    mocks.mutate.mockResolvedValue({ data: { clearShopSettingDefault: defaultsAnswer(null) } });
    await entityStore.clearShopSettingDefault(GROUP);
    expect(mocks.mutate.mock.calls[0]![0]).toMatchObject({
      mutation: CLEAR_SHOP_SETTING_DEFAULT_MUTATION,
      variables: { group: GROUP },
    });
    expect(entityStore.shopSettingDefaults?.csBusinessPrompt).toBeNull();
  });

  it("adoptShopSettingDefault creates the default from the chosen shop", async () => {
    mocks.mutate.mockResolvedValue({ data: { adoptShopSettingDefault: defaultsAnswer(TEXT_DEFAULT) } });
    await entityStore.adoptShopSettingDefault(GROUP, "shop-1");
    expect(mocks.mutate.mock.calls[0]![0]).toMatchObject({
      mutation: ADOPT_SHOP_SETTING_DEFAULT_MUTATION,
      variables: { group: GROUP, shopId: "shop-1" },
    });
    expect(entityStore.shopSettingDefaults?.csBusinessPrompt?.revision).toBe(2);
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
    const refusal = { errors: [{ extensions: { code: "SHOP_SETTING_DEFAULT_EXISTS" } }] };
    mocks.mutate.mockRejectedValue(refusal);
    await expect(entityStore.adoptShopSettingDefault(GROUP, "shop-1")).rejects.toBe(refusal);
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
