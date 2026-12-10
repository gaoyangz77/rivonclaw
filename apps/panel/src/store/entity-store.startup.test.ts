import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { onPatch, type IJsonPatch } from "mobx-state-tree";
import { getHost, installHost, type HostAdapter } from "../host/index.js";
import { ADS_ADVERTISERS_QUERY, ADS_STORE_ACCESSES_QUERY } from "../api/ads-queries.js";
import {
  BILLING_OVERVIEW_QUERY,
  BILLING_PLAN_DEFINITIONS_QUERY,
  READ_PAYMENTS_QUERY,
} from "../api/billing-queries.js";
import {
  READ_INVENTORY_GOODS_QUERY,
  READ_WAREHOUSES_QUERY,
  READ_WMS_ACCOUNTS_QUERY,
} from "../api/inventory-queries.js";
import { PLATFORM_APPS_QUERY, SHOPS_QUERY } from "../api/shops-queries.js";

const mocks = vi.hoisted(() => ({
  query: vi.fn(),
  mutate: vi.fn(),
  syncOfficialPresetSkills: vi.fn().mockResolvedValue(undefined),
}));

vi.mock("../api/apollo-client.js", () => ({
  getClient: () => ({
    query: mocks.query,
    mutate: mocks.mutate,
  }),
}));

vi.mock("../api/official-preset-skills.js", () => ({
  syncOfficialPresetSkills: mocks.syncOfficialPresetSkills,
}));

import { entityStore } from "./entity-store.js";

const desktopHost = getHost();

function makeHost(
  stateFeed: "local" | "stream",
  session: { authenticated: boolean; tokenPresent: boolean } = {
    authenticated: true,
    tokenPresent: true,
  },
): HostAdapter {
  return {
    ...desktopHost,
    stateFeed,
    auth: {
      ...desktopHost.auth,
      getSession: vi.fn().mockResolvedValue(session),
    },
  } as HostAdapter;
}

describe("entityStore startup & lazy Ads loading", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useRealTimers();
    entityStore.clearCloudEntities();
    entityStore.setAuthBootstrap("signed_out", null);
    mocks.query.mockResolvedValue({ data: {} });
    mocks.syncOfficialPresetSkills.mockResolvedValue(undefined);
  });

  afterEach(() => {
    vi.useRealTimers();
    installHost(desktopHost);
  });

  describe("initSession()", () => {
    it("on Web (stateFeed: local), only fetches missing billingPlanDefinitions and skips duplicate startup queries", async () => {
      installHost(makeHost("local"));

      await entityStore.initSession();

      const queriedDocs = mocks.query.mock.calls.map(([opts]) => opts.query);
      expect(queriedDocs).toEqual([BILLING_PLAN_DEFINITIONS_QUERY]);
      expect(queriedDocs).not.toContain(BILLING_OVERVIEW_QUERY);
      expect(queriedDocs).not.toContain(PLATFORM_APPS_QUERY);
      expect(queriedDocs).not.toContain(SHOPS_QUERY);
      expect(queriedDocs).not.toContain(READ_PAYMENTS_QUERY);
      expect(queriedDocs).not.toContain(ADS_ADVERTISERS_QUERY);
      expect(queriedDocs).not.toContain(ADS_STORE_ACCESSES_QUERY);
      expect(queriedDocs).not.toContain(READ_WMS_ACCOUNTS_QUERY);
      expect(queriedDocs).not.toContain(READ_WAREHOUSES_QUERY);
      expect(queriedDocs).not.toContain(READ_INVENTORY_GOODS_QUERY);
      expect(mocks.syncOfficialPresetSkills).not.toHaveBeenCalled();

      // If billingPlanDefinitions are already populated, 0 GraphQL calls happen on Web.
      mocks.query.mockClear();
      entityStore.ingestGraphQLResponse({
        billingPlanDefinitions: [
          {
            __typename: "BillingPlanDefinition",
            planId: "RIVONCLAW_AI_MAX",
            product: "LLM_USAGE",
            name: "Max",
            priceCurrency: "USD",
            priceMonthly: "79",
            metered: true,
          },
        ],
      });

      await entityStore.initSession();
      expect(mocks.query).not.toHaveBeenCalled();
    });

    it("on Desktop (stateFeed: stream) with authBootstrap.status === 'ready', skips redundant core queries", async () => {
      installHost(makeHost("stream"));
      entityStore.setAuthBootstrap("ready", null);

      await entityStore.initSession();

      const queriedDocs = mocks.query.mock.calls.map(([opts]) => opts.query);
      expect(queriedDocs).toEqual([BILLING_PLAN_DEFINITIONS_QUERY]);
      expect(queriedDocs).not.toContain(BILLING_OVERVIEW_QUERY);
      expect(queriedDocs).not.toContain(SHOPS_QUERY);
      expect(queriedDocs).not.toContain(ADS_ADVERTISERS_QUERY);
      expect(queriedDocs).not.toContain(READ_WMS_ACCOUNTS_QUERY);
      expect(mocks.syncOfficialPresetSkills).toHaveBeenCalledWith("safe");
    });

    it("on Desktop (stateFeed: stream) with authBootstrap.status !== 'ready', falls back to core queries only (not Ads/WMS/Inventory/Payments)", async () => {
      installHost(makeHost("stream"));
      entityStore.setAuthBootstrap("loading", null);

      await entityStore.initSession();

      const queriedDocs = mocks.query.mock.calls.map(([opts]) => opts.query);
      expect(queriedDocs).toContain(BILLING_OVERVIEW_QUERY);
      expect(queriedDocs).toContain(BILLING_PLAN_DEFINITIONS_QUERY);
      expect(queriedDocs).toContain(PLATFORM_APPS_QUERY);
      expect(queriedDocs).toContain(SHOPS_QUERY);
      expect(queriedDocs).not.toContain(READ_PAYMENTS_QUERY);
      expect(queriedDocs).not.toContain(ADS_ADVERTISERS_QUERY);
      expect(queriedDocs).not.toContain(ADS_STORE_ACCESSES_QUERY);
      expect(queriedDocs).not.toContain(READ_WMS_ACCOUNTS_QUERY);
      expect(queriedDocs).not.toContain(READ_WAREHOUSES_QUERY);
      expect(queriedDocs).not.toContain(READ_INVENTORY_GOODS_QUERY);
      expect(mocks.syncOfficialPresetSkills).toHaveBeenCalledWith("safe");
    });
  });

  describe("fetchShops()", () => {
    it("skips duplicate shop write on Web when createIngestLink already ingested SHOPS_QUERY", async () => {
      installHost(makeHost("local"));
      const shopPayload = {
        __typename: "Shop",
        id: "shop-1",
        platform: "TIKTOK_SHOP",
        platformShopId: "p-1",
        shopName: "Brightloom",
      };

      mocks.query.mockImplementation(async () => {
        // Simulate createIngestLink running synchronously before query resolves
        entityStore.ingestGraphQLResponse({ shops: [shopPayload] });
        return { data: { shops: [shopPayload] } };
      });

      const generationBefore = entityStore.shopLifecycle.generation;
      const patches: IJsonPatch[] = [];
      const dispose = onPatch(entityStore, (patch) => patches.push(patch));
      await entityStore.fetchShops();
      dispose();

      expect(entityStore.shops.map((s) => s.id)).toEqual(["shop-1"]);
      expect(entityStore.shopLifecycle.generation).toBe(generationBefore + 1);
      expect(entityStore.shopLifecycle.lastRefreshReason).toBe("graphql:shops");
      expect(patches.filter((p) => p.path.startsWith("/shops"))).toHaveLength(1);
    });
  });

  describe("ensureAdsLoaded()", () => {
    it("fetches ADS_ADVERTISERS_QUERY and ADS_STORE_ACCESSES_QUERY in parallel and respects 60s TTL", async () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date("2026-12-03T10:00:00.000Z"));

      await entityStore.ensureAdsLoaded();
      expect(mocks.query).toHaveBeenCalledTimes(2);
      expect(mocks.query.mock.calls.map(([opts]) => opts.query)).toEqual([
        ADS_ADVERTISERS_QUERY,
        ADS_STORE_ACCESSES_QUERY,
      ]);
      expect(entityStore.adsLoadedAt).toBe(Date.now());

      // Within 60s TTL -> 0 network calls
      mocks.query.mockClear();
      vi.advanceTimersByTime(59_000);
      await entityStore.ensureAdsLoaded();
      expect(mocks.query).not.toHaveBeenCalled();

      // Expired after 60s -> refetches
      vi.advanceTimersByTime(2_000);
      await entityStore.ensureAdsLoaded();
      expect(mocks.query).toHaveBeenCalledTimes(2);
    });

    it("deduplicates concurrent in-flight promises and supports force: true", async () => {
      let resolveAdvertisers!: () => void;
      let resolveAccesses!: () => void;
      mocks.query.mockImplementation(({ query }) => {
        if (query === ADS_ADVERTISERS_QUERY) {
          return new Promise((resolve) => {
            resolveAdvertisers = () => resolve({ data: {} });
          });
        }
        return new Promise((resolve) => {
          resolveAccesses = () => resolve({ data: {} });
        });
      });

      const p1 = entityStore.ensureAdsLoaded();
      const p2 = entityStore.ensureAdsLoaded();
      expect(p1).toBe(p2);
      expect(mocks.query).toHaveBeenCalledTimes(2);

      resolveAdvertisers();
      resolveAccesses();
      await Promise.all([p1, p2]);
      expect(entityStore.adsLoadedAt).not.toBeNull();

      // force: true bypasses TTL cache
      mocks.query.mockClear();
      mocks.query.mockResolvedValue({ data: {} });
      await entityStore.ensureAdsLoaded({ force: true });
      expect(mocks.query).toHaveBeenCalledTimes(2);
    });

    it("resets adsLoadedAt = null on clearAuth, clearCloudEntities, and clearCloudDataExceptUser", async () => {
      await entityStore.ensureAdsLoaded();
      expect(entityStore.adsLoadedAt).not.toBeNull();

      entityStore.clearAuth();
      expect(entityStore.adsLoadedAt).toBeNull();

      await entityStore.ensureAdsLoaded();
      expect(entityStore.adsLoadedAt).not.toBeNull();

      entityStore.clearCloudEntities();
      expect(entityStore.adsLoadedAt).toBeNull();

      await entityStore.ensureAdsLoaded();
      expect(entityStore.adsLoadedAt).not.toBeNull();

      entityStore.clearCloudDataExceptUser();
      expect(entityStore.adsLoadedAt).toBeNull();
    });
  });

  describe("ensureShopsLoaded()", () => {
    const SHOP = { __typename: "Shop", id: "shop-1", platform: "TIKTOK_SHOP", platformShopId: "p1", shopName: "S" };

    it("reads nothing while the list startup just read is under 60s old, then reads again", async () => {
      vi.useFakeTimers();
      vi.setSystemTime(new Date("2026-12-10T10:00:00.000Z"));
      // Startup ingests the list through the same action every full list goes through.
      entityStore.ingestGraphQLResponse({ shops: [SHOP] });
      expect(entityStore.shopListLoadedAt).toBe(Date.now());

      await entityStore.ensureShopsLoaded();
      expect(mocks.query).not.toHaveBeenCalled();

      vi.advanceTimersByTime(61_000);
      mocks.query.mockResolvedValue({ data: { shops: [SHOP] } });
      await entityStore.ensureShopsLoaded();
      expect(mocks.query.mock.calls.map(([opts]) => opts.query)).toEqual([SHOPS_QUERY]);
    });

    it("shares one read between pages that open together", async () => {
      let answer!: () => void;
      mocks.query.mockImplementation(
        () => new Promise((resolve) => (answer = () => resolve({ data: { shops: [SHOP] } }))),
      );
      const first = entityStore.ensureShopsLoaded();
      const second = entityStore.ensureShopsLoaded();
      expect(first).toBe(second);
      expect(mocks.query).toHaveBeenCalledTimes(1);
      answer();
      await Promise.all([first, second]);
      expect(entityStore.shopListLoadedAt).not.toBeNull();
    });

    it("forgets the time when the shops are cleared", async () => {
      entityStore.ingestGraphQLResponse({ shops: [SHOP] });
      entityStore.clearCloudDataExceptUser({ preserveShops: true });
      expect(entityStore.shopListLoadedAt).not.toBeNull();
      entityStore.clearCloudDataExceptUser();
      expect(entityStore.shopListLoadedAt).toBeNull();
      entityStore.ingestGraphQLResponse({ shops: [SHOP] });
      entityStore.clearCloudEntities();
      expect(entityStore.shopListLoadedAt).toBeNull();
    });
  });

  describe("ensureToolCatalog()", () => {
    it("on Web, reads the tools and surfaces once, and again after the account's data is cleared", async () => {
      installHost(makeHost("local"));
      await entityStore.ensureToolCatalog();
      const names = mocks.query.mock.calls.map(([opts]) => opts.query.definitions[0].name.value);
      expect(names).toEqual(["ToolCatalog", "Surfaces"]);
      expect(entityStore.toolCatalogLoadedAt).not.toBeNull();

      mocks.query.mockClear();
      await entityStore.ensureToolCatalog();
      expect(mocks.query).not.toHaveBeenCalled();

      entityStore.clearCloudDataExceptUser({ preserveShops: true });
      expect(entityStore.toolCatalogLoadedAt).toBeNull();
      await entityStore.ensureToolCatalog();
      expect(mocks.query).toHaveBeenCalledTimes(2);
    });

    it("on Desktop reads nothing: its event stream carries the tools", async () => {
      installHost(makeHost("stream"));
      await entityStore.ensureToolCatalog();
      expect(mocks.query).not.toHaveBeenCalled();
    });
  });
});
