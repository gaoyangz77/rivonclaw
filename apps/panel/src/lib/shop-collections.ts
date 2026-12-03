export interface ShopCollectionLike {
  id: string;
  collectionKey?: string | null;
  platform?: string | null;
  region?: string | null;
  shopName?: string | null;
  alias?: string | null;
}

export interface ShopCollectionGroup<TShop extends ShopCollectionLike> {
  key: string;
  shops: TShop[];
}

export function shopCollectionKey(shop: ShopCollectionLike): string {
  return shop.collectionKey?.trim() || `shop:${shop.id}`;
}

const BASE_NUMERIC_COLLATOR = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });
const VARIANT_NUMERIC_COLLATOR = new Intl.Collator(undefined, {
  numeric: true,
  sensitivity: "variant",
});
const DEFAULT_NUMERIC_COLLATOR = new Intl.Collator(undefined, { numeric: true });
const DEFAULT_COLLATOR = new Intl.Collator();

export function groupShopsByCollection<TShop extends ShopCollectionLike>(
  shops: readonly TShop[],
): ShopCollectionGroup<TShop>[] {
  const byKey = new Map<string, TShop[]>();
  for (const shop of shops) {
    const key = shopCollectionKey(shop);
    let group = byKey.get(key);
    if (!group) {
      group = [];
      byKey.set(key, group);
    }
    group.push(shop);
  }
  return [...byKey.entries()].map(([key, groupShops]) => ({ key, shops: groupShops }));
}

function compareShopLabels(a: string, b: string): number {
  return BASE_NUMERIC_COLLATOR.compare(a, b) || VARIANT_NUMERIC_COLLATOR.compare(a, b);
}

export function compareShopsByName(a: ShopCollectionLike, b: ShopCollectionLike): number {
  const aName = a.shopName?.trim() || a.alias?.trim() || a.id;
  const bName = b.shopName?.trim() || b.alias?.trim() || b.id;
  return compareShopLabels(aName, bName) || DEFAULT_COLLATOR.compare(a.id, b.id);
}

export function sortShopCollectionGroupsByName<TShop extends ShopCollectionLike>(
  groups: readonly ShopCollectionGroup<TShop>[],
): ShopCollectionGroup<TShop>[] {
  return groups
    .map((group) => ({
      group: { ...group, shops: [...group.shops].sort(compareShopsByName) },
      collectionName: shopCollectionName(group.shops),
    }))
    .sort(
      (a, b) =>
        compareShopLabels(a.collectionName, b.collectionName) ||
        DEFAULT_COLLATOR.compare(a.group.key, b.group.key),
    )
    .map((entry) => entry.group);
}

export function shopCollectionName(shops: readonly ShopCollectionLike[]): string {
  let bestName: string | undefined;
  for (const shop of shops) {
    const trimmed = shop.shopName?.trim();
    if (!trimmed) continue;
    if (
      bestName === undefined ||
      trimmed.length < bestName.length ||
      (trimmed.length === bestName.length && DEFAULT_NUMERIC_COLLATOR.compare(trimmed, bestName) < 0)
    ) {
      bestName = trimmed;
    }
  }
  if (bestName) return bestName;
  return shops[0]?.alias || shops[0]?.id || "";
}

export function shopCollectionDisplayName(shops: readonly ShopCollectionLike[]): string {
  const collectionName = shopCollectionName(shops);
  return shops.length === 1 ? collectionName : `${collectionName} + ${shops.length - 1}`;
}

export function shopCollectionRegions(shops: readonly ShopCollectionLike[]): string[] {
  return [
    ...new Set(shops.map((shop) => shop.region).filter((region): region is string => !!region)),
  ];
}
