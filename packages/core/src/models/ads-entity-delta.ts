import { applySnapshot, getChildType, getSnapshot, typecheck } from "mobx-state-tree";
import { sanitizeForMst } from "./graphql-ingestion.js";

/** Plain GraphQL rows for a set of Ads accounts, as `ADS_ENTITY_DELTA_QUERY` returns them. */
export interface AdsEntityDelta {
  adsAdvertisers: unknown[];
  adsStoreAccesses: unknown[];
}

/**
 * Scoped Ads updates. A push names the advertisers that changed; the host reads only those
 * accounts and replaces only their rows, so a refresh costs the size of the change rather than
 * every account the seller has connected (thousands for some sellers).
 */
export function adsEntityDeltaActions(self: any) {
  return {
    /** Replace only the notified advertiser scopes, including removed ACTIVE accesses. */
    applyAdsEntityDelta(advertiserIds: readonly string[], data: AdsEntityDelta) {
      const scope = new Set(advertiserIds);
      const prepare = (target: any, rows: unknown[], scopeKey: string) => {
        if (!Array.isArray(rows)) throw new Error("Incomplete Ads delta response");
        const existing = new Map<string, any>(target.map((row: any) => [row.id, row]));
        const snapshots = new Map<string, any>();
        for (const raw of rows) {
          const row = sanitizeForMst(raw) as Record<string, any>;
          if (!row || typeof row.id !== "string" || !scope.has(row[scopeKey])) {
            throw new Error("Ads entity outside requested delta scope");
          }
          if (snapshots.has(row.id)) throw new Error("Duplicate Ads entity in delta");
          const previous = existing.get(row.id);
          if (previous && !scope.has(previous[scopeKey])) {
            throw new Error("Ads delta conflicts with an unrelated account");
          }
          const snapshot = {
            ...(previous ? (getSnapshot(previous) as Record<string, unknown>) : {}),
            ...row,
          };
          typecheck(getChildType(target), snapshot);
          snapshots.set(row.id, snapshot);
        }
        return { target, existing, snapshots, scopeKey };
      };
      // Validate both collections before changing either; partial results must
      // never clear unrelated accounts or leave half an update in the Panel.
      const plans = [
        prepare(self.adsAdvertisers, data.adsAdvertisers, "id"),
        prepare(self.adsStoreBindings, data.adsStoreAccesses, "adsAdvertiserId"),
      ];
      for (const { target, existing, snapshots, scopeKey } of plans) {
        for (let i = target.length - 1; i >= 0; i--) {
          if (scope.has(target[i][scopeKey]) && !snapshots.has(target[i].id)) target.splice(i, 1);
        }
        for (const [id, snapshot] of snapshots) {
          const previous = existing.get(id);
          if (previous) applySnapshot(previous, snapshot);
          else target.push(snapshot);
        }
      }
    },
  };
}
