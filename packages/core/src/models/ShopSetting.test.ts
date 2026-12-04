import { describe, expect, it } from "vitest";
import { onPatch, type IJsonPatch } from "mobx-state-tree";
import { RootStoreModel } from "./RootStore.js";

const TEXT_DEFAULT = {
  __typename: "ShopSettingTextDefault",
  revision: 3,
  updatedAt: "2026-12-03T08:00:00.000Z",
  value: "Be kind.",
};

describe("shop setting defaults ingestion", () => {
  it("routes every operation that answers with the defaults into the singleton", () => {
    for (const key of [
      "shopSettingDefaults",
      "setShopSettingDefault",
      "adoptShopSettingDefault",
      "alignShopSettingSources",
      "followShopSettingDefault",
    ]) {
      const store = RootStoreModel.create({});
      store.ingestGraphQLResponse({
        [key]: { __typename: "ShopSettingDefaults", csBusinessPrompt: TEXT_DEFAULT },
      });
      expect(store.shopSettingDefaults?.csBusinessPrompt, key).toEqual({
        revision: 3,
        updatedAt: "2026-12-03T08:00:00.000Z",
        value: "Be kind.",
      });
    }
  });

  it("clears the group when the backend answers with no default", () => {
    const store = RootStoreModel.create({});
    store.ingestGraphQLResponse({
      shopSettingDefaults: { __typename: "ShopSettingDefaults", csBusinessPrompt: TEXT_DEFAULT },
    });
    store.ingestGraphQLResponse({
      clearShopSettingDefault: { __typename: "ShopSettingDefaults", csBusinessPrompt: null },
    });
    expect(store.shopSettingDefaults).not.toBeNull();
    expect(store.shopSettingDefaults?.csBusinessPrompt).toBeNull();
  });

  it("emits one replace of the group, never a patch into its value", () => {
    const store = RootStoreModel.create({});
    store.ingestGraphQLResponse({
      shopSettingDefaults: { __typename: "ShopSettingDefaults", csBusinessPrompt: TEXT_DEFAULT },
    });
    const patches: IJsonPatch[] = [];
    const dispose = onPatch(store, (patch) => patches.push(patch));
    store.ingestGraphQLResponse({
      setShopSettingDefault: {
        __typename: "ShopSettingDefaults",
        csBusinessPrompt: { ...TEXT_DEFAULT, revision: 4, value: "Be kinder." },
      },
    });
    dispose();
    expect(patches.map((patch) => patch.path)).toEqual(["/shopSettingDefaults/csBusinessPrompt"]);
  });

  it("is emptied with the rest of the account's cloud data", () => {
    const store = RootStoreModel.create({});
    store.ingestGraphQLResponse({
      shopSettingDefaults: { __typename: "ShopSettingDefaults", csBusinessPrompt: TEXT_DEFAULT },
    });
    store.clearCloudEntities();
    expect(store.shopSettingDefaults).toBeNull();
  });
});
