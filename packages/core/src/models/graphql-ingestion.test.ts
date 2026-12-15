import { describe, expect, it } from "vitest";
import { getSnapshot, onPatch, types, type IJsonPatch } from "mobx-state-tree";
import { RootStoreModel } from "./RootStore.js";
import { isSnapshotEqual, reconcileMstCollection, sanitizeForMst } from "./graphql-ingestion.js";

const ItemModel = types.model("TestItem", {
  id: types.identifier,
  name: types.string,
  count: types.optional(types.number, 0),
  note: types.maybeNull(types.string),
  tags: types.optional(types.frozen<string[]>(), []),
});

const CollectionHolderModel = types
  .model("TestCollectionHolder", {
    items: types.optional(types.array(ItemModel), []),
  })
  .actions((self) => ({
    reconcile(rows: unknown[]) {
      return reconcileMstCollection(self.items, rows);
    },
  }));

function makeRawShop(id: string, name: string) {
  return {
    __typename: "Shop",
    id,
    userId: "user-1",
    platform: "TIKTOK_SHOP",
    platformAppId: "app-1",
    platformShopId: `platform-${id}`,
    collectionKey: "col-1",
    shopName: name,
    alias: null,
    authStatus: "ACTIVE",
    region: "US",
    timezone: "America/Los_Angeles",
    accessTokenExpiresAt: null,
    refreshTokenExpiresAt: null,
    services: null,
  };
}

describe("isSnapshotEqual", () => {
  it("normalizes null and undefined consistently with MST", () => {
    expect(isSnapshotEqual(null, undefined)).toBe(true);
    expect(isSnapshotEqual(undefined, null)).toBe(true);
    expect(
      isSnapshotEqual(
        { id: "1", note: null, nested: { label: null } },
        { id: "1", note: undefined, nested: { label: undefined } },
      ),
    ).toBe(true);
    expect(isSnapshotEqual({ id: "1", note: null }, { id: "1" })).toBe(true);
    expect(isSnapshotEqual({ id: "1", count: 0 }, { id: "1", count: undefined })).toBe(false);
    expect(isSnapshotEqual({ id: "1", flag: false }, { id: "1", flag: undefined })).toBe(false);
  });
});

describe("reconcileMstCollection", () => {
  it("reconciles 10,000 unchanged rows in < 50 ms with 0 patches", () => {
    const rawRows = Array.from({ length: 10_000 }, (_, index) => ({
      id: `item-${index}`,
      name: `Item ${index}`,
      count: index,
      note: index % 2 === 0 ? null : `Note ${index}`,
      tags: ["a", "b"],
    }));
    const holder = CollectionHolderModel.create({ items: [] });
    holder.reconcile(sanitizeForMst(rawRows) as unknown[]);

    const nextRows = sanitizeForMst(
      rawRows.map((row) => ({ ...row, tags: [...row.tags] })),
    ) as unknown[];

    const patches: IJsonPatch[] = [];
    const dispose = onPatch(holder, (patch) => patches.push(patch));

    const start = performance.now();
    const changed = holder.reconcile(nextRows);
    const elapsedMs = performance.now() - start;

    dispose();

    expect(changed).toBe(false);
    expect(patches).toEqual([]);
    expect(elapsedMs).toBeLessThan(50);
  }, 20_000);

  it("emits minimal patches when only a single item changes", () => {
    const rawRows = Array.from({ length: 50 }, (_, index) => ({
      id: `item-${index}`,
      name: `Item ${index}`,
      count: index,
      note: null,
      tags: ["tag-1"],
    }));
    const holder = CollectionHolderModel.create({ items: [] });
    holder.reconcile(sanitizeForMst(rawRows) as unknown[]);

    const updatedRaw = rawRows.map((row, index) =>
      index === 17 ? { ...row, name: "Updated 17", note: "changed" } : { ...row },
    );

    const patches: IJsonPatch[] = [];
    const dispose = onPatch(holder, (patch) => patches.push(patch));
    const changed = holder.reconcile(sanitizeForMst(updatedRaw) as unknown[]);
    dispose();

    expect(changed).toBe(true);
    expect(patches.length).toBeGreaterThan(0);
    expect(patches.every((patch) => patch.path.startsWith("/items/17/"))).toBe(true);
    expect(holder.items[17]?.name).toBe("Updated 17");
    expect(holder.items[17]?.note).toBe("changed");
  });

  it("handles inserts, deletes, and reorders accurately", () => {
    const holder = CollectionHolderModel.create({
      items: [
        { id: "a", name: "A", count: 1, note: null, tags: [] },
        { id: "b", name: "B", count: 2, note: null, tags: [] },
      ],
    });

    // Insert
    expect(
      holder.reconcile(
        sanitizeForMst([
          { id: "a", name: "A", count: 1, note: null, tags: [] },
          { id: "b", name: "B", count: 2, note: null, tags: [] },
          { id: "c", name: "C", count: 3, note: null, tags: [] },
        ]) as unknown[],
      ),
    ).toBe(true);
    expect(holder.items.map((item) => item.id)).toEqual(["a", "b", "c"]);

    // Reorder
    expect(
      holder.reconcile(
        sanitizeForMst([
          { id: "c", name: "C", count: 3, note: null, tags: [] },
          { id: "a", name: "A", count: 1, note: null, tags: [] },
          { id: "b", name: "B", count: 2, note: null, tags: [] },
        ]) as unknown[],
      ),
    ).toBe(true);
    expect(holder.items.map((item) => item.id)).toEqual(["c", "a", "b"]);

    // Delete
    expect(
      holder.reconcile(
        sanitizeForMst([
          { id: "c", name: "C", count: 3, note: null, tags: [] },
          { id: "b", name: "B", count: 2, note: null, tags: [] },
        ]) as unknown[],
      ),
    ).toBe(true);
    expect(holder.items.map((item) => item.id)).toEqual(["c", "b"]);
    expect(getSnapshot(holder.items)).toHaveLength(2);
  });

  it("skips shop array patches while still updating shopLifecycle metadata on replaceShopsFromGraphQL", () => {
    const store = RootStoreModel.create({});
    const initialShops = [makeRawShop("shop-1", "Shop One"), makeRawShop("shop-2", "Shop Two")];
    store.replaceShopsFromGraphQL(initialShops, "bootstrap");

    const patches: IJsonPatch[] = [];
    const dispose = onPatch(store, (patch) => patches.push(patch));
    store.replaceShopsFromGraphQL(
      [makeRawShop("shop-1", "Shop One"), makeRawShop("shop-2", "Shop Two")],
      "redundant-refresh",
    );
    dispose();

    expect(patches.some((patch) => patch.path.startsWith("/shops"))).toBe(false);
    expect(store.shopLifecycle.status).toBe("ready");
    expect(store.shopLifecycle.generation).toBe(2);
    expect(store.shopLifecycle.lastRefreshReason).toBe("redundant-refresh");
  });

  it("keeps the shop timezone from an ingested shop list", () => {
    const store = RootStoreModel.create({});
    store.replaceShopsFromGraphQL([makeRawShop("shop-1", "Shop One")], "bootstrap");
    expect(store.shops[0]!.timezone).toBe("America/Los_Angeles");
  });

  it("skips collection patches during ingestGraphQLResponse when rows are unchanged", () => {
    const store = RootStoreModel.create({});
    const adsPayload = {
      adsAdvertisers: [
        {
          __typename: "AdsAdvertiser",
          id: "adv-1",
          userId: "user-1",
          platform: "TIKTOK_ADS",
          ownerType: "MERCHANT",
          advertiserId: "12345",
          advertiserName: "Advertiser 1",
          authStatus: "AUTHORIZED",
          currency: "USD",
          timezone: "UTC",
          auth: {
            status: "AUTHORIZED",
            accessTokenExpiresAt: null,
            refreshTokenExpiresAt: null,
            authorizedAt: null,
            lastRefreshedAt: null,
            lastError: null,
          },
          createdAt: "2026-01-01T00:00:00.000Z",
          updatedAt: "2026-01-01T00:00:00.000Z",
        },
      ],
    };

    store.ingestGraphQLResponse(adsPayload);

    const patches: IJsonPatch[] = [];
    const dispose = onPatch(store, (patch) => patches.push(patch));
    store.ingestGraphQLResponse({
      adsAdvertisers: adsPayload.adsAdvertisers.map((row) => ({ ...row })),
    });
    dispose();

    expect(patches).toEqual([]);
  });

  it("keeps the supplementary authorizations when a shop response omits them", () => {
    const store = RootStoreModel.create({});
    const authorizations = [
      {
        features: ["AFFILIATE"],
        status: "NOT_AUTHORIZED",
        authorizedAt: null,
        expiresAt: null,
      },
    ];
    store.replaceShopsFromGraphQL(
      [{ ...makeRawShop("shop-1", "Shop One"), supplementaryAuthorizations: authorizations }],
      "bootstrap",
    );
    expect(store.shops[0]!.supplementaryAuthorizations[0]!.status).toBe("NOT_AUTHORIZED");

    // A document that does not select the field must not reset it ...
    store.upsertShopFromGraphQL(makeRawShop("shop-1", "Shop One renamed"), "partial-document");
    store.upsertShopsFromGraphQL([makeRawShop("shop-1", "Shop One again")], "partial-document");
    store.replaceShopsFromGraphQL([makeRawShop("shop-1", "Shop One")], "partial-document");
    expect(store.shops[0]!.supplementaryAuthorizations).toHaveLength(1);

    // ... while a document that selects it, even as an empty list, replaces it.
    store.upsertShopFromGraphQL(
      { ...makeRawShop("shop-1", "Shop One"), supplementaryAuthorizations: [] },
      "full-document",
    );
    expect(store.shops[0]!.supplementaryAuthorizations).toHaveLength(0);
  });
});
