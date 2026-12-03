export type TranslationResource = object;
export type TranslationResourceRecord = Record<string, unknown>;

function isRecord(value: unknown): value is TranslationResourceRecord {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

export function mergeTranslationResource<T extends TranslationResourceRecord>(
  resource: T,
  backfill: TranslationResourceRecord = {},
): T {
  const merged: TranslationResourceRecord = { ...resource };
  for (const [key, value] of Object.entries(backfill)) {
    const existing = merged[key];
    merged[key] =
      isRecord(existing) && isRecord(value) ? mergeTranslationResource(existing, value) : value;
  }
  return merged as T;
}

export function mergeTranslationResources<T extends TranslationResourceRecord>(
  resource: T,
  ...backfills: TranslationResourceRecord[]
): T {
  return backfills.reduce<TranslationResourceRecord>(
    (merged, backfill) => mergeTranslationResource(merged, backfill),
    resource,
  ) as T;
}
