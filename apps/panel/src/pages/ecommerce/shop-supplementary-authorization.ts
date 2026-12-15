import type { TFunction } from "i18next";
import { GQL } from "@rivonclaw/core";
import type { TkBadgeTone } from "../../components/design-system/index.js";

/**
 * Supplementary TikTok authorizations (ADR-176): extra TikTok apps a shop's market offers for some
 * features. The backend reports one entry per extra app, so the Panel names what an entry covers
 * from its `features`, never from the market.
 */
export interface SupplementaryAuthorizationEntry {
  readonly features: readonly GQL.PlatformAppFeature[];
  readonly status: GQL.ShopSupplementaryAuthorizationStatus;
  readonly expiresAt?: string | null;
}

export interface ShopWithSupplementaryAuthorizations {
  readonly supplementaryAuthorizations?: readonly SupplementaryAuthorizationEntry[];
}

/** The entries that still need the seller: not authorized, expired or canceled. */
export function pendingSupplementaryAuthorizations(
  shop: ShopWithSupplementaryAuthorizations,
): SupplementaryAuthorizationEntry[] {
  return (shop.supplementaryAuthorizations ?? []).filter(
    (entry) => entry.status !== GQL.ShopSupplementaryAuthorizationStatus.Authorized,
  );
}

function featureName(t: TFunction, feature: GQL.PlatformAppFeature): string {
  switch (feature) {
    case GQL.PlatformAppFeature.Affiliate:
      return t("ecommerce.supplementaryAuth.features.affiliate");
    case GQL.PlatformAppFeature.Fbt:
      return t("ecommerce.supplementaryAuth.features.fbt");
    case GQL.PlatformAppFeature.CustomerService:
      return t("ecommerce.supplementaryAuth.features.customerService");
  }
}

/**
 * The feature names of one or more entries, joined. Names read as they do inside a sentence; pass
 * `sentenceStart` where the text opens with the name.
 */
export function supplementaryFeatureLabel(
  t: TFunction,
  features: readonly GQL.PlatformAppFeature[],
  sentenceStart = false,
): string {
  const unique = [...new Set(features)];
  const label = unique
    .map((feature) => featureName(t, feature))
    .join(t("ecommerce.supplementaryAuth.features.separator"));
  return sentenceStart ? label.charAt(0).toUpperCase() + label.slice(1) : label;
}

/** The feature names across every pending entry of every given shop. */
export function pendingSupplementaryFeatures(
  shops: readonly ShopWithSupplementaryAuthorizations[],
): GQL.PlatformAppFeature[] {
  return shops.flatMap((shop) =>
    pendingSupplementaryAuthorizations(shop).flatMap((entry) => [...entry.features]),
  );
}

export function supplementaryBadgeTone(
  status: GQL.ShopSupplementaryAuthorizationStatus,
): TkBadgeTone {
  switch (status) {
    case GQL.ShopSupplementaryAuthorizationStatus.Authorized:
      return "success";
    case GQL.ShopSupplementaryAuthorizationStatus.NotAuthorized:
      return "warning";
    case GQL.ShopSupplementaryAuthorizationStatus.TokenExpired:
    case GQL.ShopSupplementaryAuthorizationStatus.Revoked:
      return "danger";
  }
}

/** The badge in the store list's authorization column, for a pending entry. */
export function supplementaryListBadgeLabel(
  t: TFunction,
  entry: SupplementaryAuthorizationEntry,
): string {
  const feature = supplementaryFeatureLabel(t, entry.features, true);
  switch (entry.status) {
    case GQL.ShopSupplementaryAuthorizationStatus.NotAuthorized:
      return t("ecommerce.supplementaryAuth.badge.notAuthorized", { feature });
    case GQL.ShopSupplementaryAuthorizationStatus.TokenExpired:
      return t("ecommerce.supplementaryAuth.badge.expired", { feature });
    case GQL.ShopSupplementaryAuthorizationStatus.Revoked:
      return t("ecommerce.supplementaryAuth.badge.revoked", { feature });
    case GQL.ShopSupplementaryAuthorizationStatus.Authorized:
      return t("ecommerce.supplementaryAuth.section.status.authorized");
  }
}

/** The status badge on an entry's row in the store details. */
export function supplementaryStatusLabel(
  t: TFunction,
  status: GQL.ShopSupplementaryAuthorizationStatus,
): string {
  switch (status) {
    case GQL.ShopSupplementaryAuthorizationStatus.Authorized:
      return t("ecommerce.supplementaryAuth.section.status.authorized");
    case GQL.ShopSupplementaryAuthorizationStatus.NotAuthorized:
      return t("ecommerce.supplementaryAuth.section.status.notAuthorized");
    case GQL.ShopSupplementaryAuthorizationStatus.TokenExpired:
      return t("ecommerce.supplementaryAuth.section.status.expired");
    case GQL.ShopSupplementaryAuthorizationStatus.Revoked:
      return t("ecommerce.supplementaryAuth.section.status.revoked");
  }
}

/** "Authorize creator features", or "Reauthorize ..." once it was authorized before. */
export function supplementaryButtonLabel(
  t: TFunction,
  entry: SupplementaryAuthorizationEntry,
): string {
  const feature = supplementaryFeatureLabel(t, entry.features);
  return entry.status === GQL.ShopSupplementaryAuthorizationStatus.NotAuthorized
    ? t("ecommerce.supplementaryAuth.button.authorize", { feature })
    : t("ecommerce.supplementaryAuth.button.reauthorize", { feature });
}

/** A first authorization is a plain button; an expired or canceled one is the primary action. */
export function supplementaryButtonVariant(
  status: GQL.ShopSupplementaryAuthorizationStatus,
): "primary" | "secondary" {
  return status === GQL.ShopSupplementaryAuthorizationStatus.NotAuthorized
    ? "secondary"
    : "primary";
}

/** What an entry's features do once authorized, one sentence per feature. */
export function supplementaryPurpose(
  t: TFunction,
  features: readonly GQL.PlatformAppFeature[],
): string {
  return [...new Set(features)]
    .map((feature) => {
      switch (feature) {
        case GQL.PlatformAppFeature.Affiliate:
          return t("ecommerce.supplementaryAuth.section.purpose.affiliate");
        case GQL.PlatformAppFeature.Fbt:
          return t("ecommerce.supplementaryAuth.section.purpose.fbt");
        case GQL.PlatformAppFeature.CustomerService:
          return t("ecommerce.supplementaryAuth.section.purpose.customerService");
      }
    })
    .join(" ");
}
