import { describe, expect, it, vi } from "vitest";
import { Kind, parse, print, type SelectionSetNode } from "graphql";
import {
  INIT_ADS_ADVERTISERS_QUERY,
  INIT_BILLING_OVERVIEW_QUERY,
  INIT_INVENTORY_GOODS_QUERY,
  INIT_ME_QUERY,
  INIT_PLATFORM_APPS_QUERY,
  INIT_SHOPS_QUERY,
  INIT_SURFACES_QUERY,
  INIT_WAREHOUSES_QUERY,
  INIT_WMS_ACCOUNTS_QUERY,
  TOOL_SPECS_SYNC_QUERY,
} from "@rivonclaw/core";
import { SHOP_FIELDS_FRAGMENT } from "../../api/shops-queries.js";
import { entityStore } from "../../store/entity-store.js";
import { bootstrapEntities, type WebHostStore } from "./web-bootstrap.js";

const ME = {
  __typename: "MeResponse",
  userId: "u1",
  email: "owner@example.com",
  name: "Owner",
  enrolledModules: ["GLOBAL_ECOMMERCE_SELLER"],
  entitlementKeys: [],
  accountId: "u1",
  isOwner: true,
  permissionScopes: [],
  createdAt: "2026-01-01T00:00:00.000Z",
};

// The same store actions the web host drives in the browser; nothing is stubbed
// below the requester, so this is the population path end to end.
const store: WebHostStore = {
  clearCloudEntities: () => entityStore.clearCloudEntities(),
  clearCloudDataExceptUser: (o) => entityStore.clearCloudDataExceptUser(o),
  setAuthBootstrap: (s, e) => entityStore.setAuthBootstrap(s, e ?? null),
  ingestGraphQLResponse: (d) => entityStore.ingestGraphQLResponse(d),
  applyAdsEntityDelta: (ids, d) => entityStore.applyAdsEntityDelta(ids, d),
  removeEntity: (t, id) => entityStore.removeEntity(t, id),
  upsertShopsFromGraphQL: (s, r) => entityStore.upsertShopsFromGraphQL(s, r),
  shopIds: () => entityStore.shops.map((s) => s.id),
};

describe("web host startup population", () => {
  it("loads the account and, for an e-commerce account, its shops into the entity store", async () => {
    const request = vi.fn(async (query: string) => {
      if (query === INIT_ME_QUERY) return { me: ME };
      if (query === INIT_SHOPS_QUERY) {
        return { shops: [{ __typename: "Shop", id: "shop-1", platform: "TIKTOK_SHOP", platformShopId: "p1", shopName: "Brightloom" }] };
      }
      return {};
    });

    await expect(bootstrapEntities(store, request as never)).resolves.toBe(true);

    expect(entityStore.currentUser?.userId).toBe("u1");
    expect(entityStore.shops.map((s) => s.id)).toEqual(["shop-1"]);
    expect(entityStore.shopLifecycle.status).toBe("ready");
    expect(entityStore.authBootstrap.status).toBe("ready");
    const queries = request.mock.calls.map((c) => c[0]);
    // The tools and surfaces are read on first use (`ensureToolCatalog`), not at startup.
    expect(queries).not.toContain(TOOL_SPECS_SYNC_QUERY);
    expect(queries).not.toContain(INIT_SURFACES_QUERY);
    expect(queries).toContain(INIT_PLATFORM_APPS_QUERY);
    expect(queries).toContain(INIT_BILLING_OVERVIEW_QUERY);
    expect(queries).toContain(INIT_SHOPS_QUERY);
    expect(queries).not.toContain(INIT_ADS_ADVERTISERS_QUERY);
    expect(queries).not.toContain(INIT_WMS_ACCOUNTS_QUERY);
    expect(queries).not.toContain(INIT_WAREHOUSES_QUERY);
    expect(queries).not.toContain(INIT_INVENTORY_GOODS_QUERY);
  });

  it("sends the account-wide queries together with me; only the shops wait for it", async () => {
    let answerMe!: () => void;
    const meAnswered = new Promise<void>((resolve) => (answerMe = resolve));
    const request = vi.fn(async (query: string) => {
      if (query === INIT_ME_QUERY) {
        await meAnswered;
        return { me: ME };
      }
      return {};
    });
    const done = bootstrapEntities(store, request as never);
    await new Promise((resolve) => setTimeout(resolve, 0));
    const before = request.mock.calls.map((c) => c[0]);
    expect(before).toEqual(
      expect.arrayContaining([INIT_ME_QUERY, INIT_PLATFORM_APPS_QUERY, INIT_BILLING_OVERVIEW_QUERY]),
    );
    expect(before).not.toContain(INIT_SHOPS_QUERY);
    answerMe();
    await expect(done).resolves.toBe(true);
    expect(request.mock.calls.map((c) => c[0])).toContain(INIT_SHOPS_QUERY);
  });

  it("sends no `me` query when the session already has the account, and the shops go out in the first wave", async () => {
    const request = vi.fn(async (query: string) => {
      if (query === INIT_SHOPS_QUERY) {
        return { shops: [{ __typename: "Shop", id: "shop-1", platform: "TIKTOK_SHOP", platformShopId: "p1", shopName: "Brightloom" }] };
      }
      return {};
    });
    const done = bootstrapEntities(store, request as never, Promise.resolve(), ME as never);
    // Everything is sent synchronously: nothing waited for an answer first.
    const sent = request.mock.calls.map((c) => c[0]);
    expect(sent).toEqual(
      expect.arrayContaining([INIT_PLATFORM_APPS_QUERY, INIT_BILLING_OVERVIEW_QUERY, INIT_SHOPS_QUERY]),
    );
    expect(sent).not.toContain(INIT_ME_QUERY);
    await expect(done).resolves.toBe(true);
    expect(entityStore.currentUser?.userId).toBe("u1");
    expect(entityStore.shops.map((s) => s.id)).toEqual(["shop-1"]);
    expect(entityStore.authBootstrap.status).toBe("ready");
  });

  it("skips the shops for a session account without the module, still without a `me` query", async () => {
    const request = vi.fn(async () => ({}));
    await bootstrapEntities(store, request as never, Promise.resolve(), { ...ME, enrolledModules: [] } as never);
    const sent = (request.mock.calls as unknown as string[][]).map((c) => c[0]);
    expect(sent).not.toContain(INIT_SHOPS_QUERY);
    expect(sent).not.toContain(INIT_ME_QUERY);
  });

  it("is not 'ready' until the work it was told to wait for is done", async () => {
    let release!: () => void;
    const gate = new Promise<void>((resolve) => (release = resolve));
    const request = vi.fn(async (query: string) => (query === INIT_ME_QUERY ? { me: ME } : {}));
    const done = bootstrapEntities(store, request as never, gate);
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(entityStore.authBootstrap.status).toBe("loading");
    release();
    await expect(done).resolves.toBe(true);
    expect(entityStore.authBootstrap.status).toBe("ready");
  });

  it("skips the e-commerce queries for an account without the module", async () => {
    const request = vi.fn(async (query: string) =>
      query === INIT_ME_QUERY ? { me: { ...ME, enrolledModules: [] } } : {},
    );
    await bootstrapEntities(store, request as never);
    expect(request.mock.calls.map((c) => c[0])).not.toContain(INIT_SHOPS_QUERY);
  });

  it("keeps going when one startup query fails and says so", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const request = vi.fn(async (query: string) => {
      if (query === INIT_ME_QUERY) return { me: ME };
      if (query === INIT_BILLING_OVERVIEW_QUERY) throw new Error("billing down");
      return {};
    });
    await expect(bootstrapEntities(store, request as never)).resolves.toBe(true);
    expect(error).toHaveBeenCalledWith(expect.stringContaining("BillingOverview"), expect.any(Error));
    expect(entityStore.authBootstrap.status).toBe("ready");
    error.mockRestore();
  });

  it("reports signed out and empties the store when no account is behind the session", async () => {
    const request = vi.fn(async () => ({ me: null }));
    await expect(bootstrapEntities(store, request as never)).resolves.toBe(false);
    expect(entityStore.currentUser).toBeNull();
    expect(entityStore.authBootstrap.status).toBe("signed_out");
  });

  it("marks the bootstrap as failed when the account query itself fails", async () => {
    const request = vi.fn(async () => {
      throw new Error("backend down");
    });
    await expect(bootstrapEntities(store, request as never)).rejects.toThrow("backend down");
    expect(entityStore.authBootstrap.status).toBe("error");
  });
});

/** Dotted paths of every leaf field a selection set asks for. */
function leafPaths(selectionSet: SelectionSetNode, prefix = ""): string[] {
  return selectionSet.selections.flatMap((selection) => {
    if (selection.kind !== Kind.FIELD) return [];
    const path = `${prefix}${selection.name.value}`;
    return selection.selectionSet ? leafPaths(selection.selectionSet, `${path}.`) : [path];
  });
}

describe("startup shop list", () => {
  // Pages open on the list startup read (`ensureShopsLoaded`) instead of reading their own, so it
  // must carry everything the pages' own shop query (`ShopFields`) would have brought.
  it("selects every field the pages' shop query selects", () => {
    const startup = parse(INIT_SHOPS_QUERY);
    const operation = startup.definitions[0];
    if (operation?.kind !== Kind.OPERATION_DEFINITION) throw new Error("not an operation");
    const shopsField = operation.selectionSet.selections[0];
    if (shopsField?.kind !== Kind.FIELD || !shopsField.selectionSet) throw new Error("no shops field");
    const fragment = parse(print(SHOP_FIELDS_FRAGMENT)).definitions[0];
    if (fragment?.kind !== Kind.FRAGMENT_DEFINITION) throw new Error("not a fragment");

    const startupPaths = new Set(leafPaths(shopsField.selectionSet));
    const missing = leafPaths(fragment.selectionSet).filter((path) => !startupPaths.has(path));
    expect(missing).toEqual([]);
  });
});

