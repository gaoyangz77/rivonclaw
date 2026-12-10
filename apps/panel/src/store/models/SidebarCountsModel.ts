import { flow, getEnv, types } from "mobx-state-tree";
import { CombinedGraphQLErrors, type ApolloClient } from "@apollo/client";
import type { GQL } from "@rivonclaw/core";
import { SIDEBAR_COUNTS_QUERY } from "../../api/sidebar-count-queries.js";
import { SIDEBAR_FETCHED_COUNT_KEYS, type SidebarFetchedCountKey } from "../../lib/sidebar-counts.js";
import type { PanelStoreEnv } from "../types.js";

/** A count could not be read. The key's badge is absent until the next read succeeds. */
export interface SidebarCountFailure {
  key: SidebarFetchedCountKey;
  error: unknown;
}

type SidebarCountsResult = { sidebarCounts: Partial<Pick<GQL.SidebarCounts, SidebarFetchedCountKey>> | null };

/**
 * Reads the given counts in one `sidebarCounts` request and settles each key on its own: a count
 * the Backend could not read comes back null with an error at its path, and fails only that key.
 * An error without a count's path (the request itself failed) fails every key. A count missing
 * from an answer fails rather than reading as zero.
 */
async function readCounts(
  client: ApolloClient,
  keys: readonly SidebarFetchedCountKey[],
): Promise<Map<SidebarFetchedCountKey, PromiseSettledResult<number>>> {
  const wanted = new Set(keys);
  const variables = Object.fromEntries(SIDEBAR_FETCHED_COUNT_KEYS.map((key) => [key, wanted.has(key)]));
  // network-only: a count that answers from the cache is exactly the stale number to avoid.
  // errorPolicy "all": one count's error must not take the others' numbers with it.
  const result = await client.query<SidebarCountsResult>({
    query: SIDEBAR_COUNTS_QUERY,
    variables,
    fetchPolicy: "network-only",
    errorPolicy: "all",
  });

  const fieldErrors = new Map<string, Error>();
  let requestError: unknown = null;
  if (CombinedGraphQLErrors.is(result.error)) {
    for (const error of result.error.errors) {
      const field = error.path?.[0] === "sidebarCounts" ? error.path[1] : undefined;
      if (typeof field === "string") fieldErrors.set(field, new Error(error.message));
      else requestError = result.error;
    }
  } else if (result.error) {
    requestError = result.error;
  }

  const counts = result.data?.sidebarCounts ?? null;
  const outcomes = new Map<SidebarFetchedCountKey, PromiseSettledResult<number>>();
  for (const key of wanted) {
    const count = counts?.[key];
    if (typeof count === "number" && Number.isFinite(count)) {
      outcomes.set(key, { status: "fulfilled", value: count });
    } else {
      outcomes.set(key, {
        status: "rejected",
        reason:
          fieldErrors.get(key) ??
          requestError ??
          new Error(`The Backend's answer for the "${key}" count has no number in it`),
      });
    }
  }
  return outcomes;
}

/**
 * The sidebar's to-do counts: plain numbers, one per source, owned by the Panel (Desktop never
 * writes them). Sources fail on their own: a count that cannot be read leaves no number at all,
 * never the last one or a zero, and `refresh` reports it so the caller can surface the error.
 * The numbers are read when the page loads (`layout/useSidebarCounts.ts`); a reload shows new ones.
 * A page may refresh the one count its own action changed.
 */
export const SidebarCountsModel = types
  .model("SidebarCounts", {
    values: types.map(types.number),
  })
  .views((self) => ({
    /** The count, or `undefined` while it is unread or could not be read. */
    count(key: SidebarFetchedCountKey): number | undefined {
      return self.values.get(key);
    },
  }))
  .actions((self) => {
    const client = () => getEnv<PanelStoreEnv>(self).apolloClient;
    /** The newest read of each key; an older read that lands later is dropped. */
    const latestRead = new Map<SidebarFetchedCountKey, number>();
    let readSeq = 0;

    const refresh = flow(function* (keys: readonly SidebarFetchedCountKey[]) {
      const reads = keys.map((key) => {
        const read = ++readSeq;
        latestRead.set(key, read);
        return { key, read };
      });
      if (reads.length === 0) return [] as SidebarCountFailure[];
      let settled: Map<SidebarFetchedCountKey, PromiseSettledResult<number>>;
      try {
        settled = yield readCounts(client(), keys);
      } catch (error) {
        // The request never got an answer (network): every count it asked for failed with it.
        settled = new Map(keys.map((key) => [key, { status: "rejected", reason: error } as const]));
      }
      const failures: SidebarCountFailure[] = [];
      reads.forEach(({ key, read }) => {
        if (latestRead.get(key) !== read) return;
        const outcome = settled.get(key)!;
        if (outcome.status === "fulfilled") {
          self.values.set(key, outcome.value);
        } else {
          self.values.delete(key);
          failures.push({ key, error: outcome.reason });
        }
      });
      return failures;
    });

    /** Sign-out or a different account: nothing read so far belongs to whoever is here next. */
    function clear() {
      latestRead.clear();
      self.values.clear();
    }

    return { refresh, clear };
  });
