import { useDeferredValue, useEffect, useState } from "react";
import { useQuery } from "@apollo/client/react";
import type { GQL } from "@rivonclaw/core";
import { AFFILIATE_CREATOR_PROTECTIONS_QUERY } from "../../../api/shops-queries.js";

export const PROTECTION_PAGE_SIZE = 25;

type ProtectionResolutionFilter = "" | GQL.AffiliateCreatorProtectionResolution;

/** The protected-Creator page the directory and the team overview both read, with one cache entry per filter. */
export function useAffiliateProtectionPage({
  page = 0,
  search = "",
  businessDeveloperId = "",
  resolution = "",
}: {
  page?: number;
  search?: string;
  businessDeveloperId?: string;
  resolution?: ProtectionResolutionFilter;
} = {}) {
  return useQuery<
    { affiliateCreatorProtections: GQL.AffiliateCreatorProtectionPage },
    { input: GQL.AffiliateCreatorProtectionPageInput }
  >(AFFILIATE_CREATOR_PROTECTIONS_QUERY, {
    variables: {
      input: {
        offset: page * PROTECTION_PAGE_SIZE,
        limit: PROTECTION_PAGE_SIZE,
        search: search || null,
        businessDeveloperId: businessDeveloperId || null,
        resolution: resolution || null,
      },
    },
    fetchPolicy: "cache-and-network",
  });
}

/**
 * The protected Creator counts the team overview shows. It asks for the directory's unfiltered
 * first page, so the two share one cache entry and the counts follow every change the directory
 * makes.
 */
export function useAffiliateProtectionCounts() {
  const { data } = useAffiliateProtectionPage();
  const page = data?.affiliateCreatorProtections;
  return {
    protectedCreatorCount: (page?.resolvedCount ?? 0) + (page?.unresolvedCount ?? 0),
    appliedProtectionCount: page?.resolvedCount ?? 0,
  };
}

/** The paging and filter state of the protected Creator directory, and the page it asks for. */
export function useAffiliateProtectionDirectory() {
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState("");
  const [businessDeveloperId, setBusinessDeveloperId] = useState("");
  const [resolution, setResolution] = useState<ProtectionResolutionFilter>("");
  const deferredSearch = useDeferredValue(search.trim());
  const query = useAffiliateProtectionPage({
    page,
    search: deferredSearch,
    businessDeveloperId,
    resolution,
  });
  useEffect(() => setPage(0), [deferredSearch, businessDeveloperId, resolution]);
  const data = query.data?.affiliateCreatorProtections;
  const totalPages = Math.max(1, Math.ceil((data?.totalCount ?? 0) / PROTECTION_PAGE_SIZE));
  return {
    query,
    data,
    page,
    setPage,
    totalPages,
    search,
    setSearch,
    businessDeveloperId,
    setBusinessDeveloperId,
    resolution,
    setResolution,
  };
}
