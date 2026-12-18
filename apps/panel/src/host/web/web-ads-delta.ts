import { ADS_ENTITY_DELTA_QUERY } from "@rivonclaw/core";
import type { AdsEntityDelta } from "@rivonclaw/core/models";
import type { GraphQLRequester } from "./web-graphql.js";

/** The backend accepts at most this many account ids per `adsAdvertisers(ids:)` read. */
const ADS_DELTA_CHUNK = 100;

/**
 * Read the current rows of the named Ads accounts only. All chunks are read before anything is
 * applied, so a failed chunk can never turn into a partial deletion in the store.
 */
export async function fetchAdsEntityDelta(
  request: GraphQLRequester,
  advertiserIds: readonly string[],
): Promise<AdsEntityDelta> {
  const ids = [...new Set(advertiserIds)];
  const result: AdsEntityDelta = { adsAdvertisers: [], adsStoreAccesses: [] };
  for (let offset = 0; offset < ids.length; offset += ADS_DELTA_CHUNK) {
    const scope = ids.slice(offset, offset + ADS_DELTA_CHUNK);
    const data = await request<Partial<AdsEntityDelta>>(ADS_ENTITY_DELTA_QUERY, { ids: scope });
    if (!Array.isArray(data.adsAdvertisers) || !Array.isArray(data.adsStoreAccesses)) {
      throw new Error("Incomplete Ads delta response");
    }
    result.adsAdvertisers.push(...data.adsAdvertisers);
    result.adsStoreAccesses.push(...data.adsStoreAccesses);
  }
  return result;
}
