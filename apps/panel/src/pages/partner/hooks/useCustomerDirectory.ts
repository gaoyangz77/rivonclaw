import { useEffect, useState } from "react";
import { useApolloClient, useQuery } from "@apollo/client/react";
import type { GQL } from "@rivonclaw/core";
import { AGENT_CUSTOMERS_QUERY } from "../../../api/partner-queries.js";

/** The backend's page limit for the agent's reads. */
const DIRECTORY_PAGE = 100;

export interface DirectoryCustomer {
  customerUserId: string;
  alias: string | null;
  accountName: string | null;
  maskedContact: string | null;
}

function entryOf(row: GQL.AgentCustomerRow): DirectoryCustomer {
  return {
    customerUserId: row.customerUserId,
    alias: row.alias ?? null,
    accountName: row.accountName ?? null,
    maskedContact: row.maskedContact ?? null,
  };
}

/**
 * Every invited customer by name: the commission ledger names a customer by id only, so its table
 * and its customer filter need the names. The first page comes from a query that the alias save
 * refetches by name; a larger agent's remaining pages are read after it, one request per hundred.
 */
export function useCustomerDirectory(): {
  customers: DirectoryCustomer[];
  loading: boolean;
  error: Error | null;
  refetch: () => Promise<unknown>;
} {
  const client = useApolloClient();
  const first = useQuery<{ agentCustomers: GQL.AgentCustomerPage }>(AGENT_CUSTOMERS_QUERY, {
    variables: { page: { offset: 0, limit: DIRECTORY_PAGE } },
    fetchPolicy: "cache-and-network",
  });
  const [rest, setRest] = useState<DirectoryCustomer[]>([]);
  const [restLoading, setRestLoading] = useState(false);
  const [restError, setRestError] = useState<Error | null>(null);
  // Bumped by `refetch`, so a failed read of the later pages is tried again even when page one is unchanged.
  const [attempt, setAttempt] = useState(0);
  const page = first.data?.agentCustomers;

  useEffect(() => {
    if (!page || page.total <= DIRECTORY_PAGE) {
      setRest([]);
      return;
    }
    let cancelled = false;
    setRestLoading(true);
    setRestError(null);
    void (async () => {
      const more: DirectoryCustomer[] = [];
      for (let offset = DIRECTORY_PAGE; offset < page.total; offset += DIRECTORY_PAGE) {
        const result = await client.query<{ agentCustomers: GQL.AgentCustomerPage }>({
          query: AGENT_CUSTOMERS_QUERY,
          variables: { page: { offset, limit: DIRECTORY_PAGE } },
          fetchPolicy: "network-only",
        });
        if (cancelled) return;
        more.push(...(result.data?.agentCustomers.items ?? []).map(entryOf));
      }
      setRest(more);
      setRestLoading(false);
    })().catch((error: unknown) => {
      // Shown by the page: a ledger whose customers have no names is not shown as if it were whole.
      if (cancelled) return;
      setRestLoading(false);
      setRestError(error instanceof Error ? error : new Error(String(error)));
    });
    return () => {
      cancelled = true;
    };
  }, [client, page, attempt]);

  return {
    customers: [...(page?.items ?? []).map(entryOf), ...rest],
    loading: first.loading || restLoading,
    error: first.error ?? restError,
    refetch: async () => {
      setAttempt((value) => value + 1);
      await first.refetch();
    },
  };
}
