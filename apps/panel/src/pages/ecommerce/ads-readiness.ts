import type { AdsAdvertiser, AdsStoreBinding, Shop } from "@rivonclaw/core/models";
import type { TkBadgeTone } from "../../components/design-system/index.js";
import {
  groupShopsByCollection,
  shopCollectionName,
  shopCollectionRegions,
} from "../../lib/shop-collections.js";
import { shopDisplayLabel, type ShopDisplayLabel } from "../../lib/shop-display.js";

export type ShopAdsReadinessStatus = "connected" | "needs_link" | "needs_advertiser";

export interface ShopAdsReadiness {
  status: ShopAdsReadinessStatus;
  binding: AdsStoreBinding | null;
  bindings: AdsStoreBinding[];
  exclusiveAuthorizedAdvertiserId: string | null;
}

const NUMERIC_COLLATOR = new Intl.Collator(undefined, { numeric: true });

export interface ShopAdsAccountEntry {
  access: AdsStoreBinding;
  advertiser: AdsAdvertiser | null;
}

export interface AdsReadinessIndex {
  readonly hasAuthorizedAdvertiser: boolean;
  findBindingsForShop(shop: Shop): AdsStoreBinding[];
  findAdvertiser(binding: AdsStoreBinding): AdsAdvertiser | null;
  resolveShopReadiness(shop: Shop): ShopAdsReadiness;
  resolveShopAccounts(
    bindings: readonly AdsStoreBinding[],
    options?: { sort?: boolean },
  ): ShopAdsAccountEntry[];
  resolveShopCoverage(
    shop: Shop,
    advertiserMap: Map<string, AdsAdvertiser>,
  ): {
    readiness: ShopAdsReadiness;
    accounts: ShopAdsAccountEntry[];
    currentGmvMaxAccount: ShopAdsAccountEntry | null;
    hasGmvMaxAvailableAccount: boolean;
  };
}

export function compareAdsNumericLabels(a: string, b: string): number {
  return NUMERIC_COLLATOR.compare(a, b);
}

export function sortShopAdsAccounts(
  accounts: readonly ShopAdsAccountEntry[],
): ShopAdsAccountEntry[] {
  if (accounts.length <= 1) return [...accounts];
  return [...accounts].sort((a, b) => {
    const aName = a.advertiser?.advertiserName || a.access.advertiserId;
    const bName = b.advertiser?.advertiserName || b.access.advertiserId;
    return NUMERIC_COLLATOR.compare(aName, bName);
  });
}

/**
 * Build an O(A + B) lookup index for advertisers and store bindings so resolving
 * readiness and advertiser details for S shops takes O(A + B + S) instead of O(S * (A + B)).
 */
export function createAdsReadinessIndex(
  advertisers: readonly AdsAdvertiser[],
  bindings: readonly AdsStoreBinding[],
): AdsReadinessIndex {
  const advertiserById = new Map<string, AdsAdvertiser>();
  const advertiserByAdvertiserId = new Map<string, AdsAdvertiser>();
  const authorizedIds = new Set<string>();
  let hasAuthorizedAdvertiser = false;

  for (const advertiser of advertisers) {
    advertiserById.set(advertiser.id, advertiser);
    if (!advertiserByAdvertiserId.has(advertiser.advertiserId)) {
      advertiserByAdvertiserId.set(advertiser.advertiserId, advertiser);
    }
    if (advertiser.auth.status === "AUTHORIZED") {
      hasAuthorizedAdvertiser = true;
      authorizedIds.add(advertiser.id);
      authorizedIds.add(advertiser.advertiserId);
    }
  }

  let bindingsByStoreId: Map<string, AdsStoreBinding[]> | null = null;
  const authorizedBindingsByStoreId = new Map<string, AdsStoreBinding[]>();

  for (const binding of bindings) {
    if (
      (binding.adsAdvertiserId && authorizedIds.has(binding.adsAdvertiserId)) ||
      authorizedIds.has(binding.advertiserId)
    ) {
      let authorizedForStore = authorizedBindingsByStoreId.get(binding.storeId);
      if (!authorizedForStore) {
        authorizedForStore = [];
        authorizedBindingsByStoreId.set(binding.storeId, authorizedForStore);
      }
      authorizedForStore.push(binding);
    }
  }

  function getBindingsByStoreId(): Map<string, AdsStoreBinding[]> {
    if (bindingsByStoreId) return bindingsByStoreId;
    bindingsByStoreId = new Map<string, AdsStoreBinding[]>();
    for (const binding of bindings) {
      let allForStore = bindingsByStoreId.get(binding.storeId);
      if (!allForStore) {
        allForStore = [];
        bindingsByStoreId.set(binding.storeId, allForStore);
      }
      allForStore.push(binding);
    }
    return bindingsByStoreId;
  }

  function findAdvertiser(binding: AdsStoreBinding): AdsAdvertiser | null {
    if (binding.adsAdvertiserId) {
      const byId = advertiserById.get(binding.adsAdvertiserId);
      if (byId) return byId;
    }
    return advertiserByAdvertiserId.get(binding.advertiserId) ?? null;
  }

  function resolveShopReadiness(shop: Shop): ShopAdsReadiness {
    const shopBindings = shop.platformShopId
      ? (authorizedBindingsByStoreId.get(shop.platformShopId) ?? [])
      : [];
    const exclusiveAuthorizedAdvertiserId = findExclusiveAuthorizedAdvertiserId(shopBindings);
    const binding =
      (exclusiveAuthorizedAdvertiserId
        ? shopBindings.find((item) => item.advertiserId === exclusiveAuthorizedAdvertiserId)
        : undefined) ??
      shopBindings[0] ??
      null;
    if (binding) {
      return {
        status: "connected",
        binding,
        bindings: [...shopBindings],
        exclusiveAuthorizedAdvertiserId,
      };
    }

    return {
      status: hasAuthorizedAdvertiser ? "needs_link" : "needs_advertiser",
      binding: null,
      bindings: [],
      exclusiveAuthorizedAdvertiserId: null,
    };
  }

  function resolveShopAccounts(
    shopBindings: readonly AdsStoreBinding[],
    options?: { sort?: boolean },
  ): ShopAdsAccountEntry[] {
    if (shopBindings.length === 0) return [];
    const accounts = shopBindings.map((access) => ({
      access,
      advertiser: findAdvertiser(access),
    }));
    if ((options?.sort ?? true) && accounts.length > 1) {
      accounts.sort((a, b) => {
        const aName = a.advertiser?.advertiserName || a.access.advertiserId;
        const bName = b.advertiser?.advertiserName || b.access.advertiserId;
        return NUMERIC_COLLATOR.compare(aName, bName);
      });
    }
    return accounts;
  }

  function resolveShopCoverage(shop: Shop, advertiserMap: Map<string, AdsAdvertiser>) {
    const shopBindings = shop.platformShopId
      ? (authorizedBindingsByStoreId.get(shop.platformShopId) ?? [])
      : [];
    if (shopBindings.length === 0) {
      return {
        readiness: {
          status: (hasAuthorizedAdvertiser ? "needs_link" : "needs_advertiser") as ShopAdsReadinessStatus,
          binding: null,
          bindings: [],
          exclusiveAuthorizedAdvertiserId: null,
        },
        accounts: [] as ShopAdsAccountEntry[],
        currentGmvMaxAccount: null as ShopAdsAccountEntry | null,
        hasGmvMaxAvailableAccount: false,
      };
    }

    let exclusiveAuthorizedAdvertiserId: string | null = null;
    let exclusiveConflict = false;
    let hasGmvMaxAvailableAccount = false;
    const accounts: ShopAdsAccountEntry[] = [];

    for (let i = 0; i < shopBindings.length; i += 1) {
      const access = shopBindings[i]!;
      const exId = access.exclusiveAuthorizedAdvertiserId;
      if (exId && !exclusiveConflict) {
        if (exclusiveAuthorizedAdvertiserId === null) {
          exclusiveAuthorizedAdvertiserId = exId;
        } else if (exclusiveAuthorizedAdvertiserId !== exId) {
          exclusiveAuthorizedAdvertiserId = null;
          exclusiveConflict = true;
        }
      }
      if (access.isGmvMaxAvailable) {
        hasGmvMaxAvailableAccount = true;
      }
      const advertiser = findAdvertiser(access);
      if (advertiser) {
        advertiserMap.set(advertiser.id, advertiser);
      }
      accounts.push({ access, advertiser });
    }

    let currentGmvMaxAccount: ShopAdsAccountEntry | null = null;
    if (exclusiveAuthorizedAdvertiserId) {
      for (let i = 0; i < accounts.length; i += 1) {
        const entry = accounts[i]!;
        if (entry.access.advertiserId === exclusiveAuthorizedAdvertiserId) {
          currentGmvMaxAccount = entry;
          break;
        }
      }
    }

    const binding = currentGmvMaxAccount?.access ?? shopBindings[0]!;
    return {
      readiness: {
        status: "connected" as ShopAdsReadinessStatus,
        binding,
        bindings: shopBindings,
        exclusiveAuthorizedAdvertiserId,
      },
      accounts,
      currentGmvMaxAccount,
      hasGmvMaxAvailableAccount,
    };
  }

  return {
    hasAuthorizedAdvertiser,
    findBindingsForShop(shop: Shop): AdsStoreBinding[] {
      if (!shop.platformShopId) return [];
      return [...(getBindingsByStoreId().get(shop.platformShopId) ?? [])];
    },
    findAdvertiser,
    resolveShopReadiness,
    resolveShopAccounts,
    resolveShopCoverage,
  };
}

export function findAdsBindingsForShop(
  shop: Shop,
  bindings: readonly AdsStoreBinding[],
): AdsStoreBinding[] {
  if (!shop.platformShopId) return [];
  return bindings.filter((binding) => binding.storeId === shop.platformShopId);
}

export function findAdsBindingForShop(
  shop: Shop,
  bindings: readonly AdsStoreBinding[],
): AdsStoreBinding | null {
  return findAdsBindingsForShop(shop, bindings)[0] ?? null;
}

export function findExclusiveAuthorizedAdvertiserId(
  bindings: readonly AdsStoreBinding[],
): string | null {
  let exclusiveId: string | null = null;
  for (const binding of bindings) {
    const id = binding.exclusiveAuthorizedAdvertiserId;
    if (!id) continue;
    if (exclusiveId === null) {
      exclusiveId = id;
    } else if (exclusiveId !== id) {
      return null;
    }
  }
  return exclusiveId;
}

export function filterAuthorizedAdsBindings(
  advertisers: readonly AdsAdvertiser[],
  bindings: readonly AdsStoreBinding[],
): AdsStoreBinding[] {
  const authorizedIds = new Set<string>();
  for (const advertiser of advertisers) {
    if (advertiser.auth.status !== "AUTHORIZED") continue;
    authorizedIds.add(advertiser.id);
    authorizedIds.add(advertiser.advertiserId);
  }
  return bindings.filter(
    (binding) =>
      authorizedIds.has(binding.adsAdvertiserId ?? "") || authorizedIds.has(binding.advertiserId),
  );
}

export function resolveShopAdsReadiness(
  shop: Shop,
  advertisers: readonly AdsAdvertiser[],
  bindings: readonly AdsStoreBinding[],
): ShopAdsReadiness {
  const shopBindings = filterAuthorizedAdsBindings(
    advertisers,
    findAdsBindingsForShop(shop, bindings),
  );
  const exclusiveAuthorizedAdvertiserId = findExclusiveAuthorizedAdvertiserId(shopBindings);
  const binding =
    shopBindings.find((item) => item.advertiserId === exclusiveAuthorizedAdvertiserId) ??
    shopBindings[0] ??
    null;
  if (binding) {
    return {
      status: "connected",
      binding,
      bindings: shopBindings,
      exclusiveAuthorizedAdvertiserId,
    };
  }

  const hasAuthorizedAdvertiser = advertisers.some(
    (advertiser) => advertiser.auth.status === "AUTHORIZED",
  );
  return {
    status: hasAuthorizedAdvertiser ? "needs_link" : "needs_advertiser",
    binding: null,
    bindings: [],
    exclusiveAuthorizedAdvertiserId: null,
  };
}

/** Design-system tone for a shop's Ads readiness, consumed through `TkBadge`. */
export function readinessBadgeTone(status: ShopAdsReadinessStatus | "partial"): TkBadgeTone {
  if (status === "connected") return "success";
  if (status === "partial") return "info";
  if (status === "needs_link") return "warning";
  return "neutral";
}

export function navigateToAdsManagement() {
  window.dispatchEvent(new CustomEvent("rivonclaw:open-route", {
    detail: { path: "/commerce/ads" },
  }));
}

export type ShopCoverageStatus = "connected" | "partial" | "needs_link" | "needs_advertiser";

export interface ShopCoverageRow {
  shop: Shop;
  shopLabel: ShopDisplayLabel;
  readiness: ShopAdsReadiness;
  accounts: ShopAdsAccountEntry[];
  currentGmvMaxAccount: ShopAdsAccountEntry | null;
  hasGmvMaxAvailableAccount: boolean;
}

export interface ShopCoverageGroup {
  key: string;
  shops: Shop[];
  rows: ShopCoverageRow[];
  status: ShopCoverageStatus;
  connectedCount: number;
  advertisers: AdsAdvertiser[];
  collectionName: string;
  collectionDisplayName: string;
  collectionNameSensitive: boolean;
  regions: string[];
  currentGmvMaxCount: number;
}

function coverageRank(status: ShopCoverageStatus): number {
  if (status === "needs_advertiser") return 0;
  if (status === "needs_link") return 1;
  if (status === "partial") return 2;
  return 3;
}

function coverageGroupStatus(
  rows: readonly ShopCoverageRow[],
  connectedCount: number,
): ShopCoverageStatus {
  if (connectedCount === rows.length) return "connected";
  if (connectedCount > 0) return "partial";
  if (rows.some((row) => row.readiness.status === "needs_advertiser")) return "needs_advertiser";
  return "needs_link";
}

export function buildShopCoverageGroups(
  shops: readonly Shop[],
  advertisers: readonly AdsAdvertiser[],
  bindings: readonly AdsStoreBinding[],
  prebuiltIndex?: AdsReadinessIndex,
): ShopCoverageGroup[] {
  const index = prebuiltIndex ?? createAdsReadinessIndex(advertisers, bindings);
  const grouped = groupShopsByCollection(shops);

  const groups: ShopCoverageGroup[] = grouped.map((group) => {
    const advertiserMap = new Map<string, AdsAdvertiser>();
    let connectedCount = 0;
    let currentGmvMaxCount = 0;

    const rows: ShopCoverageRow[] = group.shops.map((shop) => {
      const { readiness, accounts, currentGmvMaxAccount, hasGmvMaxAvailableAccount } =
        index.resolveShopCoverage(shop, advertiserMap);

      if (readiness.status === "connected") connectedCount += 1;
      if (readiness.exclusiveAuthorizedAdvertiserId) currentGmvMaxCount += 1;

      return {
        shop,
        shopLabel: shopDisplayLabel(shop),
        readiness,
        accounts,
        currentGmvMaxAccount,
        hasGmvMaxAvailableAccount,
      };
    });

    const collectionName = shopCollectionName(group.shops);
    const collectionDisplayName =
      group.shops.length === 1 ? collectionName : `${collectionName} + ${group.shops.length - 1}`;
    const collectionNameSensitive = group.shops.some(
      (shop) => shop.shopName?.trim() === collectionName,
    );

    return {
      key: group.key,
      shops: group.shops,
      rows,
      status: coverageGroupStatus(rows, connectedCount),
      connectedCount,
      advertisers: [...advertiserMap.values()],
      collectionName,
      collectionDisplayName,
      collectionNameSensitive,
      regions: shopCollectionRegions(group.shops),
      currentGmvMaxCount,
    };
  });

  groups.sort((a, b) => {
    const rankDelta = coverageRank(a.status) - coverageRank(b.status);
    if (rankDelta !== 0) return rankDelta;
    return NUMERIC_COLLATOR.compare(a.collectionDisplayName, b.collectionDisplayName);
  });

  return groups;
}
