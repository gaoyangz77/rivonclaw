import { useDeferredValue, useState } from "react";
import { useQuery } from "@apollo/client/react";
import { GQL } from "@rivonclaw/core";
import { AGENT_CUSTOMERS_QUERY } from "../../../api/partner-queries.js";

export const CUSTOMER_PAGE_SIZE = 20;

export type ProgressFilter = GQL.AgentCustomerProgress | "ALL";
export type EndsFilter = GQL.AgentCustomerEnds | "ALL";

/** The customers tab: the filters, the page and the page of customers they select. */
export function usePartnerCustomers() {
  const [search, setSearchValue] = useState("");
  const [progress, setProgressValue] = useState<ProgressFilter>("ALL");
  const [ends, setEndsValue] = useState<EndsFilter>("ALL");
  const [page, setPage] = useState(1);
  const deferredSearch = useDeferredValue(search.trim());

  const query = useQuery<
    { agentCustomers: GQL.AgentCustomerPage },
    { filter: GQL.AgentCustomersFilterInput; page: GQL.AgentPageInput }
  >(AGENT_CUSTOMERS_QUERY, {
    variables: {
      filter: {
        search: deferredSearch || null,
        progress: progress === "ALL" ? null : progress,
        ends: ends === "ALL" ? null : ends,
      },
      page: { offset: (page - 1) * CUSTOMER_PAGE_SIZE, limit: CUSTOMER_PAGE_SIZE },
    },
    fetchPolicy: "cache-and-network",
  });

  const filtersSet = search !== "" || progress !== "ALL" || ends !== "ALL";
  return {
    search,
    progress,
    ends,
    page,
    filtersSet,
    // A new filter starts again from the first page.
    setSearch: (value: string) => {
      setSearchValue(value);
      setPage(1);
    },
    setProgress: (value: ProgressFilter) => {
      setProgressValue(value);
      setPage(1);
    },
    setEnds: (value: EndsFilter) => {
      setEndsValue(value);
      setPage(1);
    },
    reset: () => {
      setSearchValue("");
      setProgressValue("ALL");
      setEndsValue("ALL");
      setPage(1);
    },
    setPage,
    rows: query.data?.agentCustomers.items ?? [],
    total: query.data?.agentCustomers.total ?? 0,
    loading: query.loading,
    error: query.error ?? null,
    refetch: query.refetch,
  };
}
