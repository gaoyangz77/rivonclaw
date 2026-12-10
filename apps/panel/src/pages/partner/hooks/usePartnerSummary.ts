import { useQuery } from "@apollo/client/react";
import type { GQL } from "@rivonclaw/core";
import { AGENT_COMMISSION_SUMMARY_QUERY } from "../../../api/partner-queries.js";

/**
 * The agent's numbers: customers per step, plans ending soon, and commission per currency. They do
 * not depend on the list's filters, so the page reads them once for both tabs.
 */
export function usePartnerSummary() {
  const query = useQuery<{ agentCommissionSummary: GQL.AgentCommissionSummary }>(
    AGENT_COMMISSION_SUMMARY_QUERY,
    { fetchPolicy: "cache-and-network" },
  );
  return {
    summary: query.data?.agentCommissionSummary ?? null,
    loading: query.loading,
    error: query.error ?? null,
    refetch: query.refetch,
  };
}
