import {
  INIT_BILLING_OVERVIEW_QUERY,
  INIT_ME_QUERY,
  INIT_PLATFORM_APPS_QUERY,
  INIT_SHOPS_QUERY,
} from "@rivonclaw/core";
import type { AdsEntityDelta } from "@rivonclaw/core/models";
import type { GraphQLRequester } from "./web-graphql.js";
import type { WebSessionUser } from "./web-session.js";

const ECOMMERCE_MODULE_ID = "GLOBAL_ECOMMERCE_SELLER";

/**
 * The part of the entity store the web host writes. MST actions of the Panel
 * store; the host never keeps a node.
 */
export interface WebHostStore {
  clearCloudEntities(): void;
  clearCloudDataExceptUser(options?: { preserveShops?: boolean }): void;
  setAuthBootstrap(status: "signed_out" | "loading" | "ready" | "error", error?: string | null): void;
  ingestGraphQLResponse(data: Record<string, unknown>): void;
  /** Replace only the named Ads accounts' rows (see `applyAdsEntityDelta` in core). */
  applyAdsEntityDelta(advertiserIds: readonly string[], data: AdsEntityDelta): void;
  removeEntity(typeName: string, id: string): void;
  upsertShopsFromGraphQL(rawShops: unknown[], reason: string): void;
  /** Ids of the shops the user can see, read at call time. */
  shopIds(): string[];
}

/**
 * What Desktop's startup loads (`apps/desktop/src/app/bootstrap-auth-state.ts`), from the same
 * documents, ingested through the same store actions; less the tools and surfaces, which only the
 * account pages and the task form show and read on first use (`ensureToolCatalog`). The account-
 * wide queries go out together with `me`; only the shop list waits for it, since it depends on the
 * account's modules. When the session refresh just returned the account (`knownMe`), there is no
 * `me` to wait for and every query goes out at once. Returns false when there is no account behind
 * the session.
 */
export async function bootstrapEntities(
  store: WebHostStore,
  request: GraphQLRequester,
  /** Other startup work the Panel must not render without; awaited before the bootstrap is "ready". */
  alsoReady: Promise<unknown> = Promise.resolve(),
  /** The account the session refresh returned, when it is fresh enough to stand in for `me`. */
  knownMe: WebSessionUser | null = null,
): Promise<boolean> {
  store.setAuthBootstrap("loading", null);
  try {
    const accountQueries: Array<[string, string]> = [
      ["PlatformApps", INIT_PLATFORM_APPS_QUERY],
      ["BillingOverview", INIT_BILLING_OVERVIEW_QUERY],
    ];
    const meRequest = knownMe
      ? null
      : request<{ me?: { enrolledModules?: string[] | null } | null }>(INIT_ME_QUERY);
    const accountResults = Promise.allSettled(accountQueries.map(([, query]) => request(query)));
    const me: { enrolledModules?: string[] | null } | null = knownMe ?? (await meRequest!).me ?? null;
    if (!me) {
      store.clearCloudEntities();
      store.setAuthBootstrap("signed_out", null);
      return false;
    }

    const hasEcommerce = me.enrolledModules?.includes(ECOMMERCE_MODULE_ID) ?? false;
    const shopQueries: Array<[string, string]> = hasEcommerce ? [["Shops", INIT_SHOPS_QUERY]] : [];
    const shopResults = Promise.allSettled(shopQueries.map(([, query]) => request(query)));

    store.ingestGraphQLResponse({ me });
    const queries = [...accountQueries, ...shopQueries];
    const results = [...(await accountResults), ...(await shopResults)];

    store.clearCloudDataExceptUser({ preserveShops: hasEcommerce });
    results.forEach((result, index) => {
      if (result.status === "fulfilled") store.ingestGraphQLResponse(result.value);
      else console.error(`[web-host] startup query ${queries[index]![0]} failed`, result.reason);
    });

    await alsoReady;
    store.setAuthBootstrap("ready", null);
    return true;
  } catch (error) {
    store.setAuthBootstrap("error", error instanceof Error ? error.message : String(error));
    throw error;
  }
}
