

import panelI18n from "../../i18n/index.js";
import {
  formatShortDateTime,
} from "../../lib/format-datetime.js";
import {
  GQL,
} from "@rivonclaw/core";

import {
  shopDisplayLabel,
  type ShopDisplayLabel,
} from "../../lib/shop-display.js";
import {
  type CreatorRelationshipDetailItem,
} from "./AffiliateManagementPage.js";

import {
  creatorListInvalidRowsFromMessage,
  creatorListOverBdLimitFromMessage,
} from "./affiliate-campaign-creator-list.js";

import {
  type CampaignSortChoice,
} from "./affiliate-campaign-list-filters.js";


import {
  MASKED_NAME_PLACEHOLDER,
} from "../../lib/privacy-placeholder.js";

/** Text for a plain-`string` slot: the real value, or the placeholder while masked. */
export function maskedIfSensitive(text: string, sensitive: boolean, privacyMode: boolean): string {
  return sensitive && privacyMode ? MASKED_NAME_PLACEHOLDER : text;
}

/**
 * Which pane of the search workspace is on screen. The Creator table is the
 * home view; the search-conditions list is a secondary pane used to narrow it.
 */
export type CampaignSearchWorkspaceView = "creators" | "conditions";

export const stateStatusOptions = Object.values(GQL.AffiliateCampaignCreatorStateStatus);

/**
 * "Sent" in the operator's vocabulary: the invitation reached the Creator,
 * whether or not they have replied yet. Mirrors `campaignOutreachDisposition`'s
 * "reached" bucket so the preset and the disposition column agree.
 */
export const SENT_CREATOR_STATE_STATUSES: readonly GQL.AffiliateCampaignCreatorStateStatus[] = [
  GQL.AffiliateCampaignCreatorStateStatus.ReachedOut,
  GQL.AffiliateCampaignCreatorStateStatus.Replied,
];

export function isSentCreatorStatePreset(
  selected: readonly GQL.AffiliateCampaignCreatorStateStatus[],
): boolean {
  return (
    selected.length === SENT_CREATOR_STATE_STATUSES.length &&
    SENT_CREATOR_STATE_STATUSES.every((status) => selected.includes(status))
  );
}

/**
 * Returns the current selection untouched when it already equals the preset so
 * a repeated click is a no-op for React state, and the preset otherwise.
 */
export function applySentCreatorStatePreset(
  current: GQL.AffiliateCampaignCreatorStateStatus[],
): GQL.AffiliateCampaignCreatorStateStatus[] {
  return isSentCreatorStatePreset(current) ? current : [...SENT_CREATOR_STATE_STATUSES];
}

/**
 * The preset button is a toggle: pressing it while the selection already equals
 * the preset clears the state filter, otherwise it applies the preset.
 */
export function toggleSentCreatorStatePreset(
  current: GQL.AffiliateCampaignCreatorStateStatus[],
): GQL.AffiliateCampaignCreatorStateStatus[] {
  return isSentCreatorStatePreset(current) ? [] : [...SENT_CREATOR_STATE_STATUSES];
}

export const eligibilityCategoryOptions = Object.values(GQL.AffiliateCampaignEligibilityCategory);

export const eligibilityReasonOptions = [
  "PROTECTION_LIST",
  "NO_CAMPAIGN_DISTURB",
  "SAME_PRODUCT_ALREADY_CONTACTED",
  "SAME_PRODUCT_RESERVED_OR_SUBMITTED",
  "SHOP_CREATOR_7D_LIMIT",
  "SHOP_CREATOR_30D_LIMIT",
  "CAMPAIGN_ALREADY_CONTACTED",
  "PROVIDER_RESULT_INVALID",
  "FOLLOWER_DATA_REQUIRED",
  "PRE_APPROVAL_REJECTED",
] as const;

export type CampaignCreatorProfile = Pick<
  GQL.AffiliateCreatorIdentity,
  | "id"
  | "platform"
  | "creatorOpenId"
  | "username"
  | "nickname"
  | "avatarUrl"
  | "bioDescription"
  | "lastObservedAt"
>;

export type CampaignCreatorPerformance = Pick<
  GQL.AffiliateCreatorPerformanceCurrent,
  "market" | "observedAt" | "sourceType" | "followerCount" | "categoryIds"
>;

export type CampaignCreatorRelationship = Pick<
  GQL.AffiliateCreatorRelationship,
  | "id"
  | "shopStates"
  | "lastInboundAt"
  | "lastOutboundAt"
  | "activeAffiliateCollaborationIds"
  | "blocked"
  | "workSummary"
>;

export type CampaignCreatorState = GQL.AffiliateCampaignCreatorState & {
  creatorProfile?: CampaignCreatorProfile | null;
  creatorPerformance?: CampaignCreatorPerformance | null;
  creatorRelationship?: CampaignCreatorRelationship | null;
};

export type CampaignCreatorStatePage = {
  items: CampaignCreatorState[];
  nextCursor?: string | null;
};

export type CampaignSearchPlanView = {
  id: string;
  generation: number;
  status: string;
  generatedBy?: {
    source: "BACKEND_CLOUD" | "DESKTOP";
    requestedModel?: string | null;
    resolvedModel?: string | null;
    completedAt: string;
  } | null;
  phrase?: { text?: string | null; explanation: string; explanationLocale: string } | null;
  searchMode?: GQL.AffiliateCampaignSearchPlanMode | null;
  searchScope?: GQL.AffiliateCampaignSearchPlanScope | null;
  discoveryRules?: GQL.AffiliateCampaignDiscoveryRules | null;
  guidanceInterpretation?: {
    sourceGuidanceHash: string;
    softDirections: string[];
    hardConstraints?: GQL.AffiliateCampaignDiscoveryRules | null;
  } | null;
  pageSequence: number;
  totals: {
    scanned: number;
    matched: number;
    protected: number;
    outreachPolicyBlocked: number;
    qualificationFailed: number;
    qualified: number;
    scheduled: number;
  };
  blockStage?: string | null;
  errorCode?: string | null;
  completionReason?: string | null;
  generatedAt: string;
  startedAt?: string | null;
  lastSearchedAt?: string | null;
  completedAt?: string | null;
};

export type CampaignSearchPlanSummaryView = {
  plan: CampaignSearchPlanView;
  duplicateCount: number;
  delivery: {
    submitted: number;
    sent: number;
    failed: number;
    failureReasons: Array<{ code: string; count: number }>;
  };
};

export const CAMPAIGN_STATUS_FILTER_OPTIONS: GQL.AffiliateCampaignStatus[] = [
  GQL.AffiliateCampaignStatus.Active,
  GQL.AffiliateCampaignStatus.Paused,
  GQL.AffiliateCampaignStatus.Draft,
  GQL.AffiliateCampaignStatus.Completed,
  GQL.AffiliateCampaignStatus.Archived,
];

export const CAMPAIGN_SORT_LABEL_KEYS: Record<CampaignSortChoice, string> = {
  UPDATED_DESC: "ecommerce.affiliateCampaign.sortUpdatedDesc",
  CREATED_DESC: "ecommerce.affiliateCampaign.sortCreatedDesc",
  CREATED_ASC: "ecommerce.affiliateCampaign.sortCreatedAsc",
};

export const NO_CAMPAIGNS: GQL.AffiliateCampaign[] = [];

export const NO_SELLER_CONTACT_DEFAULTS: GQL.AffiliateCampaignSellerContactDefault[] = [];

export const DEFAULT_CAMPAIGN_STATUS_FILTERS: GQL.AffiliateCampaignStatus[] = [
  GQL.AffiliateCampaignStatus.Active,
  GQL.AffiliateCampaignStatus.Paused,
  GQL.AffiliateCampaignStatus.Draft,
];

export function followerRangeLabel(
  minimum: number | null | undefined,
  maximum: number | null | undefined,
  t: (key: string, options?: Record<string, unknown>) => string,
): string | null {
  if (minimum != null && maximum != null) {
    return t("ecommerce.affiliateCampaign.followerRangeCompact", {
      minimum: formatNumber(minimum),
      maximum: formatNumber(maximum),
    });
  }
  if (minimum != null) {
    return t("ecommerce.affiliateCampaign.minimumFollowersCompact", {
      value: formatNumber(minimum),
    });
  }
  return maximum != null
    ? `${t("ecommerce.affiliateCampaign.maximumFollowers")}: ${formatNumber(maximum)}`
    : null;
}

export function campaignSearchGroupRuleSummary(
  rules: GQL.AffiliateCampaignDiscoveryRulesInput,
  t: (key: string, options?: Record<string, unknown>) => string,
): string[] {
  const normalized = normalizeDiscoveryRules(rules);
  const minimumFollowers = normalized.followerCount?.minimum;
  const maximumFollowers = normalized.followerCount?.maximum;
  const ageRanges = normalized.audience?.ageRanges ?? [];
  const gender = normalized.audience?.genderDistribution;
  const gmvRanges = normalized.salesPerformance30d?.gmvRanges ?? [];
  const unitsSoldRanges = normalized.salesPerformance30d?.unitsSoldRanges ?? [];
  const languages = normalized.marketSpecific?.languages ?? [];
  const creatorLevels = normalized.marketSpecific?.creatorLevels ?? [];
  const categoryPros = normalized.marketSpecific?.categoryPros ?? [];
  const categories = normalized.categories ?? [];
  const contentRuleCount = Object.values(normalized.contentPerformance30d ?? {}).filter(
    (value) => value != null && value !== "",
  ).length;
  const affiliateRuleCount = Object.values(normalized.affiliatePerformance30d ?? {}).filter(
    (value) => value != null && value !== "" && value !== false,
  ).length;
  return [
    followerRangeLabel(minimumFollowers, maximumFollowers, t),
    ageRanges.length
      ? `${t("ecommerce.affiliateCampaign.audienceRules")}: ${ageRanges.map(marketplaceEnumLabel).join(", ")}`
      : null,
    gender
      ? `${t("ecommerce.affiliateCampaign.audienceGender")}: ${marketplaceEnumLabel(gender.gender)} ≥ ${formatNumber(gender.minimumPercentage)}%`
      : null,
    gmvRanges.length
      ? `${t("ecommerce.affiliateCampaign.gmv30d")}: ${gmvRanges.map(marketplaceEnumLabel).join(", ")}`
      : null,
    unitsSoldRanges.length
      ? `${t("ecommerce.affiliateCampaign.units30d")}: ${unitsSoldRanges.map(marketplaceEnumLabel).join(", ")}`
      : null,
    languages.length
      ? `${t("ecommerce.affiliateCampaign.languages")}: ${languages.map(marketplaceEnumLabel).join(", ")}`
      : null,
    creatorLevels.length
      ? `${t("ecommerce.affiliateCampaign.creatorLevels")}: ${creatorLevels.map(marketplaceEnumLabel).join(", ")}`
      : null,
    categoryPros.length
      ? `${t("ecommerce.affiliateCampaign.categoryPros")}: ${categoryPros.map(marketplaceEnumLabel).join(", ")}`
      : null,
    categories.length
      ? t("ecommerce.affiliateCampaign.categoryConditionCount", { count: categories.length })
      : null,
    contentRuleCount
      ? t("ecommerce.affiliateCampaign.contentConditionCount", { count: contentRuleCount })
      : null,
    affiliateRuleCount
      ? t("ecommerce.affiliateCampaign.affiliateConditionCount", {
          count: affiliateRuleCount,
        })
      : null,
  ].filter((item): item is string => Boolean(item));
}

export function createDefaultDiscoveryRules(): GQL.AffiliateCampaignDiscoveryRulesInput {
  return {
    followerCount: { minimum: 1_000, maximum: null },
    audience: { ageRanges: [], genderDistribution: null },
    salesPerformance30d: { gmvRanges: [], unitsSoldRanges: [] },
    categories: [],
    contentPerformance30d: null,
    affiliatePerformance30d: null,
    marketSpecific: { languages: [], creatorLevels: [], categoryPros: [] },
  };
}

export function normalizeSuggestedDiscoveryRules(
  value:
    | GQL.AffiliateCampaignDiscoveryRules
    | GQL.AffiliateCampaignDiscoveryRulesInput
    | null
    | undefined,
): GQL.AffiliateCampaignDiscoveryRulesInput {
  const normalized = normalizeDiscoveryRules(value);
  return {
    ...normalized,
    affiliatePerformance30d: {
      ...normalized.affiliatePerformance30d,
      notInvitedLast90Days: false,
    },
  };
}

export function normalizeDiscoveryRules(
  value:
    | GQL.AffiliateCampaignDiscoveryRules
    | GQL.AffiliateCampaignDiscoveryRulesInput
    | null
    | undefined,
): GQL.AffiliateCampaignDiscoveryRulesInput {
  const fallback = createDefaultDiscoveryRules();
  return {
    keyword: value?.keyword ?? null,
    followerCount: {
      minimum: value?.followerCount?.minimum ?? null,
      maximum: value?.followerCount?.maximum ?? null,
    },
    audience: {
      ageRanges: [...(value?.audience?.ageRanges ?? [])],
      genderDistribution: value?.audience?.genderDistribution
        ? {
            gender: value.audience.genderDistribution.gender,
            minimumPercentage: value.audience.genderDistribution.minimumPercentage,
          }
        : null,
    },
    salesPerformance30d: {
      gmvRanges: [...(value?.salesPerformance30d?.gmvRanges ?? [])],
      unitsSoldRanges: [...(value?.salesPerformance30d?.unitsSoldRanges ?? [])],
    },
    categories: (value?.categories ?? []).map((category) => ({
      parentCategoryId: category.parentCategoryId,
      childCategoryIds: [...(category.childCategoryIds ?? [])],
    })),
    contentPerformance30d: value?.contentPerformance30d
      ? { ...value.contentPerformance30d }
      : fallback.contentPerformance30d,
    affiliatePerformance30d: value?.affiliatePerformance30d
      ? { ...value.affiliatePerformance30d }
      : fallback.affiliatePerformance30d,
    marketSpecific: {
      languages: [...(value?.marketSpecific?.languages ?? [])],
      creatorLevels: [...(value?.marketSpecific?.creatorLevels ?? [])],
      categoryPros: [...(value?.marketSpecific?.categoryPros ?? [])],
    },
  };
}

/**
 * What names a plan in the list: its keyword, or for a broad plan the scope it searches in.
 * Null when the plan has no phrase yet (still being generated).
 */
export function searchPlanTitle(
  plan: Pick<CampaignSearchPlanView, "phrase" | "searchMode" | "searchScope">,
  t: (key: string, options?: Record<string, unknown>) => string,
): string | null {
  if (plan.searchMode !== GQL.AffiliateCampaignSearchPlanMode.Broad) {
    return plan.phrase?.text ?? null;
  }
  const scope = plan.searchScope;
  const parts = [
    scope?.categoryPros.length
      ? t("ecommerce.affiliateCampaign.broadSearchScopeCategories", {
          categories: scope.categoryPros.map(marketplaceEnumLabel).join(", "),
        })
      : null,
    scope?.creatorLevels.length
      ? `${t("ecommerce.affiliateCampaign.creatorLevels")}: ${scope.creatorLevels
          .map(marketplaceEnumLabel)
          .join(", ")}`
      : null,
    followerRangeLabel(scope?.followerCount?.minimum, scope?.followerCount?.maximum, t),
  ].filter((part): part is string => part != null);
  return parts.length
    ? t("ecommerce.affiliateCampaign.broadSearchPlan", { scope: parts.join(" · ") })
    : t("ecommerce.affiliateCampaign.broadSearchPlanNoScope");
}

export function searchPlanStatusLabel(status: string, t: (key: string) => string): string {
  const key = status.toLowerCase();
  return t(`ecommerce.affiliateCampaign.searchPlanStatus.${key}`);
}

export function toggleValue<T extends string>(values: readonly T[], value: T): T[] {
  return values.includes(value) ? values.filter((item) => item !== value) : [...values, value];
}

export const MARKETPLACE_RANGE_PREFIX = /^(AGE_RANGE_|GMV_RANGE_|UNITS_SOLD_RANGE_)/;

export function marketplaceEnumLabel(value: string): string {
  // In a range enum the underscore is the gap between two bounds
  // ("AGE_RANGE_25_34"), so it reads as a dash; anywhere else it is a word break.
  const separator = MARKETPLACE_RANGE_PREFIX.test(value) ? "–" : " ";
  return value
    .replace(MARKETPLACE_RANGE_PREFIX, "")
    .replace(/_AND_ABOVE$/, "+")
    .replaceAll("_", separator)
    .toLowerCase()
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

/** Every strategy is named explicitly: a new one must not silently read as another. */
export function campaignStrategyLabel(
  strategy: GQL.AffiliateCampaignSelectionStrategy,
  t: (key: string) => string,
): string {
  switch (strategy) {
    case GQL.AffiliateCampaignSelectionStrategy.MarketplaceRules:
      return t("ecommerce.affiliateCampaign.strategyRuleTitle");
    case GQL.AffiliateCampaignSelectionStrategy.AiPreApproval:
      return t("ecommerce.affiliateCampaign.strategyMlTitle");
    case GQL.AffiliateCampaignSelectionStrategy.CreatorList:
      return t("ecommerce.affiliateCampaign.creatorList.strategyTitle");
    default:
      return assertNever(strategy);
  }
}

export function campaignRuleSummary(
  campaign: Pick<GQL.AffiliateCampaign, "selectionPolicy">,
  t: (key: string, options?: Record<string, unknown>) => string,
): string {
  const strategy = campaign.selectionPolicy.strategy;
  switch (strategy) {
    case GQL.AffiliateCampaignSelectionStrategy.AiPreApproval:
      return t("ecommerce.affiliateCampaign.preApprovalSummary");
    case GQL.AffiliateCampaignSelectionStrategy.MarketplaceRules:
      return t("ecommerce.affiliateCampaign.dynamicSearchPlanSummary");
    case GQL.AffiliateCampaignSelectionStrategy.CreatorList:
      return t("ecommerce.affiliateCampaign.creatorList.selectionSummary");
    default:
      return assertNever(strategy);
  }
}

export function assertNever(value: never): never {
  throw new Error(`Unhandled Campaign selection strategy: ${String(value)}`);
}

/**
 * The readiness line under the AI option. It says what the seller can do about
 * it and nothing about which artifact answered.
 */
export function campaignAiReadinessNote(
  readiness: GQL.AffiliateCampaignAiReadiness | null | undefined,
  loading: boolean,
  t: (key: string, options?: Record<string, unknown>) => string,
): string {
  if (loading || !readiness) return t("ecommerce.affiliateCampaign.strategyMlChecking");
  if (readiness.ready) return t("ecommerce.affiliateCampaign.strategyMlReady");
  return readiness.status === GQL.AffiliateCampaignAiReadinessStatus.TemporarilyUnavailable
    ? t("ecommerce.affiliateCampaign.strategyMlTemporarilyUnavailable")
    : t("ecommerce.affiliateCampaign.strategyMlNotConfigured");
}

/** "6 / 40 target": a count against its denominator, as one metric value. */
export function campaignRatioValue(value: number, denominator: number | null, unit: string): string {
  return `${formatNumber(value)} / ${denominator == null ? "—" : formatNumber(denominator)} ${unit}`;
}

export function campaignStatusTone(
  status: GQL.AffiliateCampaignStatus,
): "success" | "warning" | "neutral" {
  if (status === GQL.AffiliateCampaignStatus.Active) return "success";
  if (status === GQL.AffiliateCampaignStatus.Paused) return "warning";
  return "neutral";
}

export function campaignStatusLabel(status: GQL.AffiliateCampaignStatus, t: (key: string) => string) {
  return t(`ecommerce.affiliateCampaign.status.${status.toLowerCase()}`);
}

export function campaignShopDisplayName(
  shop: Pick<GQL.Shop, "alias" | "shopName"> | null | undefined,
  fallback: string,
): ShopDisplayLabel {
  // Only the two fields this helper documents are forwarded, so the resolver's
  // `platformShopId` link can never fire and the resolution order stays the one
  // callers already depend on.
  return shopDisplayLabel({ alias: shop?.alias, shopName: shop?.shopName }, fallback);
}

/**
 * The product a Campaign is searched and written around: the first it promotes.
 * Mirrors the backend, which reads the same position rather than a separate
 * field.
 */
export function campaignLeadProductId(campaign: Pick<GQL.AffiliateCampaign, "products">): string {
  return campaign.products?.[0]?.productId ?? "";
}

/**
 * The seller SKU carries brand, category, and variant text, so it is masked
 * alongside product names. The label and the `+n` overflow count are the
 * operator's own bearings and stay readable, which is why the SKU is
 * substituted here rather than the whole reference being blurred.
 */
export function campaignProductReference(
  campaign: Pick<GQL.AffiliateCampaign, "products" | "productSnapshot">,
  t: (key: string) => string,
  privacyMode: boolean,
): string {
  const sellerSkus = [
    ...new Set(
      (campaign.productSnapshot?.sellerSkus ?? [])
        .map((sellerSku) => sellerSku.trim())
        .filter(Boolean),
    ),
  ];
  if (sellerSkus.length === 0) {
    return `${t("ecommerce.affiliateCampaign.productIdLabel")} · ${campaignLeadProductId(campaign)}`;
  }
  const remaining = sellerSkus.length - 1;
  return `${t("ecommerce.affiliateCampaign.skuLabel")} · ${maskedIfSensitive(
    sellerSkus[0],
    true,
    privacyMode,
  )}${remaining > 0 ? ` +${remaining}` : ""}`;
}

export function isTerminalCampaignStatus(status: GQL.AffiliateCampaignStatus): boolean {
  return (
    status === GQL.AffiliateCampaignStatus.Archived ||
    status === GQL.AffiliateCampaignStatus.Completed
  );
}

export function campaignStateLabel(status: string, t: (key: string) => string) {
  return t(`ecommerce.affiliateCampaign.creatorState.${status.toLowerCase()}`);
}

export function eligibilityCategoryLabel(category: string, t: (key: string) => string) {
  return t(`ecommerce.affiliateCampaign.eligibilityCategory.${category.toLowerCase()}`);
}

export function eligibilityReasonLabel(reason: string, t: (key: string) => string) {
  return t(`ecommerce.affiliateCampaign.eligibilityReason.${reason.toLowerCase()}`);
}

export function campaignDecisionReasonLabel(
  reasonCodes: readonly string[] | null | undefined,
  rawReason: string | null | undefined,
  t: (key: string, options?: Record<string, unknown>) => string,
): string {
  const codes = new Set((reasonCodes ?? []).map((code) => code.trim().toUpperCase()));
  if (codes.has("PROVIDER_FILTER_MATCH") || codes.has("PROVIDER_ORDER")) {
    return t("ecommerce.affiliateCampaign.decisionReason.providerFilterMatch");
  }
  if (codes.has("PRE_APPROVAL_QUALIFIED")) {
    return t("ecommerce.affiliateCampaign.decisionReason.preApprovalQualified");
  }
  if (codes.has("PRE_APPROVAL_REJECTED")) {
    return t("ecommerce.affiliateCampaign.decisionReason.preApprovalRejected");
  }
  // Every remaining Pre-Approval code is a technical failure. The seller is
  // told the screening could not run, never which internal code said so.
  if ([...codes].some((code) => code.startsWith("PRE_APPROVAL_"))) {
    return t("ecommerce.affiliateCampaign.decisionReason.preApprovalUnavailable");
  }
  if (!rawReason?.trim()) return "—";
  return t("ecommerce.affiliateCampaign.decisionReason.recorded");
}

export const GENERIC_QUALIFIED_DECISION_CODES = new Set([
  "PROVIDER_FILTER_MATCH",
  "PROVIDER_ORDER",
  "PRE_APPROVAL_QUALIFIED",
]);

/**
 * The one human-readable line under the outreach pill. It explains why the
 * Creator was not (or not yet) reached; a plain "qualified" decision carries no
 * information beyond the pill itself, so it renders nothing.
 */
export function campaignOutreachReasonLabel(
  state: Pick<
    GQL.AffiliateCampaignCreatorState,
    | "status"
    | "outreachErrorCode"
    | "eligibilityReasonCode"
    | "decisionReason"
    | "decisionReasonCodes"
  >,
  waitingForTargetCollaborationQuota: boolean,
  t: (key: string, options?: Record<string, unknown>) => string,
): string | null {
  const { Failed, Scheduled } = GQL.AffiliateCampaignCreatorStateStatus;
  if (state.status === Failed) {
    const [failure] = campaignDeliveryFailureBreakdown(
      state.outreachErrorCode ? [{ code: state.outreachErrorCode, count: 1 }] : [],
      1,
    );
    return t(`ecommerce.affiliateCampaign.deliveryFailure.${failure.category}`);
  }
  if (state.status.startsWith("INELIGIBLE_") && state.eligibilityReasonCode) {
    return eligibilityReasonLabel(state.eligibilityReasonCode, t);
  }
  if (state.status === Scheduled && waitingForTargetCollaborationQuota) {
    return t("ecommerce.affiliateCampaign.targetCollaborationQuotaScheduled");
  }
  const codes = state.decisionReasonCodes.map((code) => code.trim().toUpperCase());
  if (codes.some((code) => GENERIC_QUALIFIED_DECISION_CODES.has(code))) return null;
  const label = campaignDecisionReasonLabel(codes, state.decisionReason, t);
  return label === "—" ? null : label;
}

export type CampaignCreatorResponseSummary = {
  kind: "replied" | "collaborating" | "awaiting" | "none";
  repliedAt: string | null;
  activeCollaborationCount: number;
  /** Agent- or staff-owned work still open on the Relationship. */
  pendingWorkCount: number;
};

/**
 * What the seller got back from the Creator, in priority order: a reply beats
 * an active collaboration, which beats a still-unanswered invitation.
 */
export function campaignCreatorResponseSummary(
  state: Pick<GQL.AffiliateCampaignCreatorState, "status" | "repliedAt"> & {
    creatorRelationship?: Pick<
      GQL.AffiliateCreatorRelationship,
      "activeAffiliateCollaborationIds" | "workSummary"
    > | null;
  },
): CampaignCreatorResponseSummary {
  const relationship = state.creatorRelationship ?? null;
  const activeCollaborationCount = relationship?.activeAffiliateCollaborationIds.length ?? 0;
  const pendingWorkCount =
    (relationship?.workSummary?.agentRequiredCount ?? 0) +
    (relationship?.workSummary?.staffRequiredCount ?? 0);
  const kind: CampaignCreatorResponseSummary["kind"] = state.repliedAt
    ? "replied"
    : activeCollaborationCount > 0
      ? "collaborating"
      : state.status === GQL.AffiliateCampaignCreatorStateStatus.ReachedOut
        ? "awaiting"
        : "none";
  return {
    kind,
    repliedAt: state.repliedAt ?? null,
    activeCollaborationCount,
    pendingWorkCount,
  };
}

export function campaignRuleMatchLabel(
  filterResult: GQL.AffiliateCampaignRuleFilterResult | null | undefined,
  t: (key: string) => string,
): string {
  if (filterResult === GQL.AffiliateCampaignRuleFilterResult.Passed) {
    return t("ecommerce.affiliateCampaign.ruleMatched");
  }
  if (filterResult === GQL.AffiliateCampaignRuleFilterResult.Failed) {
    return t("ecommerce.affiliateCampaign.ruleNotMatched");
  }
  return t("ecommerce.affiliateCampaign.ruleNotEvaluated");
}

export function campaignCreatorDetailItem(
  state: CampaignCreatorState,
): CreatorRelationshipDetailItem {
  const relationship = state.creatorRelationship ?? null;
  return {
    creatorId: state.creatorProfile?.id ?? state.creatorId,
    creatorProfile:
      (state.creatorProfile as GQL.AffiliateCreatorIdentity | null | undefined) ?? null,
    creatorRelation: (relationship as GQL.AffiliateCreatorRelationship | null | undefined) ?? null,
    shopState:
      (relationship?.shopStates.find((shopState) => shopState.shopId === state.shopId) as
        | GQL.AffiliateCreatorRelationshipShopState
        | undefined) ?? null,
    managementItem: null,
    workItems: [],
  };
}

export function campaignCreatorStatesViewState(input: {
  loading: boolean;
  hasError: boolean;
  itemCount: number;
}): "loading" | "error" | "empty" | "ready" {
  // A refetch or a next-page fetch keeps the rows already on screen; the
  // paging spinner lives in the table's own footer row, so the frame-level
  // "loading" state is reserved for a table that has nothing to show yet.
  if (input.loading) return input.itemCount > 0 ? "ready" : "loading";
  if (input.hasError) return "error";
  return input.itemCount > 0 ? "ready" : "empty";
}

export function isEnglishCampaignSearchPhrase(value: string): boolean {
  if (value.length < 2 || value.length > 80) return false;
  if (/[^\p{Script=Latin}\p{Mark}\p{Number}\s&'+,./()\-–—]/u.test(value)) {
    return false;
  }
  const words = value.match(/\p{Script=Latin}[\p{Script=Latin}\p{Mark}'’-]*/gu) ?? [];
  return words.length >= 2 && words.length <= 8;
}

/**
 * Backend failure → the reason the seller reads, as a full i18n key. Backend
 * codes come first; plain messages are matched for rules that have no code.
 * Rules the wizard can check itself are also checked before submitting; they
 * are listed here as well so a gap between the two still names its reason.
 * Order matters where one message contains another.
 */
export const CAMPAIGN_ERROR_MESSAGE_KEYS: ReadonlyArray<readonly [string, string]> = [
  [
    "AFFILIATE_CAMPAIGN_DAILY_CREATOR_OUTREACH_LIMIT_REQUIRED",
    "errors.dailyCreatorOutreachLimitRequired",
  ],
  [
    "AFFILIATE_CAMPAIGN_DAILY_CREATOR_OUTREACH_LIMIT_INVALID",
    "errors.dailyCreatorOutreachLimitInvalid",
  ],
  ["AFFILIATE_CAMPAIGN_MAINTENANCE", "errors.campaignMaintenance"],
  ["AFFILIATE_CAMPAIGN_QUALIFICATION_MODEL_NOT_READY", "errors.modelNotReady"],
  ["AFFILIATE_CAMPAIGN_MODEL_READINESS_RETRY", "errors.modelTemporarilyUnavailable"],
  ["AFFILIATE_CAMPAIGN_END_DAYS_INVALID", "endDaysInvalid"],
  ["AFFILIATE_CAMPAIGN_SELLER_CONTACT_EMAIL_INVALID", "sellerContactEmailInvalid"],
  ["AFFILIATE_CAMPAIGN_SELLER_CONTACT_WHATSAPP_INVALID", "sellerContactWhatsappInvalid"],
  ["CAMPAIGN_DRAFT_DELETE_ONLY", "errors.draftDeleteOnly"],
  ["CAMPAIGN_DRAFT_HAS_HISTORY", "errors.draftHasHistory"],
  ["CAMPAIGN_RECONFIGURATION_REQUIRED", "errors.reconfigurationRequired"],
  ["CAMPAIGN_SEARCH_PHRASES_REQUIRED", "invalidSearchPhrases"],
  ["CAMPAIGN_CREATOR_LIST_REQUIRED", "creatorList.errors.required"],
  ["CAMPAIGN_STRATEGY_NOT_ALLOWED", "errors.strategyNotAllowed"],
  ["CAMPAIGN_CREATOR_LIST_TOO_LARGE", "creatorList.errors.tooLarge"],
  ["CAMPAIGN_CREATOR_LIST_OVER_BD_LIMIT", "creatorList.errors.overBdLimit"],
  ["CAMPAIGN_CREATOR_LIST_USERNAME_INVALID", "creatorList.errors.usernameInvalid"],
  ["CAMPAIGN_CREATOR_LIST_NOT_ALLOWED", "creatorList.errors.notAllowed"],
  ["CAMPAIGN_CREATOR_SOURCE_IMMUTABLE", "creatorList.errors.sourceImmutable"],
  ["CAMPAIGN_AI_SUGGESTION_TIMEOUT", "errors.suggestionTimeout"],
  ["CAMPAIGN_AI_SUGGESTION_INVALID", "errors.suggestionInvalid"],
  ["CAMPAIGN_AI_SUGGESTION_FAILED", "errors.suggestionFailed"],
  ["CAMPAIGN_AI_TEMPLATE_INVALID", "errors.aiTemplatePlaceholderMissing"],
  ["CAMPAIGN_AI_CLOUD_QUOTA_EXHAUSTED", "errors.templateQuotaExhausted"],
  ["CAMPAIGN_COPY_REQUIRED", "errors.copyRequired"],
  ["CAMPAIGN_PRODUCT_NOT_ACTIVE", "errors.productNotActive"],
  ["CAMPAIGN_PRODUCT_SNAPSHOT_REQUIRED", "errors.productSnapshotRequired"],
  ["PRODUCT_SNAPSHOT_REF_INVALID", "errors.productSnapshotExpired"],
  ["CAMPAIGN_TEMPLATE_NOT_DISTINCT", "errors.templateNotDistinct"],
  // First message and its product name.
  ["messageProductName must contain at most", "messageProductNameTooLong"],
  ["messageProductName is required", "errors.messageProductNameRequired"],
  ["messageTemplateText is required", "templateRequired"],
  ["Campaign message template exceeds", "errors.templateTooLong"],
  ["Unsupported Campaign template variable", "errors.templateUnsupportedVariable"],
  ["Campaign message template cannot contain HTML", "errors.templateContainsHtml"],
  ["Campaign message template cannot contain URLs", "errors.templateContainsUrl"],
  // Collaboration invitation text (ADR-108).
  ["Collaboration invitation text exceeds 500 characters", "errors.invitationTextTooLong"],
  [
    "Collaboration invitation text cannot contain {{...}} placeholders",
    "errors.invitationTextContainsPlaceholder",
  ],
  ["Collaboration invitation text cannot contain HTML", "errors.invitationTextContainsHtml"],
  ["Collaboration invitation text cannot contain URLs", "errors.invitationTextContainsUrl"],
  // Targets and campaign fields.
  ["searchPlanGuidance exceeds", "searchPlanGuidanceTooLong"],
  ["dailyOutreachTarget must be an integer", "dailyTargetInvalid"],
  ["name is required", "errors.campaignNameInvalid"],
  ["name must be at most", "errors.campaignNameInvalid"],
  ["name cannot contain control characters", "errors.campaignNameInvalid"],
  // Products.
  ["A Campaign needs at least one product", "errors.productsInvalid"],
  ["A Campaign cannot promote the same product twice", "errors.productsInvalid"],
  ["must be between 1 and 80", "errors.productsInvalid"],
  ["Campaign product snapshot does not match", "errors.productSnapshotExpired"],
  ["product snapshot not found", "errors.productSnapshotExpired"],
  ["Provider returned a different product", "errors.productSnapshotExpired"],
  ["Campaign product has no usable SKU price", "errors.productPriceUnavailable"],
  ["Campaign product SKU prices use multiple currencies", "errors.productPriceUnavailable"],
  ["Campaign product currency is unavailable", "errors.productPriceUnavailable"],
  // Shop, Campaign and session state the Panel cannot know in advance.
  ["Campaign shop market is unavailable", "errors.shopMarketUnavailable"],
  ["Campaign timezone cannot be resolved", "errors.shopMarketUnavailable"],
  ["Invalid shop timezone", "errors.shopMarketUnavailable"],
  ["Invalid Campaign timezone", "errors.shopMarketUnavailable"],
  ["Owned shop not found", "errors.shopUnavailable"],
  ["Shop not found", "errors.shopUnavailable"],
  ["AffiliateCampaign not found", "errors.campaignNotFound"],
  ["Authentication required", "errors.authRequired"],
];

export function campaignErrorMessage(
  error: unknown,
  t: (key: string, options?: Record<string, unknown>) => string,
): string {
  const raw = error instanceof Error ? error.message : String(error);
  const match = CAMPAIGN_ERROR_MESSAGE_KEYS.find(([pattern]) => raw.includes(pattern));
  const key = `ecommerce.affiliateCampaign.${match ? match[1] : "errors.generic"}`;
  // The Backend names the rejected spreadsheet rows, or the list size against the seller's limit;
  // the person needs them to fix the file.
  if (match?.[0] === "CAMPAIGN_CREATOR_LIST_USERNAME_INVALID") {
    return t(key, { rows: creatorListInvalidRowsFromMessage(raw) });
  }
  if (match?.[0] === "CAMPAIGN_CREATOR_LIST_OVER_BD_LIMIT") {
    return t(key, creatorListOverBdLimitFromMessage(raw));
  }
  return t(key);
}

export function searchPlanGenerationErrorMessage(
  errorCode: string | null | undefined,
  t: (key: string) => string,
): string {
  if (errorCode?.includes("SEARCH_PLAN_GUIDANCE_HARD_CONSTRAINT_UNSUPPORTED")) {
    return t("ecommerce.affiliateCampaign.errors.searchPlanHardConstraintUnsupported");
  }
  if (errorCode?.includes("SEARCH_PLAN_GUIDANCE")) {
    return t("ecommerce.affiliateCampaign.errors.searchPlanHardConstraintRequired");
  }
  return t("ecommerce.affiliateCampaign.errors.generic");
}

export function campaignReadinessMessage(
  reasonCode: string | null | undefined,
  t: (key: string) => string,
): string {
  if (reasonCode === "MODEL_UPGRADING") {
    return t("ecommerce.affiliateCampaign.errors.modelNotReady");
  }
  if (reasonCode === "MARKETPLACE_RULE_UNSUPPORTED") {
    return t("ecommerce.affiliateCampaign.errors.providerRuleUnsupported");
  }
  if (reasonCode === "CREATOR_LIST_EMPTY") {
    return t("ecommerce.affiliateCampaign.creatorList.readinessListEmpty");
  }
  return t("ecommerce.affiliateCampaign.errors.reconfigurationRequired");
}

export const CAMPAIGN_DETAIL_POLL_INTERVAL_MS = 15_000;

export function campaignDetailPollingOptions(workspaceActive: boolean, campaignId: string) {
  return {
    pollInterval: workspaceActive && campaignId ? CAMPAIGN_DETAIL_POLL_INTERVAL_MS : 0,
    skipPollAttempt: () => document.visibilityState === "hidden",
  };
}

export function campaignTodayReachoutSupportingText(
  execution:
    | {
        counters: { sent: number };
        effectiveTarget?: number | null;
        nextTickAt?: string | null;
        underDeliveryReason?: string | null;
      }
    | null
    | undefined,
  dailyTarget: number,
  pacingMode: GQL.AffiliateCampaignOutreachPacingMode | null | undefined,
  t: (key: string, options?: Record<string, unknown>) => string,
  deliveryRetrying = false,
): string {
  const target = execution?.effectiveTarget ?? dailyTarget;
  if (execution && target > 0 && execution.counters.sent >= target) {
    return t("ecommerce.affiliateCampaign.pacing.dailyTargetReached");
  }
  // A failing send is not "waiting for the window": the reason banner explains it.
  if (deliveryRetrying) {
    return t("ecommerce.affiliateCampaign.deliveryRetryingHint");
  }
  if (execution?.nextTickAt) {
    return t("ecommerce.affiliateCampaign.nextSend", {
      time: formatDateTime(execution.nextTickAt),
    });
  }
  if (
    execution?.underDeliveryReason &&
    !(
      pacingMode === GQL.AffiliateCampaignOutreachPacingMode.Fast &&
      execution.underDeliveryReason === "OUTREACH_WINDOW_CLOSED"
    )
  ) {
    return campaignExecutionReasonLabel(execution.underDeliveryReason, t);
  }
  return t(
    pacingMode === GQL.AffiliateCampaignOutreachPacingMode.Fast
      ? "ecommerce.affiliateCampaign.pacing.apiPaced"
      : "ecommerce.affiliateCampaign.waitingForWindow",
  );
}

export function campaignExecutionReasonLabel(reason: string, t: (key: string) => string): string {
  if (reason === "INSUFFICIENT_QUALIFIED_CREATORS") {
    return t("ecommerce.affiliateCampaign.underDeliveryInsufficientCreators");
  }
  if (reason === "OUTREACH_WINDOW_CLOSED") {
    return t("ecommerce.affiliateCampaign.underDeliveryWindowClosed");
  }
  return t("ecommerce.affiliateCampaign.underDeliveryGeneric");
}

export function formatNumber(value: number) {
  return new Intl.NumberFormat().format(value);
}

export function formatProbability(value?: number | null) {
  return value == null
    ? "—"
    : new Intl.NumberFormat(undefined, {
        style: "percent",
        minimumFractionDigits: 1,
        maximumFractionDigits: 1,
      }).format(value);
}

export function campaignPreApprovalOutcomeLabel(
  preApproved: boolean | null | undefined,
  t: (key: string) => string,
): string {
  if (preApproved == null) {
    return t("ecommerce.affiliateCampaign.preApprovalUnavailable");
  }
  return preApproved
    ? t("ecommerce.affiliateCampaign.preApprovalPassed")
    : t("ecommerce.affiliateCampaign.preApprovalFailed");
}

export function formatDateTime(value: string) {
  return formatShortDateTime(value, panelI18n.language);
}

export function shortId(value: string) {
  return value.length > 14 ? `${value.slice(0, 7)}…${value.slice(-5)}` : value;
}

export function campaignOutreachDisposition(status: string): "reached" | "hold" | "not_reached" {
  if (
    status === GQL.AffiliateCampaignCreatorStateStatus.ReachedOut ||
    status === GQL.AffiliateCampaignCreatorStateStatus.Replied
  ) {
    return "reached";
  }
  if (
    status === GQL.AffiliateCampaignCreatorStateStatus.Disqualified ||
    status === GQL.AffiliateCampaignCreatorStateStatus.IneligibleProtected ||
    status === GQL.AffiliateCampaignCreatorStateStatus.IneligibleOutreachPolicy ||
    status === GQL.AffiliateCampaignCreatorStateStatus.IneligibleQualification ||
    status === GQL.AffiliateCampaignCreatorStateStatus.Ignored ||
    status === GQL.AffiliateCampaignCreatorStateStatus.Cancelled ||
    status === GQL.AffiliateCampaignCreatorStateStatus.Failed
  ) {
    return "not_reached";
  }
  return "hold";
}

type CampaignDeliveryFailureCategory =
  | "duplicateCollaboration"
  | "invalidCreator"
  | "providerNotAccepted"
  | "otherProviderRejection";

export function campaignDeliveryFailureBreakdown(
  reasons: ReadonlyArray<{ code: string; count: number }>,
  failedTotal: number,
): Array<{ category: CampaignDeliveryFailureCategory; count: number }> {
  const counts = new Map<CampaignDeliveryFailureCategory, number>();
  for (const reason of reasons) {
    const category: CampaignDeliveryFailureCategory =
      reason.code === "COLLABORATION_CREATOR_PRODUCT_CONFLICT"
        ? "duplicateCollaboration"
        : reason.code === "COLLABORATION_CREATOR_INVALID_OPEN_ID"
          ? "invalidCreator"
          : reason.code === "COLLABORATION_CREATOR_NOT_ACCEPTED"
            ? "providerNotAccepted"
            : "otherProviderRejection";
    counts.set(category, (counts.get(category) ?? 0) + reason.count);
  }
  const explained = [...counts.values()].reduce((sum, count) => sum + count, 0);
  if (failedTotal > explained) {
    counts.set(
      "otherProviderRejection",
      (counts.get("otherProviderRejection") ?? 0) + failedTotal - explained,
    );
  }
  return (
    [
      "duplicateCollaboration",
      "invalidCreator",
      "providerNotAccepted",
      "otherProviderRejection",
    ] as const
  )
    .map((category) => ({ category, count: counts.get(category) ?? 0 }))
    .filter(({ count }) => count > 0);
}
