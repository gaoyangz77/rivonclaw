import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getHost, installHost, type HostAdapter, type HostCapability } from "../host/index.js";
import {
  ASSIGN_SHOP_SERVICE_TO_BACKEND_MUTATION,
  UPDATE_SHOP_MUTATION,
  VIEWER_SERVICE_EXECUTORS_QUERY,
} from "../api/shops-queries.js";
import { SET_SHOP_SETTING_SOURCE_MUTATION } from "../api/shop-setting-defaults-queries.js";

const mocks = vi.hoisted(() => ({ query: vi.fn(), mutate: vi.fn(), deviceId: vi.fn() }));
vi.mock("../api/apollo-client.js", () => ({
  getClient: () => ({ query: mocks.query, mutate: mocks.mutate }),
}));
vi.mock("../lib/my-device-id.js", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../lib/my-device-id.js")>()),
  fetchMyDeviceId: mocks.deviceId,
}));

import { entityStore } from "./entity-store.js";
import { ShopAiRunnerUnavailableError } from "./shop-ai-runner-actions.js";

const desktopHost = getHost();
const webHost = { ...desktopHost, capabilities: new Set<HostCapability>(), stateFeed: "local" } as HostAdapter;

function shopAnswer(id: string, services: Record<string, unknown>, thresholdMode: string | null = null) {
  return {
    __typename: "Shop",
    id,
    platform: "TIKTOK_SHOP",
    platformShopId: `platform-${id}`,
    shopName: `Shop ${id}`,
    accessTokenExpiresAt: null,
    refreshTokenExpiresAt: null,
    settingSources: thresholdMode
      ? [{ __typename: "ShopSettingSourceView", group: "AFFILIATE_DECISION_THRESHOLDS", mode: thresholdMode, addition: null, appliedRevision: 1, failedAt: null, failureCode: null, failureMessage: null }]
      : [],
    services,
  };
}

const csOn = (extra: Record<string, unknown> = {}) => ({ customerService: { enabled: true, ...extra } });
const affiliateOn = (extra: Record<string, unknown> = {}) => ({ affiliateService: { enabled: true, ...extra } });

function calls(document: unknown) {
  return mocks.mutate.mock.calls.filter(([options]) => options.mutation === document).map(([options]) => options.variables);
}

beforeEach(() => {
  mocks.query.mockReset();
  mocks.mutate.mockReset().mockResolvedValue({ data: { updateShop: {}, assignShopServiceToBackend: {} } });
  mocks.deviceId.mockReset().mockResolvedValue("this-computer");
  entityStore.clearCloudEntities();
});
afterEach(() => installHost(desktopHost));

describe("ensureShopAiRunner", () => {
  it("calls nothing when a computer is bound or the cloud runner already serves the shop", async () => {
    entityStore.replaceShopsFromGraphQL(
      [
        shopAnswer("bound", csOn({ csDeviceId: "other-computer", executor: "DESKTOP" })),
        shopAnswer("cloud", csOn({ executor: "BACKEND" })),
        shopAnswer("aff", affiliateOn({ deviceId: "other-computer" })),
      ],
      "test",
    );
    await expect(entityStore.ensureShopAiRunner("bound", "CUSTOMER_SERVICE")).resolves.toBe("present");
    await expect(entityStore.ensureShopAiRunner("cloud", "CUSTOMER_SERVICE")).resolves.toBe("present");
    await expect(entityStore.ensureShopAiRunner("aff", "AFFILIATE")).resolves.toBe("present");
    expect(mocks.mutate).not.toHaveBeenCalled();
    expect(mocks.query).not.toHaveBeenCalled();
    expect(mocks.deviceId).not.toHaveBeenCalled();
  });

  it("on Desktop binds this computer to Customer Service without sending the switch", async () => {
    entityStore.replaceShopsFromGraphQL([shopAnswer("s1", csOn())], "test");
    await expect(entityStore.ensureShopAiRunner("s1", "CUSTOMER_SERVICE")).resolves.toBe("bound");
    expect(calls(UPDATE_SHOP_MUTATION)).toEqual([
      { id: "s1", input: { services: { customerService: { csDeviceId: "this-computer" } } } },
    ]);
  });

  it("on Desktop binds Affiliate and fills in the defaults the old switch applied", async () => {
    entityStore.replaceShopsFromGraphQL([shopAnswer("s1", affiliateOn())], "test");
    await entityStore.ensureShopAiRunner("s1", "AFFILIATE");
    expect(calls(UPDATE_SHOP_MUTATION)).toEqual([
      {
        id: "s1",
        input: {
          services: {
            affiliateService: {
              deviceId: "this-computer",
              runProfileId: "AFFILIATE_OPERATOR",
              decisionThresholds: { minExpectedSalesUnits: 1 },
            },
          },
        },
      },
    ]);
  });

  it("does not write a threshold into a shop that follows the account's, so it stays a follower", async () => {
    entityStore.replaceShopsFromGraphQL([shopAnswer("s1", affiliateOn(), "INHERIT")], "test");
    await entityStore.ensureShopAiRunner("s1", "AFFILIATE");
    const [{ input }] = calls(UPDATE_SHOP_MUTATION);
    expect(input.services.affiliateService).toEqual({ deviceId: "this-computer", runProfileId: "AFFILIATE_OPERATOR" });
  });

  it("on Desktop fails, and writes nothing, when the computer has no id yet", async () => {
    mocks.deviceId.mockRejectedValue(new Error("no id"));
    entityStore.replaceShopsFromGraphQL([shopAnswer("s1", csOn())], "test");
    await expect(entityStore.ensureShopAiRunner("s1", "CUSTOMER_SERVICE")).rejects.toThrow("no id");
    expect(mocks.mutate).not.toHaveBeenCalled();
  });

  it("on the web hands the service to the cloud runner when the account may", async () => {
    installHost(webHost);
    mocks.query.mockResolvedValue({ data: { viewerServiceExecutors: { customerService: true, affiliate: true } } });
    entityStore.replaceShopsFromGraphQL([shopAnswer("s1", csOn())], "test");
    await expect(entityStore.ensureShopAiRunner("s1", "CUSTOMER_SERVICE")).resolves.toBe("assigned");
    expect(mocks.query.mock.calls[0]![0].query).toBe(VIEWER_SERVICE_EXECUTORS_QUERY);
    expect(calls(ASSIGN_SHOP_SERVICE_TO_BACKEND_MUTATION)).toEqual([{ shopId: "s1", service: "CUSTOMER_SERVICE" }]);
    // No device id is involved and no switch is sent.
    expect(calls(UPDATE_SHOP_MUTATION)).toEqual([]);
    expect(mocks.deviceId).not.toHaveBeenCalled();
  });

  it("on the web applies the Affiliate defaults after the hand-over, without the switch", async () => {
    installHost(webHost);
    mocks.query.mockResolvedValue({ data: { viewerServiceExecutors: { customerService: false, affiliate: true } } });
    entityStore.replaceShopsFromGraphQL([shopAnswer("s1", affiliateOn())], "test");
    await entityStore.ensureShopAiRunner("s1", "AFFILIATE");
    expect(calls(ASSIGN_SHOP_SERVICE_TO_BACKEND_MUTATION)).toEqual([{ shopId: "s1", service: "AFFILIATE" }]);
    expect(calls(UPDATE_SHOP_MUTATION)[0]!.input.services.affiliateService).toEqual({
      runProfileId: "AFFILIATE_OPERATOR",
      decisionThresholds: { minExpectedSalesUnits: 1 },
    });
  });

  it("on the web fails with the 'unavailable' error, and changes nothing, when the account may not", async () => {
    installHost(webHost);
    mocks.query.mockResolvedValue({ data: { viewerServiceExecutors: { customerService: false, affiliate: false } } });
    entityStore.replaceShopsFromGraphQL([shopAnswer("s1", csOn())], "test");
    await expect(entityStore.ensureShopAiRunner("s1", "CUSTOMER_SERVICE")).rejects.toBeInstanceOf(
      ShopAiRunnerUnavailableError,
    );
    expect(mocks.mutate).not.toHaveBeenCalled();
  });
});

describe("saveShopSettingOwn", () => {
  it("puts the shop in OWN first, then writes the value", async () => {
    const order: unknown[] = [];
    mocks.mutate.mockImplementation(async ({ mutation }: { mutation: unknown }) => {
      order.push(mutation);
      return { data: { setShopSettingSource: {}, updateShop: {} } };
    });
    await entityStore.saveShopSettingOwn({
      shopId: "s1",
      group: "CS_AI_ENABLED" as never,
      makeOwn: true,
      services: { customerService: { enabled: false, releaseChatAssignment: true } },
    });
    expect(order).toEqual([SET_SHOP_SETTING_SOURCE_MUTATION, UPDATE_SHOP_MUTATION]);
    expect(calls(SET_SHOP_SETTING_SOURCE_MUTATION)).toEqual([{ shopId: "s1", group: "CS_AI_ENABLED", mode: "OWN" }]);
    expect(calls(UPDATE_SHOP_MUTATION)).toEqual([
      { id: "s1", input: { services: { customerService: { enabled: false, releaseChatAssignment: true } } } },
    ]);
  });

  it("writes only the source when the value is unchanged, and only the value when the shop is already OWN", async () => {
    await entityStore.saveShopSettingOwn({ shopId: "s1", group: "CS_AI_ENABLED" as never, makeOwn: true, services: null });
    expect(calls(SET_SHOP_SETTING_SOURCE_MUTATION)).toHaveLength(1);
    expect(calls(UPDATE_SHOP_MUTATION)).toHaveLength(0);

    mocks.mutate.mockClear();
    await entityStore.saveShopSettingOwn({
      shopId: "s1",
      group: "CS_AI_ENABLED" as never,
      makeOwn: false,
      services: { customerService: { enabled: true } },
    });
    expect(calls(SET_SHOP_SETTING_SOURCE_MUTATION)).toHaveLength(0);
    expect(calls(UPDATE_SHOP_MUTATION)).toHaveLength(1);
  });
});
