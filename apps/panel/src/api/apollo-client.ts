import { ApolloClient, InMemoryCache } from "@apollo/client";
import { getHost } from "../host/index.js";
import i18n from "i18next";
import { fetchServedPanelReleaseId, isOtherRelease } from "../host/web/panel-release.js";
import { runtimeStatusStore } from "../store/runtime-status-store.js";
import { createStaleBuildErrorLink } from "./stale-build-error-link.js";
import { createAffiliatePermissionErrorLink } from "./affiliate-permission-error-link.js";
import { createCategoryRefreshLink } from "./product-categories-query.js";

let _loadingCallbacks: { start: () => void; stop: () => void } | null = null;

export function registerLoadingCallbacks(start: () => void, stop: () => void) {
  _loadingCallbacks = { start, stop };
}

export async function trackedQuery<T>(fn: () => Promise<T>): Promise<T> {
  _loadingCallbacks?.start();
  try {
    return await fn();
  } finally {
    _loadingCallbacks?.stop();
  }
}

let _client: ApolloClient | null = null;

export function createApolloClient() {
  _client = new ApolloClient({
    link: createStaleBuildErrorLink({
      servedReleaseId: () => runtimeStatusStore.servedPanelReleaseId,
      setServedReleaseId: (releaseId) => runtimeStatusStore.setServedPanelReleaseId(releaseId),
      fetchServedReleaseId: () => fetchServedPanelReleaseId(),
      isOtherRelease: (releaseId) => isOtherRelease(releaseId),
      staleMessage: () => i18n.t("update.panelReleaseStale"),
    }).concat(createAffiliatePermissionErrorLink()).concat(createCategoryRefreshLink())
      .concat(getHost().graphql.createLink()),
    cache: new InMemoryCache({
      typePolicies: {
        // Stage IDs are stable inside a shop/configuration, but copied experiment
        // variants intentionally reuse them. They are embedded values rather than
        // globally addressable entities and must not collapse across variants.
        UnpaidOrderReachoutStage: {
          keyFields: false,
        },
      },
    }),
    defaultOptions: {
      watchQuery: {
        fetchPolicy: "cache-and-network",
      },
    },
  });

  return _client;
}

/**
 * Return the Apollo Client instance created by ApolloWrapper.
 * Must be called after createApolloClient() has been invoked (i.e. after the React tree mounts).
 */
export function getClient(): ApolloClient {
  if (!_client) {
    throw new Error(
      "Apollo client not initialised — getClient() called before createApolloClient()",
    );
  }
  return _client;
}
