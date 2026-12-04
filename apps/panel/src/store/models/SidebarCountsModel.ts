import { flow, getEnv, types } from "mobx-state-tree";
import type { ApolloClient } from "@apollo/client";
import { GQL } from "@rivonclaw/core";
import {
  SIDEBAR_AFFILIATE_CAMPAIGN_ATTENTION_COUNT_QUERY,
  SIDEBAR_AFTER_SALE_TO_REVIEW_COUNT_QUERY,
  SIDEBAR_AGENT_WORKBENCH_OPEN_ESCALATION_COUNT_QUERY,
  SIDEBAR_BAD_REVIEW_PENDING_COUNT_QUERY,
  SIDEBAR_CS_ESCALATED_COUNT_QUERY,
  SIDEBAR_WORKBENCH_OPEN_SAMPLE_COUNT_QUERY,
  SIDEBAR_WORKBENCH_PENDING_CONVERSATION_COUNT_QUERY,
} from "../../api/sidebar-count-queries.js";
import type { SidebarFetchedCountKey } from "../../lib/sidebar-counts.js";
import type { PanelStoreEnv } from "../types.js";

/** A count could not be read. The key's badge is absent until the next read succeeds. */
export interface SidebarCountFailure {
  key: SidebarFetchedCountKey;
  error: unknown;
}

/** Counts only: the smallest page the Backend serves, since the rows themselves are not wanted. */
const COUNT_ONLY_LIMIT = 1;

type CountReader = (client: ApolloClient) => Promise<number>;

async function readPage<TPage>(
  client: ApolloClient,
  query: Parameters<ApolloClient["query"]>[0]["query"],
  input: object,
): Promise<TPage> {
  // network-only: a count that answers from the cache is exactly the stale number to avoid.
  const result = await client.query<{ page: TPage }>({
    query,
    variables: { input },
    fetchPolicy: "network-only",
  });
  return result.data!.page;
}

/**
 * One reader per count. Each asks for what the matching page counts in its own default view, but
 * with none of the page's filters (a page's number follows its filters; the sidebar's must not).
 * A response without the number throws rather than reading as zero.
 */
const READERS: Readonly<Record<SidebarFetchedCountKey, CountReader>> = {
  csConversations: async (client) => {
    const result = await client.query<{
      ecommerceGetCustomerServiceInboxCounts: Pick<GQL.CustomerServiceConversationInboxCounts, "escalated">;
    }>({ query: SIDEBAR_CS_ESCALATED_COUNT_QUERY, fetchPolicy: "network-only" });
    return result.data!.ecommerceGetCustomerServiceInboxCounts.escalated;
  },
  afterSales: async (client) =>
    (
      await readPage<Pick<GQL.EcomAfterSaleRequestPage, "totalCount">>(
        client,
        SIDEBAR_AFTER_SALE_TO_REVIEW_COUNT_QUERY,
        {
          view: GQL.EcomAfterSaleRequestView.ToReview,
          limit: COUNT_ONLY_LIMIT,
        } satisfies GQL.EcomAfterSaleRequestsInput,
      )
    ).totalCount,
  badReviews: async (client) =>
    (
      await readPage<Pick<GQL.EcomBadReviewPage, "totalCount">>(
        client,
        SIDEBAR_BAD_REVIEW_PENDING_COUNT_QUERY,
        {
          handlingStatuses: [GQL.ProductReviewHandlingStatus.Pending],
          limit: COUNT_ONLY_LIMIT,
        } satisfies GQL.EcomBadReviewsInput,
      )
    ).totalCount,
  // The workbench's three counted tabs, each its own number so one failing leaves the others.
  affiliateWorkbenchSamples: async (client) =>
    (
      await readPage<Pick<GQL.AffiliateWorkbenchSamplePage, "openCount">>(
        client,
        SIDEBAR_WORKBENCH_OPEN_SAMPLE_COUNT_QUERY,
        { limit: COUNT_ONLY_LIMIT } satisfies GQL.AffiliateWorkbenchSamplePageInput,
      )
    ).openCount,
  affiliateWorkbenchMessages: async (client) =>
    (
      await readPage<Pick<GQL.AffiliateWorkbenchPendingConversationPage, "totalCount">>(
        client,
        SIDEBAR_WORKBENCH_PENDING_CONVERSATION_COUNT_QUERY,
        { limit: COUNT_ONLY_LIMIT } satisfies GQL.AffiliateWorkbenchPendingConversationPageInput,
      )
    ).totalCount,
  // The escalations tab lists the open ones.
  affiliateWorkbenchEscalations: async (client) =>
    (
      await readPage<Pick<GQL.AffiliateEscalationPage, "totalCount">>(
        client,
        SIDEBAR_AGENT_WORKBENCH_OPEN_ESCALATION_COUNT_QUERY,
        {
          status: GQL.AffiliateEscalationStatus.Open,
          limit: COUNT_ONLY_LIMIT,
        } satisfies GQL.AffiliateEscalationPageInput,
      )
    ).totalCount,
  // Scoped by the Backend like the Campaign list; a BD always gets 0.
  affiliateCampaignAttention: async (client) =>
    (
      await client.query<{ affiliateCampaignAttentionCount: number }>({
        query: SIDEBAR_AFFILIATE_CAMPAIGN_ATTENTION_COUNT_QUERY,
        fetchPolicy: "network-only",
      })
    ).data!.affiliateCampaignAttentionCount,
};

/**
 * The sidebar's to-do counts: plain numbers, one per source, owned by the Panel (Desktop never
 * writes them). Sources fail on their own: a count that cannot be read leaves no number at all,
 * never the last one or a zero, and `refresh` reports it so the caller can surface the error.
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
      const settled: PromiseSettledResult<number>[] = yield Promise.allSettled(
        reads.map(async ({ key }) => {
          const count = await READERS[key](client());
          if (!Number.isFinite(count)) {
            throw new Error(`The Backend's answer for the "${key}" count has no number in it`);
          }
          return count;
        }),
      );
      const failures: SidebarCountFailure[] = [];
      reads.forEach(({ key, read }, index) => {
        if (latestRead.get(key) !== read) return;
        const outcome = settled[index]!;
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
