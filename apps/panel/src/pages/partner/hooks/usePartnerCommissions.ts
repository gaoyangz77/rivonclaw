import { useState } from "react";
import { useQuery } from "@apollo/client/react";
import { GQL } from "@rivonclaw/core";
import { AGENT_COMMISSIONS_QUERY } from "../../../api/partner-queries.js";

export const COMMISSION_PAGE_SIZE = 20;

export type KindFilter = GQL.AgentCommissionKind | "ALL";

/**
 * The commission tab: the filters, the page of ledger lines they select, and the totals above it.
 * The backend returns the totals with the page, over every line the customer filter selects, so
 * the totals and the lines always describe the same customers.
 */
export function usePartnerCommissions() {
  const [customerUserId, setCustomerValue] = useState<string | null>(null);
  const [kind, setKindValue] = useState<KindFilter>("ALL");
  const [page, setPage] = useState(1);

  const lines = useQuery<
    { agentCommissions: GQL.AgentCommissionPage },
    { filter: GQL.AgentCommissionsFilterInput; page: GQL.AgentPageInput }
  >(AGENT_COMMISSIONS_QUERY, {
    variables: {
      filter: { customerUserId, kind: kind === "ALL" ? null : kind },
      page: { offset: (page - 1) * COMMISSION_PAGE_SIZE, limit: COMMISSION_PAGE_SIZE },
    },
    fetchPolicy: "cache-and-network",
  });
  return {
    customerUserId,
    kind,
    page,
    filtersSet: customerUserId !== null || kind !== "ALL",
    setCustomer: (value: string | null) => {
      setCustomerValue(value);
      setPage(1);
    },
    setKind: (value: KindFilter) => {
      setKindValue(value);
      setPage(1);
    },
    reset: () => {
      setCustomerValue(null);
      setKindValue("ALL");
      setPage(1);
    },
    setPage,
    entries: lines.data?.agentCommissions.items ?? [],
    total: lines.data?.agentCommissions.total ?? 0,
    // Null while the totals are still being read.
    totals: lines.data?.agentCommissions.totals ?? null,
    loading: lines.loading,
    error: lines.error ?? null,
    refetch: async () => {
      await lines.refetch();
    },
  };
}
