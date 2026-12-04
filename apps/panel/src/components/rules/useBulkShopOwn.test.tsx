// @vitest-environment jsdom

import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { GQL } from "@rivonclaw/core";
import { featureRefusal } from "../../../test/plan-notice-fixtures.js";

interface FakeShop {
  id: string;
  shopName: string;
  mode: GQL.ShopSettingSourceMode;
  text: string;
  enabled?: boolean;
  runner?: boolean;
}

const hoisted = vi.hoisted(() => ({
  store: {} as any,
  runForShops: vi.fn(),
}));
vi.mock("../../store/EntityStoreProvider.js", () => ({ useEntityStore: () => hoisted.store }));
// The runner question reads the shops' services; a shop here has a runner when `runner` is set.
vi.mock("../../lib/shop-ai-runner.js", () => ({
  shopIdsWithAiButNoRunner: (shops: FakeShop[]) => shops.filter((shop) => shop.enabled && !shop.runner).map((shop) => shop.id),
}));

import { useBulkShopOwn, BULK_SAVE_CONCURRENCY } from "./useBulkShopOwn.js";
import type { SettingGroupDescriptor } from "./rules-types.js";

const { Own, Inherit } = GQL.ShopSettingSourceMode;

const descriptor = {
  group: "CS_BUSINESS_PROMPT",
  id: "csBusinessPrompt",
  readShopValue: (shop: FakeShop) => shop.text,
  toShopServicesInput: (value: string) => ({ customerService: { businessPrompt: value } }),
} as unknown as SettingGroupDescriptor<string>;

const aiDescriptor = {
  ...descriptor,
  aiService: { service: "CUSTOMER_SERVICE", isOn: (value: string) => value === "on" },
} as unknown as SettingGroupDescriptor<string>;

function shops(...list: Array<Partial<FakeShop> & { id: string }>): FakeShop[] {
  return list.map((shop) => ({ shopName: `Shop ${shop.id}`, mode: Inherit, text: "old", ...shop }));
}

/** A store whose writes can be refused per shop and held open to watch the concurrency. */
function installStore(initial: FakeShop[], refuse: Record<string, unknown> = {}) {
  let inFlight = 0;
  const peak = { value: 0 };
  hoisted.store = {
    shops: initial.map((shop) => ({
      ...shop,
      settingSource: () => ({ mode: shop.mode }),
    })),
    fetchShopSettingDefaults: vi.fn().mockResolvedValue(undefined),
    fetchShops: vi.fn().mockResolvedValue(undefined),
    saveShopSettingOwn: vi.fn(async (input: { shopId: string; makeOwn: boolean; services: unknown }) => {
      inFlight += 1;
      peak.value = Math.max(peak.value, inFlight);
      await new Promise((resolve) => setTimeout(resolve, 5));
      inFlight -= 1;
      if (refuse[input.shopId]) throw refuse[input.shopId];
      const shop = hoisted.store.shops.find((candidate: FakeShop) => candidate.id === input.shopId);
      shop.mode = Own;
      shop.settingSource = () => ({ mode: Own });
      if (input.services) shop.text = (input.services as any).customerService.businessPrompt;
    }),
  };
  return peak;
}

beforeEach(() => {
  hoisted.runForShops.mockReset().mockResolvedValue(undefined);
  vi.spyOn(console, "error").mockImplementation(() => {});
});

const render = (d: SettingGroupDescriptor<string> = descriptor) =>
  renderHook(() => useBulkShopOwn(d, hoisted.runForShops));

describe("useBulkShopOwn", () => {
  it("writes the value into every shop, making followers their own first, and refreshes once", async () => {
    installStore(shops({ id: "a" }, { id: "b", mode: Own, text: "other" }));
    const { result } = render();
    let allSaved = false;
    await act(async () => {
      allSaved = await result.current.save(["a", "b"], "new");
    });
    expect(allSaved).toBe(true);
    expect(hoisted.store.saveShopSettingOwn.mock.calls.map(([input]: any) => input)).toEqual(
      expect.arrayContaining([
        { shopId: "a", group: "CS_BUSINESS_PROMPT", makeOwn: true, services: { customerService: { businessPrompt: "new" } } },
        { shopId: "b", group: "CS_BUSINESS_PROMPT", makeOwn: false, services: { customerService: { businessPrompt: "new" } } },
      ]),
    );
    expect(result.current.result).toEqual({ saved: 2, failures: [] });
    expect(hoisted.store.fetchShops).toHaveBeenCalledTimes(1);
    expect(hoisted.store.fetchShopSettingDefaults).toHaveBeenCalledTimes(1);
  });

  it("writes only the source for a following shop that already holds the value, and nothing for an identical own shop", async () => {
    installStore(shops({ id: "a", text: "same" }, { id: "b", mode: Own, text: "same" }));
    const { result } = render();
    await act(async () => {
      await result.current.save(["a", "b"], "same");
    });
    expect(hoisted.store.saveShopSettingOwn).toHaveBeenCalledTimes(1);
    expect(hoisted.store.saveShopSettingOwn).toHaveBeenCalledWith({
      shopId: "a",
      group: "CS_BUSINESS_PROMPT",
      makeOwn: true,
      services: null,
    });
    expect(result.current.result?.saved).toBe(2);
  });

  it("keeps saving the other shops when one is refused, and reports it with its reason", async () => {
    const refusal = Object.assign(new Error("bad"), { errors: [{ extensions: { code: "SHOP_SETTING_VALUE_INVALID" } }] });
    installStore(shops({ id: "a" }, { id: "b" }, { id: "c" }), { b: refusal });
    const { result } = render();
    let allSaved = true;
    await act(async () => {
      allSaved = await result.current.save(["a", "b", "c"], "new");
    });
    expect(allSaved).toBe(false);
    expect(result.current.result?.saved).toBe(2);
    expect(result.current.result?.failures).toEqual([
      expect.objectContaining({
        shopId: "b",
        label: "Shop b",
        reasonKey: "shopSettings.errors.SHOP_SETTING_VALUE_INVALID",
        planRefusal: null,
      }),
    ]);
    expect(hoisted.store.shops.find((shop: FakeShop) => shop.id === "c").text).toBe("new");
  });

  it("keeps a plan refusal for the plan notice and gives the shop the plan reason", async () => {
    const refusal = featureRefusal("DELIVERY_REMINDER");
    installStore(shops({ id: "a" }, { id: "b" }), { a: refusal });
    const { result } = render();
    await act(async () => {
      await result.current.save(["a", "b"], "new");
    });
    expect(result.current.result?.failures).toEqual([
      expect.objectContaining({ shopId: "a", reasonKey: "shopSettings.bulk.planRefused", planRefusal: refusal }),
    ]);
    expect(result.current.result?.saved).toBe(1);
  });

  it("shows an unclassified failure as the generic reason and logs it", async () => {
    installStore(shops({ id: "a" }), { a: new Error("boom") });
    const { result } = render();
    await act(async () => {
      await result.current.save(["a"], "new");
    });
    expect(result.current.result?.failures[0]?.reasonKey).toBe("shopSettings.errors.generic");
    expect(console.error).toHaveBeenCalled();
  });

  it("retries only the failed shops, with the value of the first attempt, and adds up the saved ones", async () => {
    const refusals: Record<string, unknown> = { b: new Error("later") };
    installStore(shops({ id: "a" }, { id: "b" }), refusals);
    const { result } = render();
    await act(async () => {
      await result.current.save(["a", "b"], "new");
    });
    expect(result.current.result?.failures.map((failure) => failure.shopId)).toEqual(["b"]);

    hoisted.store.saveShopSettingOwn.mockClear();
    delete refusals.b;
    let allSaved = false;
    await act(async () => {
      allSaved = await result.current.retryFailed();
    });
    expect(allSaved).toBe(true);
    expect(hoisted.store.saveShopSettingOwn.mock.calls.map(([input]: any) => input.shopId)).toEqual(["b"]);
    expect(hoisted.store.saveShopSettingOwn.mock.calls[0][0].services).toEqual({
      customerService: { businessPrompt: "new" },
    });
    expect(result.current.result).toEqual({ saved: 2, failures: [] });
  });

  it("never runs more writes at once than the limit", async () => {
    const list = Array.from({ length: 10 }, (_, index) => ({ id: `s${index}` }));
    const peak = installStore(shops(...list));
    const { result } = render();
    await act(async () => {
      await result.current.save(list.map((shop) => shop.id), "new");
    });
    expect(peak.value).toBe(BULK_SAVE_CONCURRENCY);
    expect(result.current.result?.saved).toBe(10);
  });

  it("reports progress while it runs", async () => {
    installStore(shops({ id: "a" }, { id: "b" }));
    const { result } = render();
    let running: Promise<boolean>;
    act(() => {
      running = result.current.save(["a", "b"], "new");
    });
    expect(result.current.running).toBe(true);
    expect(result.current.progress).toEqual({ done: 0, total: 2 });
    await act(async () => {
      await running;
    });
    expect(result.current.running).toBe(false);
    expect(result.current.progress).toBeNull();
  });

  it("starts the AI runner once, for the saved shops that have none, when the value turns the AI on", async () => {
    installStore(
      shops({ id: "a", enabled: true }, { id: "b", enabled: true, runner: true }, { id: "c", enabled: true }),
      { c: new Error("refused") },
    );
    const { result } = render(aiDescriptor);
    await act(async () => {
      await result.current.save(["a", "b", "c"], "on");
    });
    expect(hoisted.runForShops).toHaveBeenCalledTimes(1);
    expect(hoisted.runForShops).toHaveBeenCalledWith(["a"]);
  });

  it("starts no runner when the value does not turn the AI on", async () => {
    installStore(shops({ id: "a", enabled: true }));
    const { result } = render(aiDescriptor);
    await act(async () => {
      await result.current.save(["a"], "off");
    });
    expect(hoisted.runForShops).not.toHaveBeenCalled();
  });

  it("refuses to run for a group that cannot write a shop's own value", async () => {
    installStore(shops({ id: "a" }));
    const { result } = render({ ...descriptor, toShopServicesInput: undefined } as SettingGroupDescriptor<string>);
    await act(async () => {
      await expect(result.current.save(["a"], "new")).rejects.toThrow(/cannot write/);
    });
    expect(hoisted.store.saveShopSettingOwn).not.toHaveBeenCalled();
  });
});
