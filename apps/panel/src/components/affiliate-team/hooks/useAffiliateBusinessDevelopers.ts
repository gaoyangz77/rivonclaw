import { useEffect } from "react";
import { useQuery } from "@apollo/client/react";
import type { GQL } from "@rivonclaw/core";
import { AFFILIATE_BUSINESS_DEVELOPERS_QUERY } from "../../../api/shops-queries.js";
import { useEntityStore } from "../../../store/EntityStoreProvider.js";

/**
 * Loads the seller's whole business developer roster (archived ones too) into the entity store.
 * Every Affiliate surface that names or picks a BD reads them from the store, so each runs this
 * once and shares the one Apollo cache entry.
 */
export function useAffiliateBusinessDevelopers() {
  const workspace = useEntityStore().affiliateWorkspace;
  const developersQuery = useQuery<{
    affiliateBusinessDevelopers: GQL.AffiliateBusinessDeveloper[];
  }>(AFFILIATE_BUSINESS_DEVELOPERS_QUERY, {
    variables: { includeArchived: true },
    fetchPolicy: "cache-and-network",
  });
  useEffect(() => {
    if (developersQuery.data)
      workspace.replaceAffiliateBusinessDevelopers(
        developersQuery.data.affiliateBusinessDevelopers,
      );
  }, [developersQuery.data, workspace]);
  return developersQuery;
}
