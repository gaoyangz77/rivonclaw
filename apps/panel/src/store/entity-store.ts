import { reaction } from "mobx";
import { MessageTranslationModel } from "./models/MessageTranslationModel.js";
import { translationIdentity } from "../lib/message-translation.js";
import {
  addDisposer,
  applySnapshot,
  applyPatch,
  flow,
  getEnv,
  types,
  type IAnyModelType,
  type Instance,
  type IJsonPatch,
  type IStateTreeNode,
} from "mobx-state-tree";
import {
  RootStoreModel,
  productCategoryCacheSnapshot,
  PRODUCT_CATEGORY_CACHE_TTL_MS,
} from "@rivonclaw/core/models";
import type { GQL } from "@rivonclaw/core";
import { PRODUCT_CATEGORIES_SYNC_QUERY } from "../api/product-categories-query.js";
import {
  UserModel,
  SurfaceModel,
  ShopModel,
  AdsAdvertiserModel,
  AdsStoreBindingModel,
  WmsAccountModel,
  WarehouseModel,
  ShopWarehouseModel,
  InventoryGoodModel,
  ProviderKeyModel,
  ChannelAccountModel,
  ChannelManagerModel,
  CopilotPlanModel,
} from "./models/index.js";
import { PaymentModel } from "@rivonclaw/core/models";
import { EcommerceInventoryModel } from "./models/EcommerceInventoryModel.js";
import { EcommerceAfterSaleModel } from "./models/EcommerceAfterSaleModel.js";
import { EcommerceBadReviewModel } from "./models/EcommerceBadReviewModel.js";
import { SidebarCountsModel } from "./models/SidebarCountsModel.js";
import { CustomerServiceWorkspaceModel } from "./models/CustomerServiceWorkspaceModel.js";
import { CREATE_SURFACE_MUTATION, SURFACES_QUERY } from "../api/surfaces-queries.js";
import { TOOL_CATALOG_QUERY } from "../api/tool-catalog-queries.js";
import {
  AFFILIATE_ML_INSIGHTS_BULK_QUERY,
  SHOPS_QUERY,
  SHOP_QUERY,
  PLATFORM_APPS_QUERY,
  REAUTHORIZE_TIKTOK_SHOP_MUTATION,
  START_SHOP_SUPPLEMENTARY_AUTHORIZATION_MUTATION,
  START_SHOP_AUTHORIZATION_MUTATION,
  PRESET_SKILLS_QUERY,
} from "../api/shops-queries.js";
import {
  ADS_ADVERTISERS_QUERY,
  ADS_STORE_ACCESSES_QUERY,
  INITIATE_TIKTOK_ADS_OAUTH_MUTATION,
} from "../api/ads-queries.js";
import { START_COPILOT_PLAN_CHECKOUT_MUTATION } from "../api/copilot-plan-queries.js";
import type { CopilotPlanCheckoutInput } from "../lib/copilot-plan.js";
import {
  ACCOUNT_LLM_BILLING_QUERY,
  BILLING_OVERVIEW_QUERY,
  BILLING_PLAN_DEFINITIONS_QUERY,
  CANCEL_BILLING_SUBSCRIPTION_MUTATION,
  CREATE_STRIPE_BILLING_PORTAL_SESSION_MUTATION,
  READ_PAYMENTS_QUERY,
  REFRESH_PAYMENT_MUTATION,
  START_BILLING_SUBSCRIPTION_MUTATION,
} from "../api/billing-queries.js";
import { syncOfficialPresetSkills } from "../api/official-preset-skills.js";
import { trackEvent } from "../api/settings.js";
import { parseChannelSessionRecipient } from "../lib/chat-session-keys.js";
import { getHost, type HostAuthSession } from "../host/index.js";
import { gql } from "@apollo/client/core";
import type { ShopAiService } from "../lib/shop-ai-runner.js";
import { shopAiRunnerActions, type ShopAiRunnerOutcome } from "./shop-ai-runner-actions.js";
import { shopSettingActions } from "./shop-setting-actions.js";
import type { PanelStoreEnv } from "./types.js";

/**
 * ToolSpecs query — fires through Desktop proxy which ingests the response
 * into the MST store. Panel receives updates via SSE patches.
 */
const TOOL_SPECS_SYNC_QUERY = gql`
  query ToolSpecsSync {
    toolSpecs {
      id
      name
      category
      displayName
      description
      supportsPersistResult
      resultSchema
      resultMode
      surfaces
      runProfiles
      graphqlOperation
      operationType
      parameters {
        name
        type
        description
        graphqlVar
        required
        defaultValue
        enumValues
        isList
        children {
          name
          type
          description
          graphqlVar
          required
          defaultValue
          enumValues
          isList
          children {
            name
            type
            description
            graphqlVar
            required
            defaultValue
            enumValues
            isList
          }
        }
      }
      contextBindings {
        paramName
        contextField
      }
      restMethod
      restEndpoint
      restContentType
      supportedPlatforms
      prune
    }
  }
`;

function stripTypename<T>(value: T): T {
  if (Array.isArray(value)) return value.map(stripTypename) as T;
  if (value && typeof value === "object") {
    const result: Record<string, unknown> = {};
    for (const [key, item] of Object.entries(value)) {
      if (key !== "__typename") result[key] = stripTypename(item);
    }
    return result as T;
  }
  return value;
}

type AffiliateMlInsightModelScope = "user" | "region" | "shop";
type SessionTabAliasTarget = { key: string; recipientAlias?: string };

const AffiliateMlInsightRowModel = types.model("AffiliateMlInsightRow", {
  key: types.identifier,
  subjectKey: types.string,
  kind: types.enumeration(["user", "shop"]),
  shopId: types.maybe(types.string),
  modelScope: types.enumeration(["user", "region", "shop"]),
  availability: types.optional(types.frozen(), []),
  automaticSelection: types.maybeNull(types.frozen()),
  failed: types.optional(types.boolean, false),
});

function affiliateMlInsightSubjectKey(shopId?: string | null): string {
  return shopId ? `shop:${shopId}` : "user";
}

function cleanRecipientLookupPart(value: string): string {
  return value.trim();
}

function recipientAliasFromAccount(
  account:
    | {
        channelId?: string;
        accountId?: string;
        recipients?: { labels?: Record<string, string> } | null;
      }
    | null
    | undefined,
  channelId: string,
  accountId: string,
  recipientId: string,
): string | null {
  if (account?.channelId !== undefined && cleanRecipientLookupPart(account.channelId) !== channelId)
    return null;
  if (cleanRecipientLookupPart(account?.accountId ?? "") !== accountId) return null;
  const label = account?.recipients?.labels?.[recipientId]?.trim();
  return label || null;
}

/**
 * Panel-specific extension of RootStoreModel with CRUD mutation actions,
 * auth/session management, module enrollment, and entity sync.
 * Mutations fire GraphQL via `getEnv(self).apolloClient`. The response flows
 * through Desktop proxy -> ingestGraphQLResponse -> MST -> SSE -> Panel auto-updates,
 * so we do NOT manually update the store here.
 *
 * Entity-level actions (update, delete) live on per-model files in ./models/.
 * RootStore retains session-level actions and create operations (where no instance exists yet).
 */
const PanelRootStoreModel: IAnyModelType = RootStoreModel.props({
  currentUser: types.maybeNull(UserModel),
  surfaces: types.optional(types.array(SurfaceModel), []),
  shops: types.optional(types.array(ShopModel), []),
  adsAdvertisers: types.optional(types.array(AdsAdvertiserModel), []),
  adsStoreBindings: types.optional(types.array(AdsStoreBindingModel), []),
  wmsAccounts: types.optional(types.array(WmsAccountModel), []),
  warehouses: types.optional(types.array(WarehouseModel), []),
  shopWarehouses: types.optional(types.array(ShopWarehouseModel), []),
  inventoryGoods: types.optional(types.array(InventoryGoodModel), []),
  providerKeys: types.optional(types.array(ProviderKeyModel), []),
  channelAccounts: types.optional(types.array(ChannelAccountModel), []),
  channelManager: types.optional(ChannelManagerModel, {}),
  copilotPlan: types.optional(CopilotPlanModel, {}),
  ecommerceInventory: types.optional(EcommerceInventoryModel, {}),
  ecommerceAfterSale: types.optional(EcommerceAfterSaleModel, {}),
  ecommerceBadReview: types.optional(EcommerceBadReviewModel, {}),
  customerServiceWorkspace: types.optional(CustomerServiceWorkspaceModel, {}),
  sidebarCounts: types.optional(SidebarCountsModel, {}),
  messageTranslation: types.optional(MessageTranslationModel, {}),
  activeCheckout: types.maybeNull(PaymentModel),
  checkoutScopeId: types.maybeNull(types.string),
  paymentInFlight: types.optional(types.boolean, false),
  checkoutError: types.maybeNull(types.string),
  checkoutNotice: types.maybeNull(types.string),
  affiliateMlInsightRows: types.optional(types.array(AffiliateMlInsightRowModel), []),
  affiliateMlInsightsLoading: types.optional(types.boolean, false),
  affiliateMlInsightsError: types.maybeNull(types.string),
  affiliateMlInsightsLoadedAt: types.maybeNull(types.number),
  adsLoadedAt: types.maybeNull(types.number),
  /** When the whole shop list was last read (startup or `fetchShops`); null until then. */
  shopListLoadedAt: types.maybeNull(types.number),
  /** When `ensureToolCatalog` last read the tools and surfaces; null until then. */
  toolCatalogLoadedAt: types.maybeNull(types.number),
})
  .actions((self) => ({
    afterCreate() {
      addDisposer(
        self,
        reaction(
          () => translationIdentity(self.currentUser),
          (identity) => {
            self.messageTranslation.setIdentity(identity);
          },
          { fireImmediately: true },
        ),
      );
    },
  }))
  .views((self) => {
    function channelRecipientAlias(
      channelIdRaw: string,
      accountIdRaw: string,
      recipientIdRaw: string,
    ): string | null {
      const channelId = cleanRecipientLookupPart(channelIdRaw);
      const accountId = cleanRecipientLookupPart(accountIdRaw);
      const recipientId = cleanRecipientLookupPart(recipientIdRaw);
      if (!channelId || !accountId || !recipientId) return null;

      for (const account of self.channelAccounts) {
        const alias = recipientAliasFromAccount(account, channelId, accountId, recipientId);
        if (alias) return alias;
      }

      const snapshotAccounts =
        self.channelManager.statusSnapshot?.channelAccounts?.[channelId] ?? [];
      for (const account of snapshotAccounts) {
        const alias = recipientAliasFromAccount(
          { ...account, channelId },
          channelId,
          accountId,
          recipientId,
        );
        if (alias) return alias;
      }

      return null;
    }

    return {
      affiliateMlInsightRow(subjectKey: string, modelScope: AffiliateMlInsightModelScope) {
        return (
          self.affiliateMlInsightRows.find(
            (row) => row.subjectKey === subjectKey && row.modelScope === modelScope,
          ) ?? null
        );
      },
      affiliateMlInsightRowsForSubject(subjectKey: string) {
        return self.affiliateMlInsightRows.filter((row) => row.subjectKey === subjectKey);
      },
      channelRecipientAlias,
      sessionTabsWithRecipientAliases<T extends SessionTabAliasTarget>(
        sessions: readonly T[],
      ): T[] {
        return sessions.map((session) => {
          const recipient = parseChannelSessionRecipient(session.key);
          if (!recipient) return session;
          const alias = channelRecipientAlias(
            recipient.channelId,
            recipient.accountId,
            recipient.recipientId,
          );
          return alias ? { ...session, recipientAlias: alias } : session;
        });
      },
    };
  })
  .actions((self) => {
    const client = () => getEnv<PanelStoreEnv>(self).apolloClient;
    const categoryRequests = new Map<string, { promise: Promise<unknown>; force: boolean }>();
    const baseClearCloudEntities = (self as any).clearCloudEntities as () => void;
    const baseClearCloudDataExceptUser = (self as any).clearCloudDataExceptUser as (options?: {
      preserveShops?: boolean;
    }) => void;
    let adsLoadEpoch = 0;
    let adsLoadRequest: { promise: Promise<void>; force: boolean } | null = null;

    function resetAdsLoadState() {
      adsLoadEpoch += 1;
      adsLoadRequest = null;
      self.adsLoadedAt = null;
    }

    const baseReplaceShopsFromGraphQL = (self as any).replaceShopsFromGraphQL as (
      rawShops: unknown[],
      reason: string,
    ) => void;
    let shopsLoadRequest: Promise<void> | null = null;
    let toolCatalogEpoch = 0;
    let toolCatalogRequest: Promise<void> | null = null;

    function resetShopsLoadState() {
      shopsLoadRequest = null;
      self.shopListLoadedAt = null;
    }

    function resetToolCatalogState() {
      toolCatalogEpoch += 1;
      toolCatalogRequest = null;
      self.toolCatalogLoadedAt = null;
    }

    return {
      setAdsLoadedAt(timestamp: number | null) {
        self.adsLoadedAt = timestamp;
      },

      ensureAdsLoaded(options?: { force?: boolean; maxAgeMs?: number }): Promise<void> {
        const force = options?.force === true;
        const maxAgeMs = options?.maxAgeMs ?? 60_000;
        if (!force && self.adsLoadedAt !== null && Date.now() - self.adsLoadedAt < maxAgeMs) {
          return Promise.resolve();
        }
        if (!force && adsLoadRequest) {
          return adsLoadRequest.promise;
        }
        const requestEpoch = ++adsLoadEpoch;
        const promise = Promise.all([
          client().query({ query: ADS_ADVERTISERS_QUERY, fetchPolicy: "network-only" }),
          client().query({ query: ADS_STORE_ACCESSES_QUERY, fetchPolicy: "network-only" }),
        ])
          .then(() => {
            if (adsLoadEpoch === requestEpoch) {
              (self as any).setAdsLoadedAt(Date.now());
            }
          })
          .finally(() => {
            if (adsLoadRequest?.promise === promise) {
              adsLoadRequest = null;
            }
          });
        adsLoadRequest = { promise, force };
        return promise;
      },

      /** Every full shop list goes through here, whichever query brought it; stamps its time. */
      replaceShopsFromGraphQL(rawShops: unknown[], reason: string) {
        baseReplaceShopsFromGraphQL(rawShops, reason);
        self.shopListLoadedAt = Date.now();
      },

      setToolCatalogLoadedAt(timestamp: number | null) {
        self.toolCatalogLoadedAt = timestamp;
      },

      /**
       * Read the shop list unless it was read within `maxAgeMs` (startup reads it; the web host keeps
       * it current from `shopUpdated` / `oauthComplete`). For pages that want the list when they
       * open; a person's explicit refresh calls `fetchShops`. Concurrent callers share one read.
       */
      ensureShopsLoaded(options?: { maxAgeMs?: number }): Promise<void> {
        const maxAgeMs = options?.maxAgeMs ?? 60_000;
        if (self.shopListLoadedAt !== null && Date.now() - self.shopListLoadedAt < maxAgeMs) {
          return Promise.resolve();
        }
        if (shopsLoadRequest) return shopsLoadRequest;
        const promise: Promise<void> = (self as any).fetchShops().finally(() => {
          if (shopsLoadRequest === promise) shopsLoadRequest = null;
        });
        shopsLoadRequest = promise;
        return promise;
      },

      /**
       * The tools and surfaces the account pages and the task form show. The web host reads them on
       * first use rather than at startup; Desktop sends its own copy over its event stream.
       */
      ensureToolCatalog(): Promise<void> {
        if (getHost().stateFeed !== "local" || self.toolCatalogLoadedAt !== null) {
          return Promise.resolve();
        }
        if (toolCatalogRequest) return toolCatalogRequest;
        const requestEpoch = toolCatalogEpoch;
        const promise = Promise.all([
          client().query({ query: TOOL_CATALOG_QUERY, fetchPolicy: "network-only" }),
          client().query({ query: SURFACES_QUERY, fetchPolicy: "network-only" }),
        ])
          .then(() => {
            if (toolCatalogEpoch === requestEpoch) (self as any).setToolCatalogLoadedAt(Date.now());
          })
          .finally(() => {
            if (toolCatalogRequest === promise) toolCatalogRequest = null;
          });
        toolCatalogRequest = promise;
        return promise;
      },

      clearCloudEntities() {
        baseClearCloudEntities();
        resetAdsLoadState();
        resetShopsLoadState();
        resetToolCatalogState();
      },

      clearCloudDataExceptUser(options?: { preserveShops?: boolean }) {
        baseClearCloudDataExceptUser(options);
        resetAdsLoadState();
        if (!options?.preserveShops) resetShopsLoadState();
        resetToolCatalogState();
      },
      ensureCategories: flow(function* (locale: string, options: { force?: boolean } = {}) {
        const userId = self.currentUser?.userId;
        if (!userId) return;
        const session = self.categorySession;
        const key = `${userId}:${session}:${locale}`;
        const existing = categoryRequests.get(key);
        // An explicit refresh must not be satisfied by an earlier lazy cache read.
        if (options.force && existing && !existing.force) {
          yield existing.promise;
          if (self.categorySession !== session || self.currentUser?.userId !== userId) return;
          return yield (self as any).ensureCategories(locale, { force: true });
        }
        const cached = self.categories.get(locale);
        if (
          !options.force &&
          cached?.fetchedAt != null &&
          !cached.error &&
          Date.now() - cached.fetchedAt < PRODUCT_CATEGORY_CACHE_TTL_MS
        )
          return;
        if (!self.categories.has(locale)) self.categories.set(locale, { locale });
        self.categories.get(locale)!.loading = true;
        self.categories.get(locale)!.error = null;
        let request = existing?.promise;
        if (!request) {
          request = client().query({
            query: PRODUCT_CATEGORIES_SYNC_QUERY,
            variables: { locale },
            fetchPolicy: "no-cache",
            context: {
              http: { includeExtensions: true },
              forceCategoriesRefresh: options.force === true,
            },
          });
          categoryRequests.set(key, { promise: request, force: options.force === true });
        }
        try {
          const result: { data?: { productCategories?: GQL.ProductCategoryCatalog } } =
            yield request;
          if (self.categorySession !== session || self.currentUser?.userId !== userId) return;
          const catalog = result.data?.productCategories;
          if (!catalog || catalog.locale !== locale)
            throw new Error("Invalid product category catalog response");
          self.categories.set(locale, productCategoryCacheSnapshot(catalog));
        } catch (error) {
          if (self.categorySession === session && self.currentUser?.userId === userId) {
            const bucket = self.categories.get(locale);
            if (bucket) {
              bucket.loading = false;
              bucket.error = error instanceof Error ? error.message : String(error);
            }
          }
          throw error;
        } finally {
          categoryRequests.delete(key);
        }
      }),
      // ── Auth actions ──

      /** Initialize the session: check the host session, validate via ME query if needed, trigger entity sync. */
      initSession: flow(function* () {
        try {
          const host = getHost();
          const session: HostAuthSession = yield host.auth.getSession();
          if (!(session.authenticated || session.tokenPresent)) return;

          if (host.stateFeed === "local") {
            if (self.billingPlanDefinitions.length === 0) {
              yield client()
                .query({ query: BILLING_PLAN_DEFINITIONS_QUERY, fetchPolicy: "network-only" })
                .catch(() => {});
            }
            return;
          }

          if ((self as any).authBootstrap?.status === "ready") {
            if (self.billingPlanDefinitions.length === 0) {
              yield client()
                .query({ query: BILLING_PLAN_DEFINITIONS_QUERY, fetchPolicy: "network-only" })
                .catch(() => {});
            }
            yield syncOfficialPresetSkills("safe").catch(() => {});
            return;
          }

          yield Promise.all([
            client().query({ query: BILLING_OVERVIEW_QUERY, fetchPolicy: "network-only" }),
            ...(self.billingPlanDefinitions.length === 0
              ? [
                  client().query({
                    query: BILLING_PLAN_DEFINITIONS_QUERY,
                    fetchPolicy: "network-only",
                  }),
                ]
              : []),
            client().query({ query: PLATFORM_APPS_QUERY, fetchPolicy: "network-only" }),
          ]).catch(() => {});
          yield (self as any).fetchShops().catch(() => {});
          yield syncOfficialPresetSkills("safe").catch(() => {});
        } catch {
          // Desktop unreachable
        }
      }),

      login: flow(function* (input: {
        email: string;
        password: string;
        captchaToken?: string;
        captchaAnswer?: string;
      }) {
        yield getHost().auth.login(input);
        yield syncOfficialPresetSkills("safe").catch(() => {});
        trackEvent("auth.login");
      }),

      register: flow(function* (input: {
        email: string;
        password: string;
        name?: string | null;
        captchaToken?: string;
        captchaAnswer?: string;
        inviteCode?: string | null;
      }) {
        yield getHost().auth.register(input);
        yield syncOfficialPresetSkills("safe").catch(() => {});
        trackEvent("auth.register");
      }),

      logout: flow(function* () {
        self.messageTranslation.setIdentity("");
        yield getHost().auth.logout().catch(() => {});
        trackEvent("auth.logout");
        // Desktop clears user in MST -> SSE -> Panel auto-updates
      }),

      clearAuth() {
        self.messageTranslation.setIdentity("");
        self.categories.clear();
        self.categorySession++;
        categoryRequests.clear();
        resetAdsLoadState();
        // Called when auth-expired event fires (401 from API)
        // Desktop will have already cleared the user via SSE, but clear locally for safety
        (self as any).currentUser = null;
        self.copilotPlan.clear();
        self.affiliateMlInsightRows.clear();
        self.affiliateMlInsightsLoading = false;
        self.affiliateMlInsightsError = null;
        self.affiliateMlInsightsLoadedAt = null;
      },

      // ── Shops / ecommerce mutations ──

      startShopAuthorization: flow(function* (
        market: GQL.PlatformMarket,
        sellerType: GQL.PlatformSellerType,
      ) {
        const result = yield client().mutate({
          mutation: START_SHOP_AUTHORIZATION_MUTATION,
          variables: { market, sellerType },
        });
        return {
          authUrl: result.data!.ecommerceStartShopAuthorization.authorizationUrl as string,
        };
      }),

      reauthorizeShop: flow(function* (shopId: string) {
        const result = yield client().mutate({
          mutation: REAUTHORIZE_TIKTOK_SHOP_MUTATION,
          variables: { shopId },
        });
        return { authUrl: result.data!.reauthorizeTikTokShop.authorizationUrl as string };
      }),

      startShopSupplementaryAuthorization: flow(function* (shopId: string) {
        const result = yield client().mutate({
          mutation: START_SHOP_SUPPLEMENTARY_AUTHORIZATION_MUTATION,
          variables: { shopId },
        });
        return {
          authUrl: result.data!.ecommerceStartShopSupplementaryAuthorization
            .authorizationUrl as string,
        };
      }),

      initiateTikTokAdsOAuth: flow(function* () {
        const result = yield client().mutate({
          mutation: INITIATE_TIKTOK_ADS_OAUTH_MUTATION,
        });
        return result.data!.initiateTikTokAdsOAuth as { authUrl: string; state: string };
      }),

      /** Fetch the authoritative shop list and replace the Panel cache. */
      fetchShops: flow(function* () {
        const beforeGeneration = self.shopLifecycle.generation;
        const result = yield client().query({ query: SHOPS_QUERY, fetchPolicy: "network-only" });
        // Web's createIngestLink already ingests SHOPS_QUERY during the query.
        if (getHost().stateFeed === "local" && self.shopLifecycle.generation !== beforeGeneration) {
          return;
        }
        (self as any).replaceShopsFromGraphQL(result.data?.shops ?? [], "fetchShops");
      }),

      fetchAffiliateMlInsights: flow(function* (input?: { shopIds?: string[] }) {
        if (!(self as any).currentUser) {
          self.affiliateMlInsightRows.clear();
          self.affiliateMlInsightsError = null;
          self.affiliateMlInsightsLoadedAt = null;
          return;
        }

        const shopIds = Array.from(
          new Set(
            (
              input?.shopIds ??
              self.shops
                .filter((shop) => shop.services?.affiliateService?.enabled === true)
                .map((shop) => shop.id)
            )
              .map((shopId) => shopId.trim())
              .filter(Boolean),
          ),
        );
        self.affiliateMlInsightsLoading = true;
        self.affiliateMlInsightsError = null;
        try {
          const result = yield client().query({
            query: AFFILIATE_ML_INSIGHTS_BULK_QUERY,
            variables: { input: { shopIds } },
            fetchPolicy: "network-only",
          });
          const rows = (result.data?.affiliateMlInsightsBulk?.items ?? []).map(
            (item: {
              shopId?: string | null;
              modelScope: string;
              modelAvailability?: unknown[] | null;
              automaticExpectedSalesSelection?: unknown | null;
            }) => {
              const modelScope = item.modelScope.toLowerCase() as AffiliateMlInsightModelScope;
              const shopId = item.shopId ?? undefined;
              return {
                key: `${affiliateMlInsightSubjectKey(shopId)}:${modelScope}`,
                subjectKey: affiliateMlInsightSubjectKey(shopId),
                kind: shopId ? ("shop" as const) : ("user" as const),
                shopId,
                modelScope,
                availability: stripTypename(item.modelAvailability ?? []),
                automaticSelection: stripTypename(item.automaticExpectedSalesSelection ?? null),
                failed: false,
              };
            },
          );
          self.affiliateMlInsightRows.replace(rows);
          self.affiliateMlInsightsLoadedAt = Date.now();
        } catch (err) {
          self.affiliateMlInsightsError = err instanceof Error ? err.message : String(err);
          throw err;
        } finally {
          self.affiliateMlInsightsLoading = false;
        }
      }),

      /** Fire ads advertisers query to populate MST via Desktop proxy. */
      fetchAdsAdvertisers: flow(function* () {
        yield client().query({ query: ADS_ADVERTISERS_QUERY, fetchPolicy: "network-only" });
      }),

      /** Fire ads store access query to populate MST via Desktop proxy. */
      fetchAdsStoreAccesses: flow(function* () {
        yield client().query({
          query: ADS_STORE_ACCESSES_QUERY,
          fetchPolicy: "network-only",
        });
      }),

      /** Fire single shop query to refresh one shop via Desktop proxy. */
      fetchShop: flow(function* (shopId: string) {
        yield client().query({
          query: SHOP_QUERY,
          variables: { id: shopId },
          fetchPolicy: "network-only",
        });
      }),

      /** Fire platform apps query to populate MST via Desktop proxy. */
      fetchPlatformApps: flow(function* () {
        yield client().query({ query: PLATFORM_APPS_QUERY, fetchPolicy: "network-only" });
      }),

      // ── Tool specs refresh ──

      /** Re-fetch toolSpecs from backend via Desktop proxy. */
      refreshToolSpecs: flow(function* () {
        yield client().query({ query: TOOL_SPECS_SYNC_QUERY, fetchPolicy: "network-only" });
      }),

      /**
       * Re-fetch account/shop billing overview from backend via Desktop proxy.
       * Usage changes whenever the user makes LLM or CS calls, so Panel surfaces
       * that display it (e.g. Account page) should call this on mount and on
       * window visibility changes to keep the user-visible numbers fresh.
       */
      refreshBilling: flow(function* () {
        yield client().query({ query: BILLING_OVERVIEW_QUERY, fetchPolicy: "network-only" });
      }),

      /**
       * Re-fetch only the account LLM quota (the periodic quota banner refresh)
       * and apply it here, without waiting for Desktop's SSE patch. Only
       * `accountLlm` is replaced; shops and account services stay as loaded.
       */
      refreshAccountLlmBilling: flow(function* () {
        // Capture primitives only: the response belongs to this account session.
        const userId = self.currentUser?.userId;
        if (!userId) return;
        const session = self.categorySession;
        const result = yield client().query({
          query: ACCOUNT_LLM_BILLING_QUERY,
          fetchPolicy: "network-only",
        });
        // Logout (session epoch) or an account switch while in flight: the quota is
        // another session's and must not be written into this one.
        if (self.categorySession !== session || self.currentUser?.userId !== userId) return;
        const accountLlm = result.data?.billingOverview?.accountLlm;
        if (!accountLlm) throw new Error("Account LLM billing query returned no accountLlm");
        const snapshot = stripTypename(accountLlm);
        // Read the live overview after the await: a full refresh may have replaced it.
        if (self.billingOverview) applySnapshot(self.billingOverview.accountLlm, snapshot);
        else self.billingOverview = { accountLlm: snapshot } as any;
      }),

      refreshPlanDefinitions: flow(function* () {
        yield client().query({
          query: BILLING_PLAN_DEFINITIONS_QUERY,
          fetchPolicy: "network-only",
        });
      }),

      readPayments: flow(function* (input?: { id?: string; merchantOrderId?: string }) {
        yield client().query({
          query: READ_PAYMENTS_QUERY,
          variables: input ? { input } : {},
          fetchPolicy: "network-only",
        });
      }),

      /**
       * Canonical follow-up after a payment/subscription state transition.
       * Payment success changes both entitlement decisions and payment history;
       * keep this paired so checkout surfaces do not forget one side.
       */
      refreshBillingAfterPayment: flow(function* () {
        yield Promise.all([
          client().query({ query: BILLING_OVERVIEW_QUERY, fetchPolicy: "network-only" }),
          client().query({
            query: READ_PAYMENTS_QUERY,
            variables: {},
            fetchPolicy: "network-only",
          }),
          // A credit plan payment changes the plan and the month's allowance.
          self.copilotPlan.enabled ? self.copilotPlan.refreshStatus() : undefined,
        ]);
      }),

      /**
       * Pay for a Copilot credit plan (ADR-136): the backend prices it (START, RENEWAL or UPGRADE)
       * in the chosen currency and answers with the payment: Lakala with a QR code for CNY, Stripe
       * with a checkout URL for USD (which needs `successUrl` and `cancelUrl`). Shares
       * the checkout state with the other billing payments, so the same modal, polling and
       * `refreshBillingAfterPayment` follow-up apply.
       */
      startCopilotPlanCheckout: flow(function* (input: CopilotPlanCheckoutInput) {
        self.paymentInFlight = true;
        self.activeCheckout = null;
        self.checkoutScopeId = null;
        self.checkoutError = null;
        self.checkoutNotice = null;
        try {
          const result = yield client().mutate({
            mutation: START_COPILOT_PLAN_CHECKOUT_MUTATION,
            variables: input,
          });
          const payment = result.data?.startCopilotPlanCheckout;
          if (!payment) throw new Error("startCopilotPlanCheckout returned no payment");
          self.activeCheckout = stripTypename(payment);
          self.checkoutScopeId = payment.billingScopeId ?? null;
          return { checkoutUrl: payment.checkoutUrl ?? null, qrCode: payment.qrCode ?? null };
        } catch (err) {
          self.checkoutError = err instanceof Error ? err.message : String(err);
          throw err;
        } finally {
          self.paymentInFlight = false;
        }
      }),

      startBillingSubscription: flow(function* (input: {
        planId: string;
        scopeType: string;
        scopeId: string;
        provider: string;
        successUrl?: string;
        cancelUrl?: string;
      }) {
        self.paymentInFlight = true;
        self.activeCheckout = null;
        self.checkoutScopeId = input.scopeId;
        self.checkoutError = null;
        self.checkoutNotice = null;
        try {
          const result = yield client().mutate({
            mutation: START_BILLING_SUBSCRIPTION_MUTATION,
            variables: { input },
          });
          const subscriptionResult = result.data?.startBillingSubscription;
          const payment = subscriptionResult?.payment;
          self.activeCheckout = payment ? stripTypename(payment) : null;
          self.checkoutScopeId = input.scopeId;
          if (
            subscriptionResult?.action === "SUBSCRIPTION_RESUMED" ||
            subscriptionResult?.action === "ALREADY_ACTIVE"
          ) {
            self.checkoutNotice = subscriptionResult.action;
            yield (self as any).refreshBillingAfterPayment();
          }
          return subscriptionResult;
        } catch (err) {
          self.checkoutError = err instanceof Error ? err.message : String(err);
          throw err;
        } finally {
          self.paymentInFlight = false;
        }
      }),

      refreshPayment: flow(function* (paymentId: string) {
        self.checkoutError = null;
        try {
          const result = yield client().mutate({
            mutation: REFRESH_PAYMENT_MUTATION,
            variables: { paymentId },
          });
          const payment = result.data?.refreshPayment;
          if (payment && self.activeCheckout?.id === payment.id) {
            self.activeCheckout = stripTypename(payment);
          }
          return payment;
        } catch (err) {
          self.checkoutError = err instanceof Error ? err.message : String(err);
          throw err;
        }
      }),

      cancelBillingSubscriptionAtPeriodEnd: flow(function* (input: {
        product: string;
        scopeType: string;
        scopeId: string;
      }) {
        yield client().mutate({
          mutation: CANCEL_BILLING_SUBSCRIPTION_MUTATION,
          variables: { input },
        });
        yield (self as any).refreshBillingAfterPayment();
      }),

      createStripeBillingPortalSession: flow(function* (input: {
        product: string;
        scopeType: string;
        scopeId: string;
      }) {
        const result = yield client().mutate({
          mutation: CREATE_STRIPE_BILLING_PORTAL_SESSION_MUTATION,
          variables: { input },
        });
        return result.data?.createStripeBillingPortalSession?.url ?? null;
      }),

      setCheckoutError(message: string | null, scopeId?: string | null) {
        if (scopeId !== undefined) self.checkoutScopeId = scopeId;
        self.checkoutError = message;
      },

      setCheckoutNotice(message: string | null, scopeId?: string | null) {
        if (scopeId !== undefined) self.checkoutScopeId = scopeId;
        self.checkoutNotice = message;
      },

      clearActiveCheckout() {
        self.activeCheckout = null;
        self.checkoutScopeId = null;
        self.checkoutError = null;
        self.checkoutNotice = null;
      },

      // ── Surface mutations ──

      createSurface: flow(function* (input: {
        name: string;
        description?: string;
        allowedToolIds: string[];
      }) {
        const result = yield client().mutate({
          mutation: CREATE_SURFACE_MUTATION,
          variables: { input },
        });
        return result.data!.createSurface;
      }),

      // ── Preset skills ──

      /** Fetch preset skills from backend. Returns { key: contentOrZipUrl } map or null. */
      fetchPresetSkills: flow(function* (serviceIds: string[]) {
        const result = yield client().query({
          query: PRESET_SKILLS_QUERY,
          variables: { serviceIds },
          fetchPolicy: "network-only",
        });
        const raw = result.data?.presetSkills as string | null;
        if (!raw) return null;
        return JSON.parse(raw) as Record<string, string>;
      }),
    };
  })
  .actions((self) => shopSettingActions(self))
  .actions((self) => shopAiRunnerActions(self));

// MST's .props() override doesn't propagate to Instance<> type inference.
// Explicitly declare Panel-extended entity types so pages see the actions.
interface PanelEntityOverrides {
  readonly currentUser: Instance<typeof UserModel> | null;
  readonly surfaces: Instance<typeof SurfaceModel>[];
  readonly shops: Instance<typeof ShopModel>[];
  readonly adsAdvertisers: Instance<typeof AdsAdvertiserModel>[];
  readonly adsStoreBindings: Instance<typeof AdsStoreBindingModel>[];
  readonly wmsAccounts: Instance<typeof WmsAccountModel>[];
  readonly warehouses: Instance<typeof WarehouseModel>[];
  readonly shopWarehouses: Instance<typeof ShopWarehouseModel>[];
  readonly inventoryGoods: Instance<typeof InventoryGoodModel>[];
  readonly providerKeys: Instance<typeof ProviderKeyModel>[];
  readonly channelAccounts: Instance<typeof ChannelAccountModel>[];
  readonly channelManager: Instance<typeof ChannelManagerModel>;
  readonly ecommerceInventory: Instance<typeof EcommerceInventoryModel>;
  readonly ecommerceAfterSale: Instance<typeof EcommerceAfterSaleModel>;
  readonly ecommerceBadReview: Instance<typeof EcommerceBadReviewModel>;
  readonly customerServiceWorkspace: Instance<typeof CustomerServiceWorkspaceModel>;
  readonly sidebarCounts: Instance<typeof SidebarCountsModel>;
  readonly messageTranslation: Instance<typeof MessageTranslationModel>;
  readonly activeCheckout: Instance<typeof PaymentModel> | null;
  readonly checkoutScopeId: string | null;
  readonly paymentInFlight: boolean;
  readonly checkoutError: string | null;
  readonly checkoutNotice: string | null;
  readonly copilotPlan: Instance<typeof CopilotPlanModel>;
  readonly affiliateMlInsightRows: Instance<typeof AffiliateMlInsightRowModel>[];
  readonly affiliateMlInsightsLoading: boolean;
  readonly affiliateMlInsightsError: string | null;
  readonly affiliateMlInsightsLoadedAt: number | null;
  readonly adsLoadedAt: number | null;
  ensureAdsLoaded(options?: { force?: boolean; maxAgeMs?: number }): Promise<void>;
  readonly shopListLoadedAt: number | null;
  ensureShopsLoaded(options?: { maxAgeMs?: number }): Promise<void>;
  readonly toolCatalogLoadedAt: number | null;
  ensureToolCatalog(): Promise<void>;
  affiliateMlInsightRow(
    subjectKey: string,
    modelScope: AffiliateMlInsightModelScope,
  ): Instance<typeof AffiliateMlInsightRowModel> | null;
  affiliateMlInsightRowsForSubject(
    subjectKey: string,
  ): Instance<typeof AffiliateMlInsightRowModel>[];
  channelRecipientAlias(channelId: string, accountId: string, recipientId: string): string | null;
  sessionTabsWithRecipientAliases<T extends SessionTabAliasTarget>(sessions: readonly T[]): T[];
  fetchAffiliateMlInsights(input?: { shopIds?: string[] }): Promise<void>;
  startBillingSubscription(input: {
    planId: string;
    scopeType: string;
    scopeId: string;
    provider: string;
    successUrl?: string;
    cancelUrl?: string;
  }): Promise<{ action: string; payment?: Instance<typeof PaymentModel> | null } | null>;
  refreshBillingAfterPayment(): Promise<void>;
  startCopilotPlanCheckout(
    input: CopilotPlanCheckoutInput,
  ): Promise<{ checkoutUrl: string | null; qrCode: string | null }>;
  cancelBillingSubscriptionAtPeriodEnd(input: {
    product: string;
    scopeType: string;
    scopeId: string;
  }): Promise<void>;
  createStripeBillingPortalSession(input: {
    product: string;
    scopeType: string;
    scopeId: string;
  }): Promise<string | null>;
  initiateTikTokAdsOAuth(): Promise<{ authUrl: string; state: string }>;
  fetchAdsAdvertisers(): Promise<void>;
  fetchAdsStoreAccesses(): Promise<void>;
}

interface PanelRootActions {
  fetchShopSettingDefaults(): Promise<void>;
  setShopSettingDefault(input: GQL.SetShopSettingDefaultInput): Promise<void>;
  alignShopSettingSources(group: GQL.ShopSettingGroup): Promise<void>;
  followShopSettingDefault(group: GQL.ShopSettingGroup, shopIds: readonly string[]): Promise<void>;
  setShopSettingSource(input: {
    shopId: string;
    group: GQL.ShopSettingGroup;
    mode: GQL.ShopSettingSourceMode;
    addition?: string | null;
  }): Promise<void>;
  saveShopSettingOwn(input: {
    shopId: string;
    group: GQL.ShopSettingGroup;
    makeOwn: boolean;
    services: GQL.ShopServiceConfigInput | null;
  }): Promise<void>;
  ensureShopAiRunner(shopId: string, service: ShopAiService): Promise<ShopAiRunnerOutcome>;
  ensureCategories(locale: string, options?: { force?: boolean }): Promise<void>;
  initSession(): Promise<void>;
  login(input: {
    email: string;
    password: string;
    captchaToken?: string;
    captchaAnswer?: string;
  }): Promise<void>;
  register(input: {
    email: string;
    password: string;
    name?: string | null;
    captchaToken?: string;
    captchaAnswer?: string;
    inviteCode?: string | null;
  }): Promise<void>;
  logout(): Promise<void>;
  clearAuth(): void;
  fetchShops(): Promise<void>;
  fetchPlatformApps(): Promise<void>;
  refreshToolSpecs(): Promise<void>;
  startShopAuthorization(
    market: GQL.PlatformMarket,
    sellerType: GQL.PlatformSellerType,
  ): Promise<{ authUrl: string }>;
  reauthorizeShop(shopId: string): Promise<{ authUrl: string }>;
  startShopSupplementaryAuthorization(shopId: string): Promise<{ authUrl: string }>;
  initiateTikTokAdsOAuth(input?: unknown): Promise<{ authUrl: string; state: string }>;
  refreshBilling(): Promise<void>;
  refreshAccountLlmBilling(): Promise<void>;
  refreshPlanDefinitions(): Promise<void>;
  readPayments(): Promise<void>;
  refreshPayment(...args: any[]): Promise<any>;
  setCheckoutError(message: string | null, scopeId?: string | null): void;
  clearActiveCheckout(): void;
  createSurface(input: unknown): Promise<unknown>;
}

export type PanelRootStore = Omit<Instance<typeof RootStoreModel>, keyof PanelEntityOverrides> &
  PanelEntityOverrides &
  PanelRootActions &
  IStateTreeNode;

// Use a lazy getter so apolloClient is resolved at call time, not import time.
// getClient() throws if called before createApolloClient(), so we must defer.
import { getClient } from "../api/apollo-client.js";

export const entityStore = PanelRootStoreModel.create(
  {},
  {
    get apolloClient() {
      return getClient();
    },
  },
) as unknown as PanelRootStore;

let unsubscribeSnapshot: (() => void) | null = null;
let unsubscribePatch: (() => void) | null = null;

/**
 * Subscribe to Desktop's unified event stream and sync store state.
 * Safe to call multiple times -- re-subscribes if already connected.
 *
 * On every (re)connect of the underlying shared EventSource, Desktop
 * re-emits `entity-snapshot` so the store self-heals without client logic.
 */
export function connectEntityStore(): void {
  disconnectEntityStore();
  // A host with a local feed writes this store itself; applying a stream
  // snapshot on top of it would replace what it loaded.
  if (getHost().stateFeed === "local") return;

  unsubscribeSnapshot = getHost().events.subscribe("entity-snapshot", (data) => {
    applySnapshot(entityStore, data as Parameters<typeof applySnapshot>[1]);
  });

  unsubscribePatch = getHost().events.subscribe("entity-patch", (data) => {
    applyPatch(entityStore, data as IJsonPatch[]);
  });
}

/**
 * Unsubscribe from the shared event stream. Call on logout or unmount.
 * Does NOT close the underlying EventSource — other subscribers may
 * still need it (this is the point of the consolidation).
 */
export function disconnectEntityStore(): void {
  if (unsubscribeSnapshot) {
    unsubscribeSnapshot();
    unsubscribeSnapshot = null;
  }
  if (unsubscribePatch) {
    unsubscribePatch();
    unsubscribePatch = null;
  }
}
