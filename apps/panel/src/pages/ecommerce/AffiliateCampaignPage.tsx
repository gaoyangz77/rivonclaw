import { resolveWebMediaSrc } from "../../lib/tk-media-url.js";
import { LoadedListBackToTop } from "../../components/navigation/LoadedListBackToTop.js";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useLazyQuery, useMutation, useQuery } from "@apollo/client/react";
import { observer } from "mobx-react-lite";
import { useTranslation } from "react-i18next";
import panelI18n from "../../i18n/index.js";
import { formatShortDateTime } from "../../lib/format-datetime.js";
import { GQL } from "@rivonclaw/core";
import { useAffiliateAccess } from "../../hooks/useAffiliateAccess.js";
import { useAffiliateStaffDirectory } from "../../hooks/useAffiliateStaffDirectory.js";
import { affiliateAccessMaySearchCampaigns } from "../../lib/affiliate-access.js";
import { mergeAffiliateStaffDevelopers } from "../../lib/affiliate-staff-directory.js";
import {
  campaignCreatorLabel,
  campaignStrategyOffered,
  defaultCampaignStrategy,
} from "./affiliate-campaign-access.js";
import { useWorkspaceTab, useWorkspaceViewId } from "../../lib/workspace-tab-context.js";
import {
  CheckIcon,
  ChevronRightIcon,
  CloseIcon,
  CopyIcon,
  RefreshIcon,
  ShopIcon,
  UserPlusIcon,
} from "../../components/icons.js";
import { LoadingSpinner } from "../../components/LoadingSpinner.js";
import { ProductTableCell } from "../../components/ecommerce/ProductTableCell.js";
import { TkConfirmDialog as ConfirmDialog } from "../../components/design-system/index.js";
import { TkModal as Modal } from "../../components/design-system/index.js";
import { useToast } from "../../components/Toast.js";
import { filterBarLabels, paginationLabels, paginationSummary } from "../../lib/pattern-labels.js";
import {
  TkAlert,
  TkButton,
  TkCheckbox,
  TkChipSelect,
  TkChoiceSelect,
  TkCluster,
  TkEmptyState,
  TkFilterBar,
  TkIconButton,
  TkLoadingState,
  TkFormRow,
  TkFormStack,
  TkKeyValueList,
  TkMetric,
  TkModalBody,
  TkModalFooter,
  TkModalHeader,
  TkModalSteps,
  TkPagination,
  TkPanelFooter,
  TkStatGrid,
  TkField,
  TkInfoTip,
  TkInteractiveTableRow,
  TkBadge,
  TkPanel,
  TkPanelBody,
  TkPanelHeader,
  TkPrivate,
  TkTableFrame,
  TkText,
  TkTextArea,
  usePrivacyMode,
} from "../../components/design-system/index.js";
import {
  completeOnboardingMilestone,
  consumeOnboardingWizard,
  consumeOnboardingWizardStep,
  dismissModuleGuide,
  openOnboardingAssistant,
  resolveEffectiveMilestones,
  setDemoModeActive,
  setFirstRunModalDismissed,
  setLastCreatedCampaignId,
  setPendingReturnWizard,
  shouldShowModuleNuxBanner,
  syncRealShopPresence,
  useOnboardingState,
} from "../../lib/onboarding-state.js";
import { openPanelRoute } from "../../lib/open-route.js";
import { GuidedBackButton, GuidedFocus } from "../../components/onboarding/GuidedCoach.js";
import { useMyDeviceId } from "./hooks/useDeviceBinding.js";
import { hostSupports } from "../../host/index.js";
import { useEntityStore } from "../../store/EntityStoreProvider.js";
import {
  shopDisplayLabel,
  shopSelectSearchTerms,
  type ShopDisplayLabel,
} from "../../lib/shop-display.js";
import {
  CreatorRelationshipDetailModal,
  type CreatorRelationshipDetailItem,
} from "./AffiliateManagementPage.js";
import { AffiliateCampaignLowYieldNotice } from "./components/AffiliateCampaignLowYieldNotice.js";
import { AffiliateCampaignDraftCheck } from "./components/AffiliateCampaignDraftCheck.js";
import { AffiliateCampaignOutreachQuotaCard } from "./components/AffiliateCampaignOutreachQuotaCard.js";
import { AffiliateCampaignStallDiagnosis } from "./components/AffiliateCampaignStallDiagnosis.js";
import { hasStallProblem, weeklyQuotaHoldsBack } from "./affiliate-campaign-quota.js";
import { useAffiliateCampaignDraftCheck } from "./hooks/useAffiliateCampaignDraftCheck.js";
import { AffiliateMetricLabel } from "./components/AffiliateMetricLabel.js";
import { AffiliatePageFrame, AffiliatePageHeader } from "./components/AffiliateUi.js";
import {
  AffiliateCampaignGuidancePreview,
  AffiliateCampaignGuidanceSummary,
  AffiliateCampaignGuidanceToggle,
  AffiliateCampaignGuidanceUsage,
} from "./components/AffiliateCampaignGuidance.js";
import {
  guidancePreviewErrorKey,
  guidancePreviewInput,
  guidancePreviewKey,
  type GuidanceChecklistItemView,
  type GuidancePreviewErrorKey,
} from "./affiliate-campaign-guidance.js";
import {
  AffiliateCampaignCreatorListPanel,
  AffiliateCampaignCreatorListSection,
  AffiliateCampaignCreatorListToggle,
  type CreatorListProgress,
} from "./components/AffiliateCampaignCreatorList.js";
import {
  CREATOR_LIST_TEMPLATE_FILENAME,
  creatorListConfirmedCount,
  creatorListDraftAllowsContinue,
  creatorListInvalidRowsFromMessage,
  creatorListOverBdLimitFromMessage,
  creatorListUsernamesToWrite,
} from "./affiliate-campaign-creator-list.js";
import {
  CAMPAIGN_INVITATION_TEXT_MAX_CODE_POINTS,
  applyCampaignAiSuggestion,
  campaignAiButtonLabelKey,
  campaignInvitationTextIssue,
  campaignInvitationTextLength,
} from "./affiliate-campaign-invitation-text.js";
import { buildCreatorListTemplateWorkbook } from "./affiliate-campaign-creator-list-template.js";
import { downloadAffiliateCreatorWorkbook } from "./affiliate-creator-export.js";
import { useCreatorListDraft } from "./hooks/useCreatorListDraft.js";
import {
  defaultCampaignName,
  useCampaignNamingContext,
  useFollowedCampaignDefaultName,
} from "./hooks/useCampaignDefaultName.js";
import {
  CAMPAIGNS_PER_PAGE,
  CAMPAIGN_CREATOR_ADMIN_VALUE,
  CAMPAIGN_SORT_CHOICES,
  DEFAULT_CAMPAIGN_SORT_CHOICE,
  campaignPageInput,
  sellerContactDefaultEmail,
  type CampaignSortChoice,
} from "./affiliate-campaign-list-filters.js";
import {
  ALL_TIME_WORKBENCH_FILTER,
  affiliateWorkbenchTimeSelection,
  type AffiliateWorkbenchTimeFilter as CampaignTimeFilter,
} from "./affiliate-workbench-time-filter.js";
import { AffiliateWorkbenchTimeFilter } from "./components/AffiliateWorkbenchTimeFilter.js";
import "./components/AffiliateUi.css";
import {
  SUGGEST_AFFILIATE_CAMPAIGN_MESSAGE_TEMPLATE_MUTATION,
  AFFILIATE_BUSINESS_DEVELOPERS_QUERY,
  AFFILIATE_CAMPAIGNS_QUERY,
  AFFILIATE_CAMPAIGN_PAGE_QUERY,
  AFFILIATE_CAMPAIGN_PORTFOLIO_QUERY,
  AFFILIATE_CAMPAIGN_SELECTION_READINESS_QUERY,
  AFFILIATE_CAMPAIGN_AI_READINESS_QUERY,
  AFFILIATE_CAMPAIGN_CREATOR_STATES_QUERY,
  AFFILIATE_CAMPAIGN_SEARCH_PLAN_SUMMARIES_QUERY,
  AFFILIATE_CAMPAIGN_QUOTA_STATUS_QUERY,
  AFFILIATE_CAMPAIGN_SUMMARY_QUERY,
  AFFILIATE_CAMPAIGN_GUIDANCE_INTERPRETATION_QUERY,
  AFFILIATE_CAMPAIGN_CREATOR_LIST_SUMMARY_QUERY,
  PREVIEW_AFFILIATE_CAMPAIGN_GUIDANCE_INTERPRETATION_MUTATION,
  AFFILIATE_CAMPAIGN_SCREENING_BREAKDOWN_QUERY,
  AFFILIATE_CAMPAIGN_PRODUCT_SUMMARIES_QUERY,
  AFFILIATE_MARKETPLACE_RULE_CAPABILITIES_QUERY,
  DELETE_AFFILIATE_CAMPAIGN_DRAFT_MUTATION,
  DUPLICATE_AFFILIATE_CAMPAIGN_MUTATION,
  AFFILIATE_CAMPAIGN_PRODUCT_PREVIEW_QUERY,
  ACKNOWLEDGE_AFFILIATE_CAMPAIGN_LOW_YIELD_MUTATION,
  SET_AFFILIATE_CAMPAIGN_STATUS_MUTATION,
  RETRY_AFFILIATE_CAMPAIGN_SEARCH_PLAN_MUTATION,
  ECOMMERCE_SEARCH_PRODUCTS_QUERY,
  WRITE_AFFILIATE_CAMPAIGN_MUTATION,
} from "../../api/shops-queries.js";
import { MASKED_NAME_PLACEHOLDER } from "../../lib/privacy-placeholder.js";
import {
  AFFILIATE_CAMPAIGN_NAME_MAX_LENGTH,
  isAffiliateCampaignNameValid,
} from "./affiliate-campaign-name.js";
import {
  appendCursorPageBuffer,
  emptyCursorPageBuffer,
  replaceCursorPageBufferFirstPage,
} from "../../lib/cursor-page-buffer.js";

/** Text for a plain-`string` slot: the real value, or the placeholder while masked. */
function maskedIfSensitive(text: string, sensitive: boolean, privacyMode: boolean): string {
  return sensitive && privacyMode ? MASKED_NAME_PLACEHOLDER : text;
}

/**
 * One row of the offer. The first row is the product discovery searches on and
 * the message names, so its order in this list is meaningful.
 */
type CampaignProductForm = {
  productId: string;
  commissionRate: string;
  shopAdsCommissionRate: string;
};

type CampaignForm = {
  shopId: string;
  products: CampaignProductForm[];
  name: string;
  dailyTarget: string;
  endDays: string;
  isSampleApprovalExempt: boolean;
  sellerContactEmail: string;
  /** Optional; published with the email on every Target Collaboration. "" clears it. */
  sellerContactWhatsapp: string;
  minimumFollowers: string;
  maximumFollowers: string;
  refreshProductSnapshot: boolean;
  searchPlanGuidance: string;
  strategy: GQL.AffiliateCampaignSelectionStrategy;
  ageRanges: GQL.CreatorSearchFollowerAgeRange[];
  audienceGender: GQL.CreatorSearchFollowerGender | "";
  audienceGenderMinimum: string;
  gmvRanges: GQL.AffiliateMarketplaceGmvRange[];
  unitsSoldRanges: GQL.AffiliateMarketplaceUnitsSoldRange[];
  languages: string[];
  creatorLevels: string[];
  categoryPros: string[];
  categoryIds: string;
  averageVideoViews: string;
  averageShoppableVideoViews: string;
  averageEngagementRate: string;
  averageShoppableEngagementRate: string;
  averageLiveViewers: string;
  averageShoppableLiveViewers: string;
  averageCommissionRate: string;
  postRate: string;
  creatorAgencyStatus: string;
  fastGrowingOnly: boolean;
  notInvitedLast90Days: boolean;
  templateText: string;
  templateGuidance: string;
  templateSource: GQL.AffiliateCampaignMessageTemplateSource;
  messageProductName: string;
  /** Note on the TikTok collaboration invitation (ADR-108), sent in both first-touch modes. */
  collaborationInvitationText: string;
  /**
   * COLLABORATION_ONLY invites the Creator into the Target Collaboration
   * without sending the templated message. The template text is retained
   * either way so toggling the mode never loses the seller's draft.
   */
  firstTouchMode: GQL.AffiliateCampaignFirstTouchMode;
  /** ADR-121: a Creator-list Campaign may reach Creators on the protection list. */
  reachProtectedCreators: boolean;
  /** Only on a BD-created Creator list: skip Creators assigned to another BD. */
  excludeOtherBusinessDevelopersCreators: boolean;
  /** Search strategies only: on, every SearchPlan is a keyword plan; off, broad (keyword-less) plans may follow. */
  verticalCreatorsOnly: boolean;
  outreachPacingMode: GQL.AffiliateCampaignOutreachPacingMode;
};

export const emptyForm: CampaignForm = {
  shopId: "",
  products: [{ productId: "", commissionRate: "10", shopAdsCommissionRate: "5" }],
  name: "",
  dailyTarget: "100",
  endDays: "365",
  isSampleApprovalExempt: false,
  sellerContactEmail: "",
  sellerContactWhatsapp: "",
  minimumFollowers: "1000",
  maximumFollowers: "",
  refreshProductSnapshot: false,
  searchPlanGuidance: "",
  strategy: GQL.AffiliateCampaignSelectionStrategy.MarketplaceRules,
  ageRanges: [],
  audienceGender: "",
  audienceGenderMinimum: "",
  gmvRanges: [],
  unitsSoldRanges: [],
  languages: [],
  creatorLevels: [],
  categoryPros: [],
  categoryIds: "",
  averageVideoViews: "",
  averageShoppableVideoViews: "",
  averageEngagementRate: "",
  averageShoppableEngagementRate: "",
  averageLiveViewers: "",
  averageShoppableLiveViewers: "",
  averageCommissionRate: "",
  postRate: "",
  creatorAgencyStatus: "",
  fastGrowingOnly: false,
  notInvitedLast90Days: false,
  templateText: "",
  templateGuidance: "",
  templateSource: GQL.AffiliateCampaignMessageTemplateSource.UserAuthored,
  messageProductName: "",
  collaborationInvitationText: "",
  firstTouchMode: GQL.AffiliateCampaignFirstTouchMode.DirectMessage,
  reachProtectedCreators: false,
  excludeOtherBusinessDevelopersCreators: false,
  verticalCreatorsOnly: true,
  outreachPacingMode: GQL.AffiliateCampaignOutreachPacingMode.Uniform,
};

/**
 * Which pane of the search workspace is on screen. The Creator table is the
 * home view; the search-conditions list is a secondary pane used to narrow it.
 */
type CampaignSearchWorkspaceView = "creators" | "conditions";

const stateStatusOptions = Object.values(GQL.AffiliateCampaignCreatorStateStatus);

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

const eligibilityCategoryOptions = Object.values(GQL.AffiliateCampaignEligibilityCategory);
const eligibilityReasonOptions = [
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

type CampaignProductPreview =
  | GQL.AffiliateCampaignProductPreview
  | GQL.AffiliateCampaignProductSnapshot;

type CampaignCreatorProfile = Pick<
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

type CampaignCreatorPerformance = Pick<
  GQL.AffiliateCreatorPerformanceCurrent,
  "market" | "observedAt" | "sourceType" | "followerCount" | "categoryIds"
>;

type CampaignCreatorRelationship = Pick<
  GQL.AffiliateCreatorRelationship,
  | "id"
  | "shopStates"
  | "lastInboundAt"
  | "lastOutboundAt"
  | "activeAffiliateCollaborationIds"
  | "blocked"
  | "workSummary"
>;

type CampaignCreatorState = GQL.AffiliateCampaignCreatorState & {
  creatorProfile?: CampaignCreatorProfile | null;
  creatorPerformance?: CampaignCreatorPerformance | null;
  creatorRelationship?: CampaignCreatorRelationship | null;
};

type CampaignCreatorStatePage = {
  items: CampaignCreatorState[];
  nextCursor?: string | null;
};

type CampaignSearchPlanView = {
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

type CampaignSearchPlanSummaryView = {
  plan: CampaignSearchPlanView;
  duplicateCount: number;
  delivery: {
    submitted: number;
    sent: number;
    failed: number;
    failureReasons: Array<{ code: string; count: number }>;
  };
};

const CAMPAIGN_STATUS_FILTER_OPTIONS: GQL.AffiliateCampaignStatus[] = [
  GQL.AffiliateCampaignStatus.Active,
  GQL.AffiliateCampaignStatus.Paused,
  GQL.AffiliateCampaignStatus.Draft,
  GQL.AffiliateCampaignStatus.Completed,
  GQL.AffiliateCampaignStatus.Archived,
];
const CAMPAIGN_SORT_LABEL_KEYS: Record<CampaignSortChoice, string> = {
  UPDATED_DESC: "ecommerce.affiliateCampaign.sortUpdatedDesc",
  CREATED_DESC: "ecommerce.affiliateCampaign.sortCreatedDesc",
  CREATED_ASC: "ecommerce.affiliateCampaign.sortCreatedAsc",
};
const NO_CAMPAIGNS: GQL.AffiliateCampaign[] = [];
const NO_SELLER_CONTACT_DEFAULTS: GQL.AffiliateCampaignSellerContactDefault[] = [];
export const DEFAULT_CAMPAIGN_STATUS_FILTERS: GQL.AffiliateCampaignStatus[] = [
  GQL.AffiliateCampaignStatus.Active,
  GQL.AffiliateCampaignStatus.Paused,
  GQL.AffiliateCampaignStatus.Draft,
];

const CAMPAIGN_TEMPLATE_VARIABLES = new Set(["creator_name", "product_name", "shop_name"]);

export function unsupportedAffiliateCampaignTemplateVariables(value: string): string[] {
  const unsupported = new Set<string>();
  for (const match of value.matchAll(/\{\{\s*([^}]+)\s*\}\}/g)) {
    const variable = match[1]?.trim();
    if (variable && !CAMPAIGN_TEMPLATE_VARIABLES.has(variable)) unsupported.add(variable);
  }
  return [...unsupported];
}

export function affiliateCampaignAiTemplateMissingCreatorPlaceholder(value: string): boolean {
  return !value.includes("{{creator_name}}");
}

export function campaignSkipsDirectMessage(mode: GQL.AffiliateCampaignFirstTouchMode): boolean {
  return mode === GQL.AffiliateCampaignFirstTouchMode.CollaborationOnly;
}

/**
 * Whether the wizard's message step may advance. A direct-message Campaign
 * needs a template; a collaboration-only Campaign sends none, so an empty
 * template is fine. Unsupported variables in a retained template are checked
 * separately in both modes, mirroring Backend validation.
 */
export const CAMPAIGN_MESSAGE_TEMPLATE_MAX_LENGTH = 2000;

export type CampaignTemplateContentIssue =
  | "templateTooLong"
  | "templateContainsHtml"
  | "templateContainsUrl";

/**
 * Mirrors Backend `validateAffiliateCampaignMessageTemplate` for the rules the
 * editor does not already enforce. The textarea's maxLength stops typing, but
 * an AI draft is set programmatically and can exceed it. A retained template
 * is held to the same rules in invitation-only mode, as on the backend.
 */
export function campaignTemplateContentIssue(text: string): CampaignTemplateContentIssue | null {
  const trimmed = text.trim();
  if (!trimmed) return null;
  if (trimmed.length > CAMPAIGN_MESSAGE_TEMPLATE_MAX_LENGTH) return "templateTooLong";
  if (/<[a-z][\s\S]*>/i.test(trimmed)) return "templateContainsHtml";
  if (/\b(?:https?:\/\/|www\.)\S+/i.test(trimmed)) return "templateContainsUrl";
  return null;
}

export function campaignMessageStepValid(
  form: Pick<CampaignForm, "templateText" | "firstTouchMode">,
): boolean {
  if (campaignSkipsDirectMessage(form.firstTouchMode)) return true;
  return form.templateText.trim().length > 0;
}

export type CampaignTargetStepField =
  | "dailyTarget"
  | "endDays"
  | "sellerContactEmail"
  | "sellerContactWhatsapp"
  | "searchPlanGuidance";

export type CampaignTargetStepIssueCode =
  | "dailyTargetInvalid"
  | "endDaysInvalid"
  | "sellerContactEmailRequired"
  | "sellerContactEmailInvalid"
  | "sellerContactWhatsappInvalid"
  | "searchPlanGuidanceTooLong";

export type CampaignTargetStepIssue = {
  field: CampaignTargetStepField;
  code: CampaignTargetStepIssueCode;
};

export const CAMPAIGN_SEARCH_PLAN_GUIDANCE_MAX_LENGTH = 500;

function isWholeNumberInRange(value: string, min: number, max: number): boolean {
  if (!value.trim()) return false;
  const numeric = Number(value);
  return Number.isInteger(numeric) && numeric >= min && numeric <= max;
}

/**
 * Mirrors Backend `normalizeSellerContactEmail`: deliberately shallow, because
 * TikTok is the authority on which addresses it accepts. Expects a trimmed,
 * non-empty value.
 */
export function isPlausibleSellerContactEmail(value: string): boolean {
  return value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(value);
}

/**
 * The same shallow check the Backend applies to a seller WhatsApp number: phone characters only and
 * 6-20 digits. TikTok is the authority on the exact format, so nothing stricter is imposed here.
 */
export function isPlausibleSellerContactWhatsapp(value: string): boolean {
  const digits = value.replace(/\D/gu, "").length;
  return value.length <= 32 && /^[+\d\s()-]+$/u.test(value) && digits >= 6 && digits <= 20;
}

export type CampaignScopeStepField =
  | "shop"
  | "productId"
  | "ordinaryCommission"
  | "shopAdsCommission"
  | "name";

export type CampaignScopeStepIssueCode =
  | "shopRequired"
  | "productIdRequired"
  | "productIdDuplicate"
  | "ordinaryCommissionInvalid"
  | "shopAdsCommissionInvalid"
  | "leadProductNotFetched"
  | "nameInvalid";

export type CampaignScopeStepIssue = {
  field: CampaignScopeStepField;
  code: CampaignScopeStepIssueCode;
  /** The product row the issue belongs to; absent for the shop and the name. */
  productIndex?: number;
};

/**
 * Every reason the wizard's shop/product step cannot advance, in the order the
 * fields appear on the page (shop, each product row, name), so the first issue
 * is the first field the seller meets.
 */
export function campaignScopeStepIssues(
  form: Pick<CampaignForm, "shopId" | "products" | "name">,
  { leadProductFetched }: { leadProductFetched: boolean },
): CampaignScopeStepIssue[] {
  const issues: CampaignScopeStepIssue[] = [];
  if (!form.shopId) issues.push({ field: "shop", code: "shopRequired" });
  const seen = new Set<string>();
  form.products.forEach((product, productIndex) => {
    const productId = product.productId.trim();
    if (!productId) {
      issues.push({ field: "productId", code: "productIdRequired", productIndex });
    } else if (seen.has(productId)) {
      issues.push({ field: "productId", code: "productIdDuplicate", productIndex });
    } else {
      seen.add(productId);
      if (productIndex === 0 && !leadProductFetched) {
        issues.push({ field: "productId", code: "leadProductNotFetched", productIndex });
      }
    }
    if (!isAffiliateCampaignCommissionRateValid(product.commissionRate)) {
      issues.push({ field: "ordinaryCommission", code: "ordinaryCommissionInvalid", productIndex });
    }
    if (!isAffiliateCampaignCommissionRateValid(product.shopAdsCommissionRate)) {
      issues.push({ field: "shopAdsCommission", code: "shopAdsCommissionInvalid", productIndex });
    }
  });
  if (!isAffiliateCampaignNameValid(form.name)) issues.push({ field: "name", code: "nameInvalid" });
  return issues;
}

function scopeFieldKey(field: CampaignScopeStepField, productIndex?: number): string {
  return productIndex === undefined ? field : `${field}:${productIndex}`;
}

export const SCOPE_STEP_ISSUE_MESSAGE_KEYS: Record<CampaignScopeStepIssueCode, string> = {
  shopRequired: "ecommerce.affiliateCampaign.scopeIssue.shopRequired",
  productIdRequired: "ecommerce.affiliateCampaign.scopeIssue.productIdRequired",
  productIdDuplicate: "ecommerce.affiliateCampaign.scopeIssue.productIdDuplicate",
  ordinaryCommissionInvalid: "ecommerce.affiliateCampaign.scopeIssue.ordinaryCommissionInvalid",
  shopAdsCommissionInvalid: "ecommerce.affiliateCampaign.scopeIssue.shopAdsCommissionInvalid",
  leadProductNotFetched: "ecommerce.affiliateCampaign.scopeIssue.leadProductNotFetched",
  nameInvalid: "ecommerce.affiliateCampaign.scopeIssue.nameInvalid",
};

/** Seller words for a TikTok product status; an unlisted status is not shown. */
const PRODUCT_STATUS_LABEL_KEYS: Partial<Record<string, string>> = {
  [GQL.EcomProductStatus.Activate]: "ecommerce.affiliateCampaign.productStatus.activate",
  [GQL.EcomProductStatus.Draft]: "ecommerce.affiliateCampaign.productStatus.draft",
  [GQL.EcomProductStatus.Pending]: "ecommerce.affiliateCampaign.productStatus.pending",
  [GQL.EcomProductStatus.Failed]: "ecommerce.affiliateCampaign.productStatus.failed",
  [GQL.EcomProductStatus.SellerDeactivated]:
    "ecommerce.affiliateCampaign.productStatus.sellerDeactivated",
  [GQL.EcomProductStatus.PlatformDeactivated]:
    "ecommerce.affiliateCampaign.productStatus.platformDeactivated",
  [GQL.EcomProductStatus.Freeze]: "ecommerce.affiliateCampaign.productStatus.freeze",
  [GQL.EcomProductStatus.Deleted]: "ecommerce.affiliateCampaign.productStatus.deleted",
};

export function campaignProductStatusLabelKey(status: string | null | undefined): string | null {
  return (status && PRODUCT_STATUS_LABEL_KEYS[status]) || null;
}

/**
 * Every reason the wizard's targets step cannot advance, in field order, so
 * the first issue is the first field the seller meets on the page. Products
 * are not re-checked here: the shop/product step already blocks them.
 */
export function campaignTargetStepIssues(
  form: Pick<CampaignForm, CampaignTargetStepField>,
): CampaignTargetStepIssue[] {
  const issues: CampaignTargetStepIssue[] = [];
  if (!isWholeNumberInRange(form.dailyTarget, 1, Number.MAX_SAFE_INTEGER)) {
    issues.push({ field: "dailyTarget", code: "dailyTargetInvalid" });
  }
  if (!isWholeNumberInRange(form.endDays, 1, 730)) {
    issues.push({ field: "endDays", code: "endDaysInvalid" });
  }
  const email = form.sellerContactEmail.trim();
  if (!email) {
    issues.push({ field: "sellerContactEmail", code: "sellerContactEmailRequired" });
  } else if (!isPlausibleSellerContactEmail(email)) {
    issues.push({ field: "sellerContactEmail", code: "sellerContactEmailInvalid" });
  }
  const whatsapp = form.sellerContactWhatsapp.trim();
  if (whatsapp && !isPlausibleSellerContactWhatsapp(whatsapp)) {
    issues.push({ field: "sellerContactWhatsapp", code: "sellerContactWhatsappInvalid" });
  }
  if (form.searchPlanGuidance.length > CAMPAIGN_SEARCH_PLAN_GUIDANCE_MAX_LENGTH) {
    issues.push({ field: "searchPlanGuidance", code: "searchPlanGuidanceTooLong" });
  }
  return issues;
}

const TARGET_STEP_ISSUE_MESSAGE_KEYS: Record<CampaignTargetStepIssueCode, string> = {
  dailyTargetInvalid: "ecommerce.affiliateCampaign.dailyTargetInvalid",
  endDaysInvalid: "ecommerce.affiliateCampaign.endDaysInvalid",
  sellerContactEmailRequired: "ecommerce.affiliateCampaign.sellerContactEmailRequired",
  sellerContactEmailInvalid: "ecommerce.affiliateCampaign.sellerContactEmailInvalid",
  sellerContactWhatsappInvalid: "ecommerce.affiliateCampaign.sellerContactWhatsappInvalid",
  searchPlanGuidanceTooLong: "ecommerce.affiliateCampaign.searchPlanGuidanceTooLong",
};

export const GUIDED_STARTER_DAILY_TARGET = "30";
export const GUIDED_STARTER_END_DAYS = "30";

export function buildGuidedStarterDefaults({
  currentForm,
  offeredStrategies,
  aiReady,
  fallbackEmail = "",
}: {
  currentForm: CampaignForm;
  offeredStrategies: readonly GQL.AffiliateCampaignSelectionStrategy[];
  aiReady: boolean;
  fallbackEmail?: string;
}): CampaignForm {
  const nextStrategy =
    campaignStrategyOffered(
      offeredStrategies,
      GQL.AffiliateCampaignSelectionStrategy.AiPreApproval,
    ) && aiReady
      ? GQL.AffiliateCampaignSelectionStrategy.AiPreApproval
      : campaignStrategyOffered(
            offeredStrategies,
            GQL.AffiliateCampaignSelectionStrategy.MarketplaceRules,
          )
        ? GQL.AffiliateCampaignSelectionStrategy.MarketplaceRules
        : currentForm.strategy;
  const trimmedFallback = fallbackEmail.trim();
  const nextEmail =
    currentForm.sellerContactEmail.trim() === "" &&
    trimmedFallback !== "" &&
    isPlausibleSellerContactEmail(trimmedFallback)
      ? trimmedFallback
      : currentForm.sellerContactEmail;

  return {
    ...currentForm,
    dailyTarget: GUIDED_STARTER_DAILY_TARGET,
    endDays: GUIDED_STARTER_END_DAYS,
    strategy: nextStrategy,
    sellerContactEmail: nextEmail,
  };
}

export interface AffiliateShopPrerequisiteIssues {
  /** A fact about the shop, not a blocker: campaigns run with AI 达人 off (the person handles replies). */
  affiliateServiceDisabled: boolean;
  missingDailyOutreachLimit: boolean;
  /** True only when something prevents the campaign from being created: the missing daily limit. */
  blocksCampaign: boolean;
}

export function affiliateShopPrerequisiteIssues(
  shop:
    | {
        services?: {
          affiliateService?: {
            enabled?: boolean;
            campaignDailyCreatorOutreachLimit?: number | null;
          } | null;
        } | null;
      }
    | null
    | undefined,
): AffiliateShopPrerequisiteIssues {
  if (!shop) {
    return {
      affiliateServiceDisabled: false,
      missingDailyOutreachLimit: false,
      blocksCampaign: false,
    };
  }
  const affiliateServiceDisabled = !shop.services?.affiliateService?.enabled;
  const missingDailyOutreachLimit =
    !shop.services?.affiliateService?.campaignDailyCreatorOutreachLimit;
  return {
    affiliateServiceDisabled,
    missingDailyOutreachLimit,
    blocksCampaign: missingDailyOutreachLimit,
  };
}

export function guidedStepCopyKeys(step: number): { titleKey: string; bodyKey: string } {
  switch (step) {
    case 1:
      return {
        titleKey: "onboardingAffiliate.guidedStep1Title",
        bodyKey: "onboardingAffiliate.guidedStep1Body",
      };
    case 2:
      return {
        titleKey: "onboardingAffiliate.guidedStep2Title",
        bodyKey: "onboardingAffiliate.guidedStep2Body",
      };
    case 3:
      return {
        titleKey: "onboardingAffiliate.guidedStep3Title",
        bodyKey: "onboardingAffiliate.guidedStep3Body",
      };
    default:
      return {
        titleKey: "onboardingAffiliate.guidedStep4Title",
        bodyKey: "onboardingAffiliate.guidedStep4Body",
      };
  }
}

export const AffiliateCampaignPage = observer(function AffiliateCampaignPage() {
  const workspaceTab = useWorkspaceTab();
  const { t, i18n } = useTranslation();
  const { showToast } = useToast();
  const privacyMode = usePrivacyMode();
  // What this login may do with Campaigns (ADR-118). The search-only helpers below
  // are refused by the Backend for a BD, so they are never requested for one.
  const access = useAffiliateAccess();
  const searchCampaignsAllowed = affiliateAccessMaySearchCampaigns(access);
  const onboardingState = useOnboardingState();
  const entityStore = useEntityStore();
  const myDeviceId = useMyDeviceId();
  const autoOpenedEmptyShopRef = useRef(false);
  const autoFixedShopIdsRef = useRef<Set<string>>(new Set());
  const [wizardOpen, setWizardOpen] = useState(false);
  const [guidedMode, setGuidedMode] = useState(false);
  const [configuringPrereqs, setConfiguringPrereqs] = useState(false);
  const [enablingAffiliateAi, setEnablingAffiliateAi] = useState(false);
  const [enableAffiliateAiOnCreate, setEnableAffiliateAiOnCreate] = useState(true);
  const [prereqAutoFixFailed, setPrereqAutoFixFailed] = useState(false);
  const [wizardStep, setWizardStep] = useState(1);
  const [form, setForm] = useState<CampaignForm>(emptyForm);
  // Inline errors on the targets step appear only once the seller has tried
  // to continue; each one clears as soon as its field becomes valid.
  const [targetStepAttempted, setTargetStepAttempted] = useState(false);
  // The same for the shop/product step.
  const [scopeStepAttempted, setScopeStepAttempted] = useState(false);
  const scopeFieldRefs = useRef<Record<string, HTMLInputElement | null>>({});
  // Zero-size marker inside the scrolling wizard body; the body does not forward a ref.
  const wizardBodyAnchorRef = useRef<HTMLSpanElement | null>(null);
  // Once the seller types an email, choosing another shop must not replace it.
  const [sellerContactEmailEdited, setSellerContactEmailEdited] = useState(false);
  // ADR-120: a new Campaign's name follows the seller's default template until the seller types one.
  const [nameEdited, setNameEdited] = useState(false);
  const [restoringDefaultName, setRestoringDefaultName] = useState(false);
  const targetFieldRefs = useRef<
    Partial<Record<CampaignTargetStepField, HTMLInputElement | HTMLTextAreaElement | null>>
  >({});
  const messageProductNameRef = useRef<HTMLInputElement | null>(null);
  const invitationTextRef = useRef<HTMLTextAreaElement | null>(null);
  const [editingCampaignId, setEditingCampaignId] = useState("");
  // The campaign whose detail is open lives in the address, so a link opens it.
  const [linkedCampaignId, linkCampaign] = useWorkspaceViewId("campaign");
  const selectedCampaignId = linkedCampaignId ?? "";
  const setSelectedCampaignId = (id: string) => linkCampaign(id || null);
  const [selectedSearchPlanId, setSelectedSearchPlanId] = useState("");
  const [searchWorkspaceView, setSearchWorkspaceView] =
    useState<CampaignSearchWorkspaceView>("creators");
  const searchWorkspaceRef = useRef<HTMLDivElement | null>(null);
  // Creator-table pagination. The sentinel row lives inside the table's scroll
  // layer; the in-flight flag stops the observer and the manual button from
  // issuing a second `fetchMore` for the same cursor.
  const [loadMoreSentinel, setLoadMoreSentinel] = useState<HTMLTableRowElement | null>(null);
  const loadMoreCreatorStatesInFlightRef = useRef(false);
  const loadMoreCreatorStatesRef = useRef<() => Promise<void>>(async () => {});
  const [loadingMoreCreatorStates, setLoadingMoreCreatorStates] = useState(false);
  const loadMoreSearchPlansInFlightRef = useRef(false);
  const [loadingMoreSearchPlans, setLoadingMoreSearchPlans] = useState(false);
  const [messageTemplateOpen, setMessageTemplateOpen] = useState(false);
  const [invitationTextOpen, setInvitationTextOpen] = useState(false);
  const [guidanceChecklistOpen, setGuidanceChecklistOpen] = useState(false);
  const [creatorListOpen, setCreatorListOpen] = useState(false);
  // The file chosen in this wizard session, as plain rows; the stored list stays in the Backend.
  const creatorListFile = useCreatorListDraft();
  const [selectedCreatorDetail, setSelectedCreatorDetail] =
    useState<CreatorRelationshipDetailItem | null>(null);
  const [campaignPage, setCampaignPage] = useState(1);
  const [campaignStatusFilters, setCampaignStatusFilters] = useState<GQL.AffiliateCampaignStatus[]>(
    () => [...DEFAULT_CAMPAIGN_STATUS_FILTERS],
  );
  const [campaignStrategyFilter, setCampaignStrategyFilter] = useState<
    GQL.AffiliateCampaignSelectionStrategy | ""
  >("");
  const [campaignCreatorFilter, setCampaignCreatorFilter] = useState("");
  const [campaignTimeFilter, setCampaignTimeFilter] =
    useState<CampaignTimeFilter>(ALL_TIME_WORKBENCH_FILTER);
  const [campaignSortChoice, setCampaignSortChoice] = useState<CampaignSortChoice>(
    DEFAULT_CAMPAIGN_SORT_CHOICE,
  );
  const [stateStatuses, setStateStatuses] = useState<GQL.AffiliateCampaignCreatorStateStatus[]>([]);
  const [eligibilityCategories, setEligibilityCategories] = useState<
    GQL.AffiliateCampaignEligibilityCategory[]
  >([]);
  const [eligibilityReasons, setEligibilityReasons] = useState<string[]>([]);
  const [generatingTemplate, setGeneratingTemplate] = useState(false);
  // Keyed by product id so each row can show what it resolved to. The lead
  // product's entry is also what the backend freezes as the Campaign snapshot.
  const [productPreviews, setProductPreviews] = useState<Record<string, CampaignProductPreview>>(
    {},
  );
  const [fetchingProductId, setFetchingProductId] = useState("");
  const [pendingProductResolution, setPendingProductResolution] =
    useState<CampaignProductPreview | null>(null);
  const [confirmation, setConfirmation] = useState<
    | { kind: "delete-draft"; campaignId: string; campaignName: string }
    | { kind: "archive"; campaignId: string; campaignName: string }
    | null
  >(null);

  // The Backend filters, sorts and pages the list (`affiliateCampaignPage`); the page holds only
  // the rows on screen. A BD login is scoped by the Backend to its own Creator-list Campaigns and
  // refused any creator or strategy filter, so it sends neither.
  const businessDeveloperViewer = access.kind === GQL.AffiliateViewerKind.BusinessDeveloper;
  const staffViewer = access.kind === GQL.AffiliateViewerKind.Staff;
  // Resolved once per render, so the filter and the query variables read the same instants.
  const campaignTimeSelection = affiliateWorkbenchTimeSelection(campaignTimeFilter);
  const campaignPageQuery = useQuery<{ affiliateCampaignPage: GQL.AffiliateCampaignPage }>(
    AFFILIATE_CAMPAIGN_PAGE_QUERY,
    {
      variables: {
        input: campaignPageInput(
          {
            statuses: campaignStatusFilters,
            strategy: campaignStrategyFilter,
            creator: campaignCreatorFilter,
            createdTime: campaignTimeSelection,
            sort: campaignSortChoice,
          },
          campaignPage,
          { businessDeveloperViewer },
        ),
      },
      fetchPolicy: "cache-and-network",
    },
  );
  // Whole-portfolio facts, independent of the list's filters and page: the summary cards, the
  // "no campaigns yet" state and each shop's seller contact email default.
  const portfolioQuery = useQuery<{ affiliateCampaignPortfolio: GQL.AffiliateCampaignPortfolio }>(
    AFFILIATE_CAMPAIGN_PORTFOLIO_QUERY,
    { fetchPolicy: "cache-and-network" },
  );
  // The open and the edited Campaign are read by id, so a page or filter change never closes them.
  const selectedCampaignQuery = useQuery<{ affiliateCampaigns: GQL.AffiliateCampaign[] }>(
    AFFILIATE_CAMPAIGNS_QUERY,
    {
      variables: { input: { id: selectedCampaignId, limit: 1 } },
      skip: !selectedCampaignId,
      fetchPolicy: "cache-and-network",
    },
  );
  const editingCampaignQuery = useQuery<{ affiliateCampaigns: GQL.AffiliateCampaign[] }>(
    AFFILIATE_CAMPAIGNS_QUERY,
    {
      variables: { input: { id: editingCampaignId, limit: 1 } },
      skip: !editingCampaignId,
      fetchPolicy: "cache-and-network",
    },
  );
  // The BDs the "created by" filter can name: a supervisor reads the BD roster, a staff login the
  // directory it may use. A BD login has no such filter.
  const businessDevelopersQuery = useQuery<{
    affiliateBusinessDevelopers: GQL.AffiliateBusinessDeveloper[];
  }>(AFFILIATE_BUSINESS_DEVELOPERS_QUERY, {
    variables: { includeArchived: true },
    fetchPolicy: "cache-and-network",
    skip: businessDeveloperViewer || staffViewer,
  });
  const staffDirectory = useAffiliateStaffDirectory(access);
  const campaignPageData = campaignPageQuery.data?.affiliateCampaignPage;
  const visibleCampaigns = campaignPageData?.items ?? NO_CAMPAIGNS;
  const campaignTotalCount = campaignPageData?.totalCount ?? 0;
  const campaignPageCount = Math.max(1, Math.ceil(campaignTotalCount / CAMPAIGNS_PER_PAGE));
  const campaignPortfolio = portfolioQuery.data?.affiliateCampaignPortfolio;
  const campaignPortfolioTotal = campaignPortfolio?.totalCount ?? 0;
  const sellerContactDefaults = campaignPortfolio?.sellerContactDefaults ?? NO_SELLER_CONTACT_DEFAULTS;
  const selectedCampaign =
    visibleCampaigns.find((campaign) => campaign.id === selectedCampaignId) ??
    selectedCampaignQuery.data?.affiliateCampaigns.find(
      (campaign) => campaign.id === selectedCampaignId,
    ) ??
    null;
  const editingCampaign =
    visibleCampaigns.find((campaign) => campaign.id === editingCampaignId) ??
    editingCampaignQuery.data?.affiliateCampaigns.find(
      (campaign) => campaign.id === editingCampaignId,
    ) ??
    null;
  // The shop list lives in the entity store (one copy); read it on open unless startup just did.
  const shopsLoading = entityStore.shopListLoadedAt === null;
  useEffect(() => {
    entityStore.ensureShopsLoaded().catch((error: unknown) => {
      showToast(
        t("common.operationFailed", {
          message: error instanceof Error ? error.message : String(error),
        }),
        "error",
      );
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entityStore]);
  // Readiness is read once for the page, not per Campaign: the artifact is
  // resolved at user scope, so the answer is the same for every Campaign here.
  const aiReadinessQuery = useQuery<{
    affiliateCampaignAiReadiness: GQL.AffiliateCampaignAiReadiness;
  }>(AFFILIATE_CAMPAIGN_AI_READINESS_QUERY, {
    fetchPolicy: "cache-and-network",
    skip: !searchCampaignsAllowed,
  });
  const aiReadiness = aiReadinessQuery.data?.affiliateCampaignAiReadiness ?? null;
  const aiReadinessLoading = aiReadinessQuery.loading && !aiReadiness;
  const capabilitiesQuery = useQuery<{
    affiliateMarketplaceCreatorRuleCapabilities: GQL.AffiliateMarketplaceCreatorRuleCapabilities;
  }>(AFFILIATE_MARKETPLACE_RULE_CAPABILITIES_QUERY, {
    variables: { shopId: form.shopId },
    skip: !form.shopId || !searchCampaignsAllowed,
    fetchPolicy: "cache-and-network",
  });
  const summaryQuery = useQuery<{ affiliateCampaignSummary: GQL.AffiliateCampaignSummary }>(
    AFFILIATE_CAMPAIGN_SUMMARY_QUERY,
    {
      variables: { campaignId: selectedCampaignId },
      skip: !selectedCampaignId,
      ...campaignDetailPollingOptions(workspaceTab.active, selectedCampaignId),
    },
  );
  // ADR-162 §2: TikTok's weekly quota and the ranked "why not enough today" checks. Its own query,
  // so a failed quota read never takes the summary or the page down. The Backend keeps one TikTok
  // read per shop per 5 minutes, so polling beside the summary costs no extra Provider calls.
  const quotaStatusQuery = useQuery<{
    affiliateCampaignQuotaStatus: GQL.AffiliateCampaignQuotaStatus;
  }>(AFFILIATE_CAMPAIGN_QUOTA_STATUS_QUERY, {
    variables: { campaignId: selectedCampaignId },
    skip: !selectedCampaignId,
    ...campaignDetailPollingOptions(workspaceTab.active, selectedCampaignId),
  });
  const quotaStatus = quotaStatusQuery.data?.affiliateCampaignQuotaStatus ?? null;
  // Detail-only: the stored interpretation is not part of the list fragment.
  const guidanceInterpretationQuery = useQuery<{
    affiliateCampaigns: Array<
      Pick<GQL.AffiliateCampaign, "id"> & {
        guidanceInterpretation?: {
          checklist: GQL.AffiliateCampaignGuidanceChecklistItem[];
          restatement?: string | null;
        } | null;
      }
    >;
  }>(AFFILIATE_CAMPAIGN_GUIDANCE_INTERPRETATION_QUERY, {
    variables: { input: { id: selectedCampaignId, limit: 1 } },
    skip: !selectedCampaignId,
    fetchPolicy: "cache-and-network",
  });
  const selectedCampaignIsCreatorList =
    selectedCampaign?.selectionPolicy.strategy === GQL.AffiliateCampaignSelectionStrategy.CreatorList;
  // Detail-only (ADR-106): one aggregation per Campaign, so never part of the list query.
  const creatorListQuery = useQuery<{
    affiliateCampaigns: Array<
      Pick<GQL.AffiliateCampaign, "id"> & { creatorList?: CreatorListProgress | null }
    >;
  }>(AFFILIATE_CAMPAIGN_CREATOR_LIST_SUMMARY_QUERY, {
    variables: { input: { id: selectedCampaignId, limit: 1 } },
    skip: !selectedCampaignId || !selectedCampaignIsCreatorList,
    fetchPolicy: "cache-and-network",
    ...campaignDetailPollingOptions(workspaceTab.active, selectedCampaignId),
  });
  // The size of the list being edited, for the wizard; the edited Campaign need not be the open one.
  const editingCreatorListQuery = useQuery<{
    affiliateCampaigns: Array<
      Pick<GQL.AffiliateCampaign, "id"> & { creatorList?: CreatorListProgress | null }
    >;
  }>(AFFILIATE_CAMPAIGN_CREATOR_LIST_SUMMARY_QUERY, {
    variables: { input: { id: editingCampaignId, limit: 1 } },
    skip:
      !wizardOpen ||
      !editingCampaignId ||
      form.strategy !== GQL.AffiliateCampaignSelectionStrategy.CreatorList,
    fetchPolicy: "cache-and-network",
  });
  const screeningQuery = useQuery<{
    affiliateCampaignScreeningBreakdown: GQL.AffiliateCampaignScreeningBreakdown;
  }>(AFFILIATE_CAMPAIGN_SCREENING_BREAKDOWN_QUERY, {
    variables: { campaignId: selectedCampaignId },
    skip: !selectedCampaignId,
    ...campaignDetailPollingOptions(workspaceTab.active, selectedCampaignId),
  });
  // Campaign-wide by default; a selected search plan narrows the same query.
  const creatorStatesQuery = useQuery<{
    affiliateCampaignCreatorStates: CampaignCreatorStatePage;
  }>(AFFILIATE_CAMPAIGN_CREATOR_STATES_QUERY, {
    variables: {
      input: {
        campaignId: selectedCampaignId,
        limit: 50,
        ...(selectedSearchPlanId ? { searchPlanId: selectedSearchPlanId } : {}),
        ...(stateStatuses.length ? { statuses: stateStatuses } : {}),
        ...(eligibilityCategories.length ? { eligibilityCategories } : {}),
        ...(eligibilityReasons.length ? { reasonCodes: eligibilityReasons } : {}),
      },
    },
    skip: !selectedCampaignId,
    ...campaignDetailPollingOptions(workspaceTab.active, selectedCampaignId),
  });
  const selectionReadinessQuery = useQuery<{
    affiliateCampaignSelectionReadiness: GQL.AffiliateCampaignSelectionReadiness;
  }>(AFFILIATE_CAMPAIGN_SELECTION_READINESS_QUERY, {
    variables: { campaignId: selectedCampaignId },
    skip: !selectedCampaignId,
    ...campaignDetailPollingOptions(workspaceTab.active, selectedCampaignId),
  });
  const searchPlansQuery = useQuery<{
    affiliateCampaignSearchPlanSummaries: {
      items: CampaignSearchPlanSummaryView[];
      nextCursor?: string | null;
    };
  }>(AFFILIATE_CAMPAIGN_SEARCH_PLAN_SUMMARIES_QUERY, {
    variables: { input: { campaignId: selectedCampaignId, limit: 20 } },
    skip: !selectedCampaignId || !searchCampaignsAllowed,
    ...campaignDetailPollingOptions(workspaceTab.active, selectedCampaignId),
  });
  const searchPlanPageQueryKey = selectedCampaignId;
  const [searchPlanPageBuffer, setSearchPlanPageBuffer] = useState(() =>
    emptyCursorPageBuffer<CampaignSearchPlanSummaryView>(searchPlanPageQueryKey),
  );
  const firstSearchPlanPage = searchPlansQuery.data?.affiliateCampaignSearchPlanSummaries;
  const activeSearchPlanPageBuffer =
    searchPlanPageBuffer.queryKey === searchPlanPageQueryKey
      ? searchPlanPageBuffer
      : emptyCursorPageBuffer<CampaignSearchPlanSummaryView>(searchPlanPageQueryKey);
  useEffect(() => {
    if (!firstSearchPlanPage) return;
    setSearchPlanPageBuffer((current) =>
      replaceCursorPageBufferFirstPage(
        current,
        searchPlanPageQueryKey,
        firstSearchPlanPage,
        (summary) => summary.plan.id,
      ),
    );
  }, [firstSearchPlanPage, searchPlanPageQueryKey]);
  const creatorStatePageQueryKey = JSON.stringify([
    selectedCampaignId,
    selectedSearchPlanId,
    stateStatuses,
    eligibilityCategories,
    eligibilityReasons,
  ]);
  const [creatorStatePageBuffer, setCreatorStatePageBuffer] = useState(() =>
    emptyCursorPageBuffer<CampaignCreatorState>(creatorStatePageQueryKey),
  );
  const activeCreatorStatePageBuffer =
    creatorStatePageBuffer.queryKey === creatorStatePageQueryKey
      ? creatorStatePageBuffer
      : emptyCursorPageBuffer<CampaignCreatorState>(creatorStatePageQueryKey);
  const firstCreatorStatePage = creatorStatesQuery.data?.affiliateCampaignCreatorStates;
  useEffect(() => {
    if (!firstCreatorStatePage) return;
    setCreatorStatePageBuffer((current) =>
      replaceCursorPageBufferFirstPage(
        current,
        creatorStatePageQueryKey,
        firstCreatorStatePage,
        (state) => state.id,
      ),
    );
  }, [firstCreatorStatePage, creatorStatePageQueryKey]);
  const creatorStatesViewState = campaignCreatorStatesViewState({
    loading: creatorStatesQuery.loading,
    hasError: Boolean(creatorStatesQuery.error),
    itemCount: activeCreatorStatePageBuffer.items.length,
  });

  const [writeCampaign, writeCampaignState] = useMutation<
    { writeAffiliateCampaign: GQL.AffiliateCampaign },
    { input: GQL.WriteAffiliateCampaignInput }
  >(WRITE_AFFILIATE_CAMPAIGN_MUTATION);
  const [setCampaignStatus, statusMutationState] = useMutation<
    { setAffiliateCampaignStatus: GQL.AffiliateCampaign },
    { input: GQL.SetAffiliateCampaignStatusInput }
  >(SET_AFFILIATE_CAMPAIGN_STATUS_MUTATION);
  const [resolveProduct, resolveProductState] = useLazyQuery<
    { affiliateCampaignProductPreview: GQL.AffiliateCampaignProductPreview },
    { input: GQL.ResolveAffiliateCampaignProductInput }
  >(AFFILIATE_CAMPAIGN_PRODUCT_PREVIEW_QUERY);
  const shopProductsQuery = useQuery<
    {
      ecommerceSearchProducts: Array<{
        productId: string;
        title: string;
        coverImage?: string | null;
        status?: string | null;
        priceMin?: string | null;
        priceMax?: string | null;
      }>;
    },
    { shopId: string; limit: number }
  >(ECOMMERCE_SEARCH_PRODUCTS_QUERY, {
    variables: { shopId: form.shopId, limit: 12 },
    skip: !wizardOpen || !form.shopId,
    fetchPolicy: "cache-first",
  });
  const shopProducts = shopProductsQuery.data?.ecommerceSearchProducts ?? [];
  const [acknowledgeLowYield, acknowledgeLowYieldState] = useMutation<
    { acknowledgeAffiliateCampaignLowYield: GQL.AffiliateCampaign },
    { input: GQL.AcknowledgeAffiliateCampaignLowYieldInput }
  >(ACKNOWLEDGE_AFFILIATE_CAMPAIGN_LOW_YIELD_MUTATION);
  const [duplicateCampaign, duplicateCampaignState] = useMutation<
    { duplicateAffiliateCampaign: GQL.AffiliateCampaign },
    { input: GQL.DuplicateAffiliateCampaignInput }
  >(DUPLICATE_AFFILIATE_CAMPAIGN_MUTATION);
  const fetchCampaignNamingContext = useCampaignNamingContext();
  const [deleteDraft, deleteDraftState] = useMutation<
    { deleteAffiliateCampaignDraft: boolean },
    { input: GQL.DeleteAffiliateCampaignDraftInput }
  >(DELETE_AFFILIATE_CAMPAIGN_DRAFT_MUTATION);
  const [suggestMessageTemplate] = useMutation<
    { suggestAffiliateCampaignMessageTemplate: GQL.AffiliateCampaignMessageTemplateSuggestion },
    { input: GQL.SuggestAffiliateCampaignMessageTemplateInput }
  >(SUGGEST_AFFILIATE_CAMPAIGN_MESSAGE_TEMPLATE_MUTATION);
  const [retrySearchPlan, retrySearchPlanState] = useMutation(
    RETRY_AFFILIATE_CAMPAIGN_SEARCH_PLAN_MUTATION,
  );
  const [previewGuidance] = useMutation<
    { previewAffiliateCampaignGuidanceInterpretation: GQL.AffiliateCampaignGuidanceInterpretation },
    { input: GQL.PreviewAffiliateCampaignGuidanceInterpretationInput }
  >(PREVIEW_AFFILIATE_CAMPAIGN_GUIDANCE_INTERPRETATION_MUTATION);
  // Plain DTO, copied out of the response: never an MST node, safe to keep here.
  // `forKey` names the shop, locale and guidance it answers, so editing the text
  // marks the checklist stale instead of letting it describe text that changed.
  const [guidancePreview, setGuidancePreview] = useState<GuidancePreviewState | null>(null);
  // Counts requests so a slow answer for an earlier shop/guidance/locale cannot
  // overwrite the answer for the current one.
  const guidancePreviewSequence = useRef(0);
  const guidanceExplanationLocale = normalizeCampaignExplanationLocale(
    i18n.resolvedLanguage ?? i18n.language,
  );
  const formIsCreatorList = form.strategy === GQL.AffiliateCampaignSelectionStrategy.CreatorList;
  // The Backend forbids switching to or from a Creator list after creation (ADR-106).
  const strategyLockedToCreatorList = Boolean(editingCampaignId) && formIsCreatorList;
  const strategyLockedToSearch = Boolean(editingCampaignId) && !formIsCreatorList;
  // A Creator-list Campaign has no search direction, so there is nothing to interpret.
  const currentGuidancePreviewInput = formIsCreatorList
    ? null
    : guidancePreviewInput({
        shopId: form.shopId,
        searchPlanGuidance: form.searchPlanGuidance,
        searchPlanExplanationLocale: guidanceExplanationLocale,
      });
  const currentGuidancePreviewKey = currentGuidancePreviewInput
    ? guidancePreviewKey(currentGuidancePreviewInput)
    : null;
  const guidancePreviewIsCurrent =
    guidancePreview !== null && guidancePreview.forKey === currentGuidancePreviewKey;
  const resetGuidancePreview = () => {
    guidancePreviewSequence.current += 1;
    setGuidancePreview(null);
  };
  // Interprets the guidance as written right now. A cache hit for text that was
  // already interpreted (an unchanged Campaign being edited) costs no model call.
  const requestGuidancePreview = () => {
    const input = currentGuidancePreviewInput;
    if (!input) return;
    const forKey = guidancePreviewKey(input);
    const sequence = ++guidancePreviewSequence.current;
    setGuidancePreview({ status: "loading", forKey });
    previewGuidance({ variables: { input } })
      .then((result) => {
        if (sequence !== guidancePreviewSequence.current) return;
        const interpretation = result.data?.previewAffiliateCampaignGuidanceInterpretation;
        setGuidancePreview(
          interpretation
            ? {
                status: "ready",
                forKey,
                interpretationId: interpretation.id,
                checklist: guidanceChecklistView(interpretation.checklist),
                restatement: interpretation.restatement ?? null,
              }
            : { status: "error", forKey, errorKey: "generic" },
        );
      })
      .catch((error: unknown) => {
        if (sequence !== guidancePreviewSequence.current) return;
        setGuidancePreview({ status: "error", forKey, errorKey: guidancePreviewErrorKey(error) });
      });
  };
  /** Shows the checklist on arriving at the target step when guidance is already written. */
  const ensureGuidancePreview = () => {
    if (currentGuidancePreviewInput && !guidancePreviewIsCurrent) requestGuidancePreview();
  };

  // Whether the Campaign in the wizard belongs to a BD: an edit asks the stored Campaign, a new one
  // the signed-in login. Only such a Creator list can exclude Creators assigned to other BDs.
  const formCampaignIsBdCreated = editingCampaignId
    ? Boolean(editingCampaign?.createdByBusinessDeveloperId)
    : access.kind === GQL.AffiliateViewerKind.BusinessDeveloper;
  const formExcludesOtherBdCreators =
    formIsCreatorList && formCampaignIsBdCreated && form.excludeOtherBusinessDevelopersCreators;
  const selectedCampaignProductRefs =
    selectedCampaign?.products.map((product) => ({
      shopId: selectedCampaign.shopId,
      productId: product.productId,
    })) ?? [];
  const { data: selectedCampaignProductData } = useQuery<
    { affiliateCampaignProductSummaries: GQL.AffiliateRelationshipProductSummary[] },
    { input: GQL.AffiliateProductSummaryBatchInput }
  >(AFFILIATE_CAMPAIGN_PRODUCT_SUMMARIES_QUERY, {
    variables: { input: { refs: selectedCampaignProductRefs } },
    skip: selectedCampaignProductRefs.length === 0,
    fetchPolicy: "cache-first",
  });
  const selectedCampaignProductSummaries =
    selectedCampaignProductData?.affiliateCampaignProductSummaries ?? [];
  const summary = summaryQuery.data?.affiliateCampaignSummary;
  const latestExecution = summary?.latestExecution;
  const targetCollaborationQuota = summary?.targetCollaborationCreateQuota;
  const deliveryRetryReasons = summary?.deliveryRetryReasons ?? [];
  const shops = (entityStore.shops ?? []).filter(
    (shop) =>
      shop.platform === GQL.ShopPlatform.TiktokShop &&
      shop.authStatus === GQL.ShopAuthStatus.Authorized,
  );
  const isOwner = entityStore?.currentUser?.isOwner ?? true;
  const hasRealCampaigns = campaignPortfolioTotal > 0;
  const effectiveMilestones = resolveEffectiveMilestones(onboardingState, {
    shopCount: shops.length,
    hasAnyCsEnabled: (entityStore?.shops ?? []).some((shop) =>
      Boolean((shop as { services?: GQL.Shop["services"] }).services?.customerService?.enabled),
    ),
    hasAnyAffiliateCampaign: hasRealCampaigns,
  });
  const allCoreOnboardingDone =
    effectiveMilestones.shopConnectedAndDiagnosed &&
    effectiveMilestones.affiliateQuickstartDone &&
    effectiveMilestones.csQuickstartDone;
  const showAffiliateNuxBanner = shouldShowModuleNuxBanner(onboardingState, {
    moduleKey: "affiliate",
    isOwner,
    allCoreDone: allCoreOnboardingDone,
    alreadyConfigured: hasRealCampaigns || effectiveMilestones.affiliateQuickstartDone,
  });

  useEffect(() => {
    if (
      isOwner &&
      !portfolioQuery.loading &&
      hasRealCampaigns &&
      !onboardingState.milestones.affiliateQuickstartDone
    ) {
      completeOnboardingMilestone("affiliateQuickstartDone");
    }
  }, [
    portfolioQuery.loading,
    hasRealCampaigns,
    isOwner,
    onboardingState.milestones.affiliateQuickstartDone,
  ]);

  useEffect(() => {
    if (!shopsLoading && shops.length > 0) {
      syncRealShopPresence(true);
    }
  }, [shops.length, shopsLoading]);

  const selectedShop = shops.find((shop) => shop.id === form.shopId);
  const selectedShopPrereqIssues = affiliateShopPrerequisiteIssues(selectedShop);
  const selectedShopModel = ((entityStore?.shops ?? []).find(
    (model) => model.id === selectedShop?.id,
  ) ?? null) as
    | ((typeof entityStore.shops)[number] & {
        enableAffiliateServiceOnBackend?: () => Promise<unknown>;
      })
    | null;
  let supportsDesktopBridge = true;
  try {
    supportsDesktopBridge = hostSupports("csBridge");
  } catch {
    supportsDesktopBridge = true;
  }
  const canAutoFixShopPrereqs = Boolean(
    selectedShop &&
    selectedShopPrereqIssues.missingDailyOutreachLimit &&
    typeof selectedShopModel?.update === "function",
  );
  const canEnableAffiliateAi = Boolean(
    selectedShop &&
    (typeof selectedShopModel?.setAffiliateServiceEnabled === "function" ||
      typeof selectedShopModel?.enableAffiliateServiceOnBackend === "function"),
  );
  const showAffiliateAiOffNotice = Boolean(
    selectedShop && selectedShopPrereqIssues.affiliateServiceDisabled,
  );
  const selectedCampaignShop = shops.find((shop) => shop.id === selectedCampaign?.shopId);
  const selectedCampaignShopLabel = campaignShopDisplayName(
    selectedCampaignShop,
    selectedCampaign?.shopId ?? "",
  );
  const capabilities = capabilitiesQuery.data?.affiliateMarketplaceCreatorRuleCapabilities;
  const selectedCampaignInterpretationNode =
    guidanceInterpretationQuery.data?.affiliateCampaigns.find(
      (campaign) => campaign.id === selectedCampaignId,
    )?.guidanceInterpretation;
  const selectedCampaignInterpretation = selectedCampaignInterpretationNode
    ? {
        checklist: guidanceChecklistView(selectedCampaignInterpretationNode.checklist),
        restatement: selectedCampaignInterpretationNode.restatement ?? null,
      }
    : null;
  // Editing the guidance bumps the Campaign's config revision; the stored
  // interpretation is for the old text, so read it again.
  const refetchGuidanceInterpretation = guidanceInterpretationQuery.refetch;
  const guidanceRevisionRef = useRef<string | null>(null);
  const guidanceRevisionKey = selectedCampaign
    ? `${selectedCampaign.id}:${selectedCampaign.configRevision}`
    : null;
  useEffect(() => {
    const previous = guidanceRevisionRef.current;
    guidanceRevisionRef.current = guidanceRevisionKey;
    if (previous === null || guidanceRevisionKey === null) return;
    if (previous.split(":")[0] !== guidanceRevisionKey.split(":")[0]) return;
    if (previous !== guidanceRevisionKey) void refetchGuidanceInterpretation();
  }, [guidanceRevisionKey, refetchGuidanceInterpretation]);
  const selectionReadiness = selectionReadinessQuery.data?.affiliateCampaignSelectionReadiness;
  const selectedCreatorListProgress = selectedCampaignIsCreatorList
    ? (creatorListQuery.data?.affiliateCampaigns.find(
        (campaign) => campaign.id === selectedCampaignId,
      )?.creatorList ?? null)
    : null;
  const editingCreatorListTotal =
    formIsCreatorList && editingCampaignId
      ? (editingCreatorListQuery.data?.affiliateCampaigns.find(
          (campaign) => campaign.id === editingCampaignId,
        )?.creatorList?.total ?? null)
      : null;
  // ADR-162 §3: the AI check on the last step. It waits for the creator-requirements
  // interpretation of the current text (its creator-level and follower rules are part of what the
  // check reads) instead of asking once without it and again when it arrives.
  const guidanceSettled =
    currentGuidancePreviewInput === null ||
    (guidancePreviewIsCurrent && guidancePreview?.status !== "loading");
  const draftCheck = useAffiliateCampaignDraftCheck({
    active: wizardOpen,
    enabled: wizardStep === 4 && guidanceSettled,
    fields: {
      dailyTarget: form.dailyTarget,
      endDays: form.endDays,
      strategy: form.strategy,
      verticalCreatorsOnly: form.verticalCreatorsOnly,
      outreachPacingMode: form.outreachPacingMode,
    },
    context: {
      shopId: form.shopId,
      campaignId: editingCampaignId || null,
      guidanceInterpretationId:
        guidancePreviewIsCurrent && guidancePreview?.status === "ready"
          ? guidancePreview.interpretationId
          : null,
      creatorListSize: formIsCreatorList
        ? creatorListConfirmedCount(creatorListFile.draft, editingCreatorListTotal)
        : null,
      uiLocale: guidanceExplanationLocale as GQL.AffiliateCampaignSearchPlanExplanationLocale,
    },
    applyPatch: (patch) => setForm((current) => ({ ...current, ...patch })),
  });
  // Reaching the last step any other way than through the steps (a wizard opened straight on it)
  // still gets the interpretation the check waits for.
  useEffect(() => {
    if (wizardOpen && wizardStep === 4) ensureGuidancePreview();
  });
  // "修改搜索方向说明" on the last step: back to the step with the field, then focus it once it exists.
  const focusGuidanceAfterStepChange = useRef(false);
  useEffect(() => {
    if (wizardStep !== 2 || !focusGuidanceAfterStepChange.current) return;
    focusGuidanceAfterStepChange.current = false;
    const field = targetFieldRefs.current.searchPlanGuidance;
    field?.focus({ preventScroll: true });
    field?.scrollIntoView({ block: "center" });
  });
  /** Whether adopting a strategy is a plain form change: it is offered, and AI mode needs a ready shop. */
  const canAdoptDraftStrategy = (strategy: GQL.AffiliateCampaignSelectionStrategy) =>
    campaignStrategyOffered(access.campaignStrategies, strategy) &&
    (strategy !== GQL.AffiliateCampaignSelectionStrategy.AiPreApproval ||
      Boolean(aiReadiness?.ready));
  const searchPlanSummaries = activeSearchPlanPageBuffer.items;
  const selectedSearchPlanSummary =
    searchPlanSummaries.find((summaryItem) => summaryItem.plan.id === selectedSearchPlanId) ?? null;
  const currentSearchPlan = selectedSearchPlanSummary?.plan ?? null;
  const activeSearchPlan =
    searchPlanSummaries.find(
      (summaryItem) => summaryItem.plan.id === selectedCampaign?.searchPlanning.activePlanId,
    )?.plan ?? null;

  // Any filter or sort change shows the first page of the new result.
  const changeCampaignFilter = (apply: () => void) => {
    apply();
    setCampaignPage(1);
  };
  const campaignFiltersAreDefault =
    campaignStatusFilters.length === DEFAULT_CAMPAIGN_STATUS_FILTERS.length &&
    DEFAULT_CAMPAIGN_STATUS_FILTERS.every((status) => campaignStatusFilters.includes(status)) &&
    campaignStrategyFilter === "" &&
    campaignCreatorFilter === "" &&
    campaignTimeFilter.preset === "ALL" &&
    campaignSortChoice === DEFAULT_CAMPAIGN_SORT_CHOICE;
  const resetCampaignFilters = () =>
    changeCampaignFilter(() => {
      setCampaignStatusFilters([...DEFAULT_CAMPAIGN_STATUS_FILTERS]);
      setCampaignStrategyFilter("");
      setCampaignCreatorFilter("");
      setCampaignTimeFilter(ALL_TIME_WORKBENCH_FILTER);
      setCampaignSortChoice(DEFAULT_CAMPAIGN_SORT_CHOICE);
    });

  // After a change to Campaigns: the list page and the portfolio facts, plus the open or edited
  // Campaign's own read. Removing a Campaign (archive, delete) refreshes the list only, since its
  // by-id read has nothing left to show.
  const refreshCampaignList = () =>
    Promise.all([campaignPageQuery.refetch(), portfolioQuery.refetch()]);
  const refreshCampaigns = () =>
    Promise.all([
      refreshCampaignList(),
      selectedCampaignId ? selectedCampaignQuery.refetch() : undefined,
      editingCampaignId ? editingCampaignQuery.refetch() : undefined,
    ]);

  const toggleCampaignStatusFilter = (status: GQL.AffiliateCampaignStatus) => {
    setCampaignPage(1);
    setCampaignStatusFilters((current) => {
      if (current.includes(status)) {
        return current.length === 1
          ? current
          : current.filter((selectedStatus) => selectedStatus !== status);
      }
      const next = new Set([...current, status]);
      return CAMPAIGN_STATUS_FILTER_OPTIONS.filter((option) => next.has(option));
    });
  };

  // An open Campaign that no longer exists (deleted, archived away, or not this login's) closes.
  // Only a finished by-id read decides that: a page or filter change never closes the detail.
  useEffect(() => {
    if (
      selectedCampaignId &&
      !selectedCampaign &&
      !selectedCampaignQuery.loading &&
      selectedCampaignQuery.data
    ) {
      setSelectedCampaignId("");
    }
  }, [selectedCampaign, selectedCampaignId, selectedCampaignQuery.loading, selectedCampaignQuery.data]);

  useEffect(() => {
    setStateStatuses([]);
    setEligibilityCategories([]);
    setEligibilityReasons([]);
    setSelectedCreatorDetail(null);
    setSelectedSearchPlanId("");
    setSearchWorkspaceView("creators");
    setMessageTemplateOpen(false);
    setInvitationTextOpen(false);
    setGuidanceChecklistOpen(false);
    setCreatorListOpen(false);
  }, [selectedCampaignId]);

  useEffect(() => {
    if (!selectedSearchPlanId) return;
    if (searchPlanSummaries.some((item) => item.plan.id === selectedSearchPlanId)) return;
    setSelectedSearchPlanId("");
  }, [searchPlanSummaries, selectedSearchPlanId]);

  useEffect(() => {
    setSelectedCreatorDetail(null);
  }, [selectedSearchPlanId]);

  // After a delete leaves the current page past the end, step back to the last page. Only a
  // finished read counts: while a new page loads, the total is not known yet.
  useEffect(() => {
    if (!campaignPageData || campaignPageQuery.loading) return;
    setCampaignPage((currentPage) => Math.min(currentPage, campaignPageCount));
  }, [campaignPageCount, campaignPageData, campaignPageQuery.loading]);

  // Alias-preferring like every other shop picker: a picker that only ever
  // shows the platform shop name has no unmasked label left under privacy mode,
  // which would blur the whole list and make it unusable.
  const shopOptions = shops.map((shop) => {
    const label = campaignShopDisplayName(shop, shop.id);
    return {
      value: shop.id,
      label: label.text,
      sensitive: label.sensitive,
      searchTerms: shopSelectSearchTerms(shop, shop.id),
      description: `${shop.region ?? "—"} · ${shop.timezone}`,
    };
  });
  const openCreate = (options?: { guided?: boolean; step?: number }) => {
    const isGuided = Boolean(options?.guided);
    const initialStep =
      options?.step && options.step >= 1 && options.step <= 4 ? options.step : 1;
    const initialShopId = isGuided && shops.length > 0 ? shops[0]!.id : "";
    const initialSellerEmail = initialShopId
      ? sellerContactDefaultEmail(sellerContactDefaults, initialShopId)
      : "";
    setForm({
      ...emptyForm,
      shopId: initialShopId,
      sellerContactEmail: initialSellerEmail,
      strategy: defaultCampaignStrategy(access.campaignStrategies),
      // On by default for a BD's own list; an admin's Campaign has no BD to compare with.
      excludeOtherBusinessDevelopersCreators:
        access.kind === GQL.AffiliateViewerKind.BusinessDeveloper,
    });
    setGuidedMode(isGuided);
    setTargetStepAttempted(false);
    setScopeStepAttempted(false);
    setSellerContactEmailEdited(false);
    setNameEdited(false);
    setProductPreviews({});
    setPendingProductResolution(null);
    setEditingCampaignId("");
    resetGuidancePreview();
    creatorListFile.reset();
    setWizardStep(initialStep);
    setWizardOpen(true);
  };

  const navigateFromGuide = (path: string) => {
    setWizardOpen(false);
    setGuidedMode(false);
    openPanelRoute(path);
  };

  const openCreateRef = useRef(openCreate);
  openCreateRef.current = openCreate;

  useEffect(() => {
    if (onboardingState.pendingWizard === "affiliate") {
      autoOpenedEmptyShopRef.current = true;
      consumeOnboardingWizard("affiliate");
      const requestedStep = consumeOnboardingWizardStep();
      openCreateRef.current({
        guided: true,
        ...(requestedStep !== null ? { step: requestedStep } : {}),
      });
    }
  }, [onboardingState.pendingWizard]);

  useEffect(() => {
    if (
      autoOpenedEmptyShopRef.current ||
      wizardOpen ||
      onboardingState.pendingWizard === "affiliate" ||
      shopsLoading ||
      portfolioQuery.loading
    ) {
      return;
    }
    if (
      isOwner &&
      shops.length > 0 &&
      !hasRealCampaigns &&
      !onboardingState.milestones.affiliateQuickstartDone &&
      !onboardingState.dismissedModuleGuides.affiliate &&
      !onboardingState.assistantDismissed
    ) {
      autoOpenedEmptyShopRef.current = true;
      openCreateRef.current({ guided: true });
    }
  }, [
    portfolioQuery.loading,
    hasRealCampaigns,
    isOwner,
    onboardingState.assistantDismissed,
    onboardingState.dismissedModuleGuides.affiliate,
    onboardingState.milestones.affiliateQuickstartDone,
    shops.length,
    shopsLoading,
  ]);

  useEffect(() => {
    if (!wizardOpen || !guidedMode || editingCampaignId || form.shopId || shops.length === 0) {
      return;
    }
    const firstShopId = shops[0]!.id;
    const defaultSellerEmail = !sellerContactEmailEdited
      ? sellerContactDefaultEmail(sellerContactDefaults, firstShopId)
      : "";
    setForm((current) => {
      if (current.shopId) return current;
      return {
        ...current,
        shopId: firstShopId,
        ...(defaultSellerEmail && !current.sellerContactEmail
          ? { sellerContactEmail: defaultSellerEmail }
          : {}),
      };
    });
  }, [
    editingCampaignId,
    form.shopId,
    guidedMode,
    sellerContactDefaults,
    sellerContactEmailEdited,
    shops,
    wizardOpen,
  ]);

  const applyStarterDefaults = () => {
    const fallbackEmail =
      sellerContactDefaultEmail(sellerContactDefaults, form.shopId) ||
      entityStore?.currentUser?.email ||
      "";
    setForm((current) =>
      buildGuidedStarterDefaults({
        currentForm: current,
        offeredStrategies: access.campaignStrategies,
        aiReady: Boolean(aiReadiness?.ready),
        fallbackEmail,
      }),
    );
    showToast(t("onboardingAffiliate.starterDefaultsApplied"), "success");
  };

  // Sets only the missing daily outreach limit, the one thing campaigns need. It never
  // turns AI 达人 on: that is the seller's explicit choice (`enableShopAffiliateAi`).
  const configureShopOutreachLimit = async (options?: { silent?: boolean }) => {
    if (!selectedShop || !selectedShopModel || configuringPrereqs) return;
    setConfiguringPrereqs(true);
    try {
      if (
        selectedShopPrereqIssues.missingDailyOutreachLimit &&
        typeof selectedShopModel.update === "function"
      ) {
        await selectedShopModel.update({
          services: {
            affiliateService: {
              campaignDailyCreatorOutreachLimit: Number(GUIDED_STARTER_DAILY_TARGET),
            },
          },
        });
      }
      await entityStore.fetchShops();
      setPrereqAutoFixFailed(false);
      if (!options?.silent) {
        showToast(t("onboardingAffiliate.guidedPrereqConfigured"), "success");
      }
    } catch (error) {
      setPrereqAutoFixFailed(true);
      if (!options?.silent) {
        showToast(
          t("onboardingAffiliate.guidedPrereqConfigureFailed", {
            message: error instanceof Error ? error.message : String(error),
          }),
          "error",
        );
      }
    } finally {
      setConfiguringPrereqs(false);
    }
  };

  const enableShopAffiliateAi = async (options?: { silent?: boolean }) => {
    if (!selectedShop || !selectedShopModel || enablingAffiliateAi) return;
    setEnablingAffiliateAi(true);
    try {
      if (
        !supportsDesktopBridge &&
        typeof selectedShopModel.enableAffiliateServiceOnBackend === "function"
      ) {
        await selectedShopModel.enableAffiliateServiceOnBackend();
      } else if (typeof selectedShopModel.setAffiliateServiceEnabled === "function") {
        await selectedShopModel.setAffiliateServiceEnabled(true, myDeviceId);
      }
      await entityStore.fetchShops();
      if (!options?.silent) {
        showToast(t("onboardingAffiliate.aiOffNoticeEnabled"), "success");
      }
    } catch (error) {
      showToast(
        t("onboardingAffiliate.aiOffNoticeEnableFailed", {
          message: error instanceof Error ? error.message : String(error),
        }),
        "error",
      );
    } finally {
      setEnablingAffiliateAi(false);
    }
  };

  useEffect(() => {
    if (!wizardOpen) {
      autoFixedShopIdsRef.current.clear();
      setPrereqAutoFixFailed(false);
      setEnableAffiliateAiOnCreate(true);
      return;
    }
    if (
      editingCampaignId ||
      !selectedShop ||
      !selectedShopPrereqIssues.blocksCampaign ||
      !canAutoFixShopPrereqs ||
      configuringPrereqs ||
      autoFixedShopIdsRef.current.has(selectedShop.id)
    ) {
      return;
    }
    autoFixedShopIdsRef.current.add(selectedShop.id);
    void configureShopOutreachLimit({ silent: true });
  });

  /** `step` 2 opens straight on the creator requirements, where a diagnosis fix points. */
  const openEdit = (campaign: GQL.AffiliateCampaign, step = 1) => {
    setGuidedMode(false);
    setForm({
      shopId: campaign.shopId,
      products: campaign.products.map((product) => ({
        productId: product.productId,
        commissionRate: String(product.commissionRatePercent),
        shopAdsCommissionRate: String(
          product.shopAdsCommissionRatePercent ?? product.commissionRatePercent,
        ),
      })),
      name: campaign.name,
      dailyTarget: String(campaign.dailyOutreachTarget),
      endDays: String(campaign.endDays ?? 365),
      isSampleApprovalExempt: Boolean(campaign.isSampleApprovalExempt),
      sellerContactEmail: campaign.sellerContactEmail ?? "",
      sellerContactWhatsapp: campaign.sellerContactWhatsapp ?? "",
      minimumFollowers: "",
      maximumFollowers: "",
      refreshProductSnapshot: false,
      searchPlanGuidance: campaign.searchPlanGuidance ?? "",
      strategy: campaign.selectionPolicy.strategy,
      ageRanges: [],
      audienceGender: "",
      audienceGenderMinimum: "",
      gmvRanges: [],
      unitsSoldRanges: [],
      languages: [],
      creatorLevels: [],
      categoryPros: [],
      categoryIds: "",
      averageVideoViews: "",
      averageShoppableVideoViews: "",
      averageEngagementRate: "",
      averageShoppableEngagementRate: "",
      averageLiveViewers: "",
      averageShoppableLiveViewers: "",
      averageCommissionRate: "",
      postRate: "",
      creatorAgencyStatus: "",
      fastGrowingOnly: false,
      notInvitedLast90Days: false,
      templateText: campaign.messageTemplateText,
      templateGuidance: "",
      templateSource: campaign.messageTemplateSource,
      messageProductName:
        campaign.messageProductName ||
        campaign.productSnapshot?.title ||
        campaignLeadProductId(campaign),
      collaborationInvitationText: campaign.collaborationInvitationText,
      firstTouchMode: campaign.firstTouchMode,
      reachProtectedCreators: campaign.reachProtectedCreators,
      excludeOtherBusinessDevelopersCreators: campaign.excludeOtherBusinessDevelopersCreators,
      // A Campaign stored before the option existed reads as on.
      verticalCreatorsOnly: campaign.verticalCreatorsOnly ?? true,
      outreachPacingMode:
        campaign.outreachPacingMode ?? GQL.AffiliateCampaignOutreachPacingMode.Uniform,
    });
    setEditingCampaignId(campaign.id);
    setTargetStepAttempted(false);
    setScopeStepAttempted(false);
    setSellerContactEmailEdited(false);
    // Only the lead product has a stored snapshot; the other rows show nothing
    // until the seller fetches them.
    setProductPreviews(
      campaign.productSnapshot
        ? { [campaign.productSnapshot.productId]: campaign.productSnapshot }
        : {},
    );
    setPendingProductResolution(null);
    resetGuidancePreview();
    creatorListFile.reset();
    setWizardStep(step);
    setWizardOpen(true);
  };

  const downloadCreatorListTemplate = async () => {
    try {
      const { default: ExcelJS } = await import("exceljs");
      await downloadAffiliateCreatorWorkbook(
        buildCreatorListTemplateWorkbook(ExcelJS, t),
        CREATOR_LIST_TEMPLATE_FILENAME,
      );
    } catch (error) {
      showToast(campaignErrorMessage(error, t), "error");
    }
  };

  const updateForm = <K extends keyof CampaignForm>(key: K, value: CampaignForm[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const leadProductId = form.products[0]?.productId.trim() ?? "";
  useFollowedCampaignDefaultName({
    enabled: wizardOpen && !editingCampaignId && !nameEdited,
    shopId: form.shopId,
    productId: leadProductId,
    onName: (name) => updateForm("name", name),
    onError: (error) => showToast(campaignErrorMessage(error, t), "error"),
  });
  /** Puts the default name back after the person typed one, and follows product changes again. */
  const restoreDefaultName = async () => {
    const shopId = form.shopId;
    const productId = leadProductId;
    setRestoringDefaultName(true);
    try {
      const name = defaultCampaignName(
        await fetchCampaignNamingContext(shopId, productId),
        productId,
      );
      if (!name) {
        showToast(t("ecommerce.affiliateCampaign.campaignNameNoTemplate"), "warning");
        return;
      }
      updateForm("name", name);
      setNameEdited(false);
    } catch (error) {
      showToast(campaignErrorMessage(error, t), "error");
    } finally {
      setRestoringDefaultName(false);
    }
  };
  const productPreview = leadProductId ? (productPreviews[leadProductId] ?? null) : null;
  /** The product name the message preview names; empty until one is known. */
  const previewProductName = form.messageProductName || productPreview?.title || "";
  const messageProductNameTooLong = campaignMessageProductNameTooLong(
    form,
    productPreview?.title ?? "",
  );

  const updateProduct = (index: number, patch: Partial<CampaignProductForm>) => {
    setForm((current) => ({
      ...current,
      products: current.products.map((product, position) =>
        position === index ? { ...product, ...patch } : product,
      ),
    }));
  };

  const addProduct = () => {
    setForm((current) => ({
      ...current,
      products: [
        ...current.products,
        {
          productId: "",
          commissionRate: "10",
          shopAdsCommissionRate: "5",
        },
      ],
    }));
  };

  const removeProduct = (index: number) => {
    setForm((current) => ({
      ...current,
      // The first row drives discovery and the message, so dropping it promotes
      // the next one rather than leaving the Campaign without a lead product.
      products:
        current.products.length > 1
          ? current.products.filter((_product, position) => position !== index)
          : current.products,
    }));
  };

  const productsInvalid =
    form.products.some((product) => {
      return (
        !product.productId.trim() ||
        !isAffiliateCampaignCommissionRateValid(product.commissionRate) ||
        !isAffiliateCampaignCommissionRateValid(product.shopAdsCommissionRate)
      );
    }) ||
    new Set(form.products.map((product) => product.productId.trim())).size !== form.products.length;
  const unsupportedTemplateVariables = unsupportedAffiliateCampaignTemplateVariables(
    form.templateText,
  );
  const templateContentIssue = campaignTemplateContentIssue(form.templateText);
  const invitationTextIssue = campaignInvitationTextIssue(form.collaborationInvitationText);
  const aiTemplateMissingCreatorPlaceholder =
    form.templateSource === GQL.AffiliateCampaignMessageTemplateSource.AiGenerated &&
    affiliateCampaignAiTemplateMissingCreatorPlaceholder(form.templateText);
  // One message at a time: unsupported variables first, then the repair that AI drafts need,
  // then a content problem.
  const templateError =
    unsupportedTemplateVariables.length > 0
      ? t("ecommerce.affiliateCampaign.templateUnsupportedVariables", {
          variables: unsupportedTemplateVariables.map((variable) => `{{${variable}}}`).join(", "),
        })
      : aiTemplateMissingCreatorPlaceholder
        ? `${t("ecommerce.affiliateCampaign.templatePlaceholderRepairRequired")} {{creator_name}}`
        : templateContentIssue
          ? t(`ecommerce.affiliateCampaign.errors.${templateContentIssue}`)
          : undefined;

  // A Creator-list Campaign stores no search direction, whatever was typed before switching.
  const targetStepIssues = campaignTargetStepIssues(
    formIsCreatorList ? { ...form, searchPlanGuidance: "" } : form,
  );
  const targetFieldIssue = (field: CampaignTargetStepField) =>
    targetStepAttempted ? targetStepIssues.find((issue) => issue.field === field) : undefined;
  const dailyTargetIssue = targetFieldIssue("dailyTarget");
  const endDaysIssue = targetFieldIssue("endDays");
  const sellerContactEmailIssue = targetFieldIssue("sellerContactEmail");
  const sellerContactWhatsappIssue = targetFieldIssue("sellerContactWhatsapp");
  const searchPlanGuidanceIssue = targetFieldIssue("searchPlanGuidance");
  // In a new Campaign the email can only be non-empty without the seller typing
  // it when it was carried over from the shop's previous Campaign.
  const sellerContactEmailPrefilled =
    !editingCampaignId && !sellerContactEmailEdited && form.sellerContactEmail !== "";

  const scopeStepIssues = campaignScopeStepIssues(form, {
    leadProductFetched: Boolean(leadProductId) && productPreview?.productId === leadProductId,
  });
  const scopeFieldIssue = (field: CampaignScopeStepField, productIndex?: number) =>
    scopeStepAttempted
      ? scopeStepIssues.find(
          (issue) => issue.field === field && issue.productIndex === productIndex,
        )
      : undefined;
  const scopeFieldError = (field: CampaignScopeStepField, productIndex?: number) => {
    const issue = scopeFieldIssue(field, productIndex);
    return issue ? t(SCOPE_STEP_ISSUE_MESSAGE_KEYS[issue.code]) : undefined;
  };

  // Every step opens at its top: the body keeps its scroll offset across steps otherwise. A layout
  // effect, so it runs before the passive effect that scrolls a field into view after "back to step 2".
  useLayoutEffect(() => {
    const body = wizardBodyAnchorRef.current?.closest(".tk-v1-modal-body");
    if (body) body.scrollTop = 0;
  }, [wizardStep, wizardOpen]);

  const validateStep = () => {
    if (wizardStep === 1) {
      const [firstIssue] = scopeStepIssues;
      if (firstIssue) {
        setScopeStepAttempted(true);
        showToast(t(SCOPE_STEP_ISSUE_MESSAGE_KEYS[firstIssue.code]), "error");
        if (firstIssue.field === "shop") {
          // The shop select takes no ref, and it is the first field: show the top of the step.
          const body = wizardBodyAnchorRef.current?.closest(".tk-v1-modal-body");
          if (body) body.scrollTop = 0;
        } else {
          const field = scopeFieldRefs.current[scopeFieldKey(firstIssue.field, firstIssue.productIndex)];
          field?.focus({ preventScroll: true });
          field?.scrollIntoView({ block: "center" });
        }
        return false;
      }
    }
    if (
      wizardStep === 2 &&
      formIsCreatorList &&
      !creatorListDraftAllowsContinue(creatorListFile.draft, Boolean(editingCampaignId))
    ) {
      showToast(t("ecommerce.affiliateCampaign.creatorList.listRequired"), "error");
      return false;
    }
    if (wizardStep === 2) {
      const [firstIssue] = targetStepIssues;
      if (firstIssue) {
        setTargetStepAttempted(true);
        showToast(t(TARGET_STEP_ISSUE_MESSAGE_KEYS[firstIssue.code]), "error");
        const field = targetFieldRefs.current[firstIssue.field];
        field?.focus({ preventScroll: true });
        field?.scrollIntoView({ block: "center" });
        return false;
      }
    }
    if (
      wizardStep === 2 &&
      !selectedShop?.services?.affiliateService?.campaignDailyCreatorOutreachLimit
    ) {
      showToast(t("ecommerce.affiliateCampaign.dailyCreatorOutreachLimitRequired"), "error");
      return false;
    }
    if (wizardStep === 3 && !campaignMessageStepValid(form)) {
      showToast(t("ecommerce.affiliateCampaign.templateRequired"), "error");
      return false;
    }
    if (wizardStep === 3 && messageProductNameTooLong) {
      showToast(t("ecommerce.affiliateCampaign.messageProductNameTooLong"), "error");
      messageProductNameRef.current?.focus({ preventScroll: true });
      messageProductNameRef.current?.scrollIntoView({ block: "center" });
      return false;
    }
    if (
      wizardStep >= 3 &&
      (unsupportedTemplateVariables.length > 0 || aiTemplateMissingCreatorPlaceholder)
    ) {
      return false;
    }
    if (wizardStep >= 3 && templateContentIssue) {
      showToast(t(`ecommerce.affiliateCampaign.errors.${templateContentIssue}`), "error");
      return false;
    }
    if (wizardStep >= 3 && invitationTextIssue) {
      showToast(t(`ecommerce.affiliateCampaign.errors.${invitationTextIssue}`), "error");
      invitationTextRef.current?.focus({ preventScroll: true });
      invitationTextRef.current?.scrollIntoView({ block: "center" });
      return false;
    }
    return true;
  };

  const nextStep = () => {
    if (!validateStep()) return;
    if (wizardStep === 2 && currentGuidancePreviewInput) {
      // The seller reviews the checklist on this step, where the guidance can
      // still be changed: the first click interprets it and stays here.
      if (!guidancePreviewIsCurrent) {
        requestGuidancePreview();
        targetFieldRefs.current.searchPlanGuidance?.scrollIntoView({ block: "start" });
        return;
      }
      if (guidancePreview?.status === "loading") return;
    }
    if (wizardStep === 1) ensureGuidancePreview();
    setWizardStep((step) => Math.min(4, step + 1));
  };

  const fetchProduct = async (index: number) => {
    const productId = form.products[index]?.productId.trim() ?? "";
    if (!form.shopId || !productId) {
      showToast(t("ecommerce.affiliateCampaign.completeShopProduct"), "error");
      return;
    }
    setFetchingProductId(productId);
    try {
      const result = await resolveProduct({
        variables: { input: { shopId: form.shopId, productId } },
      });
      const preview = result.data?.affiliateCampaignProductPreview;
      if (!preview) throw new Error(t("ecommerce.affiliateCampaign.productFetchFailed"));
      // Only the lead product is frozen onto the Campaign, so only it can
      // present the seller with a "this product changed" decision.
      if (index === 0 && productPreview && productPreview.snapshotHash !== preview.snapshotHash) {
        setPendingProductResolution(preview);
        return;
      }
      applyProductResolution(preview, index);
      showToast(t("ecommerce.affiliateCampaign.productFetched"), "success");
    } catch (error) {
      showToast(campaignErrorMessage(error, t), "error");
    } finally {
      setFetchingProductId("");
    }
  };

  const applyProductResolution = (preview: CampaignProductPreview, index = 0) => {
    setForm((current) => ({
      ...current,
      products: current.products.map((product, position) =>
        position === index ? { ...product, productId: preview.productId } : product,
      ),
      ...(index === 0 ? { refreshProductSnapshot: true, messageProductName: "" } : {}),
    }));
    setProductPreviews((current) => ({ ...current, [preview.productId]: preview }));
    setPendingProductResolution(null);
  };

  const selectShopProduct = async (item: { productId: string; title: string }) => {
    updateProduct(0, { productId: item.productId });
    if (!nameEdited && !form.name.trim()) {
      updateForm("name", item.title.slice(0, AFFILIATE_CAMPAIGN_NAME_MAX_LENGTH).trim());
    }
    setPendingProductResolution(null);
    if (!form.shopId) return;
    setFetchingProductId(item.productId);
    try {
      const result = await resolveProduct({
        variables: { input: { shopId: form.shopId, productId: item.productId } },
      });
      const preview = result.data?.affiliateCampaignProductPreview;
      if (preview) {
        applyProductResolution(preview, 0);
      }
    } catch (error) {
      showToast(campaignErrorMessage(error, t), "error");
    } finally {
      setFetchingProductId("");
    }
  };

  const createCampaign = async () => {
    if (!validateStep()) return;
    if (!productPreview) return;
    try {
      const campaignInput = {
        ...(editingCampaignId ? { id: editingCampaignId } : {}),
        shopId: form.shopId,
        name: form.name.trim(),
        products: form.products.map((product) => ({
          productId: product.productId.trim(),
          commissionRatePercent: Number(product.commissionRate),
          shopAdsCommissionRatePercent: Number(product.shopAdsCommissionRate),
        })),
        refreshProductSnapshot: form.refreshProductSnapshot,
        searchPlanGuidance: formIsCreatorList ? null : form.searchPlanGuidance.trim() || null,
        // Omitted on an edit that chose no file: the stored list is kept.
        ...(formIsCreatorList
          ? { creatorUsernames: creatorListUsernamesToWrite(creatorListFile.draft) }
          : {}),
        searchPlanExplanationLocale: normalizeCampaignExplanationLocale(
          i18n.resolvedLanguage ?? i18n.language,
        ),
        dailyOutreachTarget: Number(form.dailyTarget),
        endDays: Number(form.endDays),
        isSampleApprovalExempt: form.isSampleApprovalExempt,
        sellerContactEmail: form.sellerContactEmail.trim(),
        sellerContactWhatsapp: form.sellerContactWhatsapp.trim(),
        // Both modes take Creators in Marketplace order; AI mode only adds a
        // pre-screen. There is no seller-set threshold to send any more.
        selectionPolicy: { strategy: form.strategy },
        firstTouchMode: form.firstTouchMode,
        // Only a Creator list may reach protected Creators; the Backend refuses it elsewhere.
        reachProtectedCreators: formIsCreatorList && form.reachProtectedCreators,
        // Only a BD's own Creator list may exclude other BDs' Creators; the Backend refuses it elsewhere.
        excludeOtherBusinessDevelopersCreators: formExcludesOtherBdCreators,
        // A Creator list has no SearchPlan, so the option does not apply to it.
        ...(formIsCreatorList ? {} : { verticalCreatorsOnly: form.verticalCreatorsOnly }),
        outreachPacingMode: form.outreachPacingMode,
        messageTemplateText: form.templateText.trim(),
        // Always sent, even when empty: an empty string clears a stored note.
        collaborationInvitationText: form.collaborationInvitationText.trim(),
        messageTemplateSource: form.templateSource,
        messageProductName: campaignMessageProductNameInput(form, productPreview.title),
        status: GQL.AffiliateCampaignStatus.Active,
      } as unknown as GQL.WriteAffiliateCampaignInput;
      const result = await writeCampaign({
        variables: {
          input: campaignInput,
        },
      });
      const created = result.data?.writeAffiliateCampaign;
      if (!created) throw new Error(t("ecommerce.affiliateCampaign.createFailed"));
      if (
        !editingCampaignId &&
        enableAffiliateAiOnCreate &&
        showAffiliateAiOffNotice &&
        canEnableAffiliateAi
      ) {
        await enableShopAffiliateAi({ silent: true });
      }
      if (!editingCampaignId) {
        completeOnboardingMilestone("affiliateQuickstartDone");
        setLastCreatedCampaignId(created.id);
        if (isOwner && !onboardingState.assistantDismissed) {
          openOnboardingAssistant("affiliate");
        }
      }
      setWizardOpen(false);
      setGuidedMode(false);
      setSelectedCampaignId(created.id);
      await Promise.all([
        refreshCampaigns(),
        refreshAttentionCount(),
      ]);
      showToast(
        t(
          editingCampaignId
            ? "ecommerce.affiliateCampaign.updated"
            : "ecommerce.affiliateCampaign.created",
        ),
        "success",
      );
    } catch (error) {
      showToast(campaignErrorMessage(error, t), "error");
    }
  };

  const skipDirectMessage = campaignSkipsDirectMessage(form.firstTouchMode);
  const isGuidedActive = guidedMode && !editingCampaignId;
  const step1ProductReady = Boolean(
    form.shopId &&
    leadProductId &&
    productPreview?.productId === leadProductId &&
    isAffiliateCampaignNameValid(form.name),
  );
  const step2Ready =
    targetStepIssues.length === 0 &&
    Boolean(form.sellerContactEmail.trim()) &&
    Boolean(form.dailyTarget.trim());
  const step3Ready =
    campaignMessageStepValid(form) && !templateContentIssue && !invitationTextIssue;

  const generateMessage = async () => {
    if (!productPreview) return;
    setGeneratingTemplate(true);
    try {
      // The button works in both first-touch modes: it always writes the
      // invitation note, and writes the template only when a message is sent.
      const hasPreviousDraft = skipDirectMessage
        ? form.collaborationInvitationText.trim() !== ""
        : form.templateText.trim() !== "";
      const result = await suggestMessageTemplate({
        variables: {
          input: {
            shopId: form.shopId,
            productId: leadProductId,
            uiLocale: i18n.resolvedLanguage ?? i18n.language,
            guidance: form.templateGuidance.trim() || undefined,
            mode: hasPreviousDraft
              ? GQL.AffiliateCampaignTemplateGenerationMode.Alternative
              : GQL.AffiliateCampaignTemplateGenerationMode.Initial,
            previousDraft: skipDirectMessage ? undefined : form.templateText.trim() || undefined,
            previousInvitationText: form.collaborationInvitationText.trim() || undefined,
          },
        },
      });
      const suggestion = result.data?.suggestAffiliateCampaignMessageTemplate;
      if (!suggestion) throw new Error("CAMPAIGN_AI_SUGGESTION_FAILED");
      setForm((current) => ({ ...current, ...applyCampaignAiSuggestion(current, suggestion) }));
      const requiresPlaceholderRepair =
        !skipDirectMessage && affiliateCampaignAiTemplateMissingCreatorPlaceholder(suggestion.text);
      showToast(
        t(
          requiresPlaceholderRepair
            ? "ecommerce.affiliateCampaign.templatePlaceholderRepairRequired"
            : "ecommerce.affiliateCampaign.templateReady",
        ),
        requiresPlaceholderRepair ? "error" : "success",
      );
    } catch (error) {
      showToast(campaignErrorMessage(error, t), "error");
    } finally {
      setGeneratingTemplate(false);
    }
  };

  const changeStatus = async (campaign: GQL.AffiliateCampaign) => {
    const nextStatus =
      campaign.status === GQL.AffiliateCampaignStatus.Active
        ? GQL.AffiliateCampaignStatus.Paused
        : GQL.AffiliateCampaignStatus.Active;
    const campaignShop = shops.find((shop) => shop.id === campaign.shopId);
    if (
      nextStatus === GQL.AffiliateCampaignStatus.Active &&
      !campaignShop?.services?.affiliateService?.campaignDailyCreatorOutreachLimit
    ) {
      showToast(t("ecommerce.affiliateCampaign.dailyCreatorOutreachLimitRequired"), "error");
      return;
    }
    try {
      await setCampaignStatus({
        variables: { input: { campaignId: campaign.id, status: nextStatus } },
      });
      await Promise.all([
        refreshCampaigns(),
        summaryQuery.refetch(),
        refreshAttentionCount(),
      ]);
      showToast(
        t(
          nextStatus === GQL.AffiliateCampaignStatus.Active
            ? "ecommerce.affiliateCampaign.resumed"
            : "ecommerce.affiliateCampaign.paused",
        ),
        "success",
      );
    } catch (error) {
      showToast(campaignErrorMessage(error, t), "error");
    }
  };

  // The sidebar's count of Campaigns needing attention changes whenever a Campaign is edited,
  // paused, resumed, archived or dismissed; read it now instead of waiting for the slow timer.
  const refreshAttentionCount = async () => {
    const failures = await entityStore.sidebarCounts.refresh(["affiliateCampaignAttention"]);
    for (const { error } of failures) {
      console.error("[sidebar-counts] could not read the Campaign attention count", error);
    }
  };

  const keepLowYieldCampaign = async (campaignId: string) => {
    try {
      await acknowledgeLowYield({ variables: { input: { campaignId } } });
      await Promise.all([
        refreshCampaigns(),
        refreshAttentionCount(),
      ]);
      showToast(t("ecommerce.affiliateCampaign.lowYield.keptToast"), "success");
    } catch (error) {
      showToast(campaignErrorMessage(error, t), "error");
    }
  };

  const archiveCampaign = (campaign: GQL.AffiliateCampaign) => {
    setConfirmation({
      kind: "archive",
      campaignId: campaign.id,
      campaignName: campaign.name,
    });
  };

  const executeArchiveCampaign = async (campaignId: string) => {
    try {
      await setCampaignStatus({
        variables: {
          input: {
            campaignId,
            status: GQL.AffiliateCampaignStatus.Archived,
          },
        },
      });
      setSelectedCampaignId("");
      await Promise.all([
        refreshCampaignList(),
        refreshAttentionCount(),
      ]);
      showToast(t("ecommerce.affiliateCampaign.archivedToast"), "success");
    } catch (error) {
      showToast(campaignErrorMessage(error, t), "error");
    }
  };

  const copyCampaign = async (campaign: GQL.AffiliateCampaign) => {
    try {
      // ADR-120: the seller's default name for the source's shop and lead product; without a template
      // (or when it renders to nothing) the copy keeps the "<source> (Copy)" name.
      const sourceLeadProductId = campaignLeadProductId(campaign).trim();
      const defaultName = sourceLeadProductId
        ? defaultCampaignName(
            await fetchCampaignNamingContext(campaign.shopId, sourceLeadProductId),
            sourceLeadProductId,
          )
        : "";
      const result = await duplicateCampaign({
        variables: {
          input: {
            campaignId: campaign.id,
            name: defaultName || t("ecommerce.affiliateCampaign.copyName", { name: campaign.name }),
          },
        },
      });
      const copy = result.data?.duplicateAffiliateCampaign;
      if (!copy) throw new Error(t("ecommerce.affiliateCampaign.copyFailed"));
      await refreshCampaignList();
      setSelectedCampaignId("");
      openEdit(copy);
      showToast(t("ecommerce.affiliateCampaign.copiedAsDraft"), "success");
    } catch (error) {
      showToast(campaignErrorMessage(error, t), "error");
    }
  };

  const deleteDraftCampaign = (campaign: GQL.AffiliateCampaign) => {
    setConfirmation({
      kind: "delete-draft",
      campaignId: campaign.id,
      campaignName: campaign.name,
    });
  };

  const executeDeleteDraftCampaign = async (campaignId: string) => {
    try {
      const result = await deleteDraft({
        variables: { input: { campaignId } },
      });
      if (!result.data?.deleteAffiliateCampaignDraft) {
        throw new Error("CAMPAIGN_DRAFT_DELETE_FAILED");
      }
      setSelectedCampaignId("");
      await refreshCampaignList();
      showToast(t("ecommerce.affiliateCampaign.draftDeleted"), "success");
    } catch (error) {
      showToast(campaignErrorMessage(error, t), "error");
    }
  };

  const confirmPendingAction = () => {
    const pending = confirmation;
    setConfirmation(null);
    if (!pending) return;
    if (pending.kind === "archive") {
      void executeArchiveCampaign(pending.campaignId);
      return;
    }
    void executeDeleteDraftCampaign(pending.campaignId);
  };

  const campaignStrategyFilterOptions = [
    { value: "", label: t("ecommerce.affiliateCampaign.listFilterAll") },
    ...[
      GQL.AffiliateCampaignSelectionStrategy.MarketplaceRules,
      GQL.AffiliateCampaignSelectionStrategy.AiPreApproval,
      GQL.AffiliateCampaignSelectionStrategy.CreatorList,
    ].map((strategy) => ({ value: strategy, label: campaignStrategyLabel(strategy, t) })),
  ];
  const campaignCreatorDevelopers = staffViewer
    ? mergeAffiliateStaffDevelopers(staffDirectory.teamDevelopers, staffDirectory.regionDevelopers)
    : (businessDevelopersQuery.data?.affiliateBusinessDevelopers ?? [])
        .map((developer) => ({
          id: developer.id,
          displayName: developer.displayName,
          teamName: null,
        }))
        .sort((a, b) => a.displayName.localeCompare(b.displayName));
  const campaignCreatorFilterOptions = [
    { value: "", label: t("ecommerce.affiliateCampaign.listFilterAll") },
    { value: CAMPAIGN_CREATOR_ADMIN_VALUE, label: t("ecommerce.affiliateCampaign.createdByAdmin") },
    ...campaignCreatorDevelopers.map((developer) => ({
      value: developer.id,
      label: developer.displayName,
      description: developer.teamName ?? undefined,
    })),
  ];
  const createdTimeFilter = (
    <AffiliateWorkbenchTimeFilter
      label={t("ecommerce.affiliateCampaign.createdTimeFilter")}
      value={campaignTimeFilter}
      onChange={(next) => changeCampaignFilter(() => setCampaignTimeFilter(next))}
      selection={campaignTimeSelection}
    />
  );
  const campaignSortFilter = (
    <TkChoiceSelect
      label={t("ecommerce.affiliateCampaign.sortLabel")}
      width="sm"
      value={campaignSortChoice}
      onChange={(value) =>
        changeCampaignFilter(() => setCampaignSortChoice(value as CampaignSortChoice))
      }
      options={CAMPAIGN_SORT_CHOICES.map((choice) => ({
        value: choice,
        label: t(CAMPAIGN_SORT_LABEL_KEYS[choice]),
      }))}
    />
  );
  const activeCount = campaignPortfolio?.activeCount ?? 0;
  const activeShopCount = campaignPortfolio?.activeShopCount ?? 0;
  const dailyTargetTotal = campaignPortfolio?.activeDailyOutreachTarget ?? 0;

  const creatorStatesNextCursor = activeCreatorStatePageBuffer.nextCursor;
  const loadMoreCreatorStates = async () => {
    const nextCursor = activeCreatorStatePageBuffer.nextCursor;
    if (!nextCursor || loadMoreCreatorStatesInFlightRef.current) return;
    loadMoreCreatorStatesInFlightRef.current = true;
    setLoadingMoreCreatorStates(true);
    try {
      const result = await creatorStatesQuery.fetchMore({
        variables: {
          input: {
            campaignId: selectedCampaignId,
            limit: 50,
            cursor: nextCursor,
            ...(selectedSearchPlanId ? { searchPlanId: selectedSearchPlanId } : {}),
            ...(stateStatuses.length ? { statuses: stateStatuses } : {}),
            ...(eligibilityCategories.length ? { eligibilityCategories } : {}),
            ...(eligibilityReasons.length ? { reasonCodes: eligibilityReasons } : {}),
          },
        },
        // The query cache stays the first page for polling. Loaded pages live
        // in the cursor buffer, so a refresh cannot reset the advanced cursor.
        updateQuery: (previous) => previous,
      });
      if (result.data?.affiliateCampaignCreatorStates) {
        setCreatorStatePageBuffer((current) =>
          appendCursorPageBuffer(
            current,
            creatorStatePageQueryKey,
            result.data!.affiliateCampaignCreatorStates,
            (state) => state.id,
          ),
        );
      }
    } finally {
      loadMoreCreatorStatesInFlightRef.current = false;
      setLoadingMoreCreatorStates(false);
    }
  };
  loadMoreCreatorStatesRef.current = loadMoreCreatorStates;

  // Auto-load the next Creator page when the sentinel row scrolls into the
  // table wrap. Re-armed on every cursor change so a page that still leaves the
  // sentinel visible keeps loading until the list outgrows the viewport.
  useEffect(() => {
    const sentinel = loadMoreSentinel;
    if (!sentinel || !creatorStatesNextCursor) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          void loadMoreCreatorStatesRef.current();
        }
      },
      {
        root: sentinel.closest<HTMLElement>(".affiliate-campaign-state-table-wrap"),
        rootMargin: "0px 0px 160px 0px",
      },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [loadMoreSentinel, creatorStatesNextCursor]);

  // Search-workspace navigation. A selected search plan only exists while the
  // Creator table is on screen, so leaving for the conditions pane clears it.
  const openSearchConditions = () => {
    setSelectedSearchPlanId("");
    setSearchWorkspaceView("conditions");
  };
  const showCampaignCreators = () => {
    setSelectedSearchPlanId("");
    setSearchWorkspaceView("creators");
  };
  const showSearchPlanCreators = (planId: string) => {
    setSelectedSearchPlanId(planId);
    setSearchWorkspaceView("creators");
  };
  const showSentCreators = () => {
    setStateStatuses(applySentCreatorStatePreset);
    showCampaignCreators();
    searchWorkspaceRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const loadMoreSearchPlans = async () => {
    const nextCursor = activeSearchPlanPageBuffer.nextCursor;
    if (!nextCursor || !selectedCampaignId || loadMoreSearchPlansInFlightRef.current) return;
    const requestQueryKey = searchPlanPageQueryKey;
    loadMoreSearchPlansInFlightRef.current = true;
    setLoadingMoreSearchPlans(true);
    try {
      const result = await searchPlansQuery.fetchMore({
        variables: {
          input: {
            campaignId: selectedCampaignId,
            limit: 20,
            cursor: nextCursor,
          },
        },
        updateQuery: (current) => current,
      });
      const nextPage = result.data?.affiliateCampaignSearchPlanSummaries;
      if (!nextPage) return;
      setSearchPlanPageBuffer((current) =>
        appendCursorPageBuffer(current, requestQueryKey, nextPage, (summary) => summary.plan.id),
      );
    } finally {
      loadMoreSearchPlansInFlightRef.current = false;
      setLoadingMoreSearchPlans(false);
    }
  };

  const retryCurrentSearchPlan = async () => {
    if (!selectedCampaignId) return;
    try {
      await retrySearchPlan({ variables: { campaignId: selectedCampaignId } });
      await Promise.all([searchPlansQuery.refetch(), refreshCampaigns()]);
      showToast(t("ecommerce.affiliateCampaign.searchPlanRetryScheduled"), "success");
    } catch (error) {
      showToast(campaignErrorMessage(error, t), "error");
    }
  };

  const copyFirstMessage = async () => {
    if (!selectedCampaign) return;
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error(t("ecommerce.affiliateCampaign.firstMessageCopyFailed"));
      }
      await navigator.clipboard.writeText(selectedCampaign.messageTemplateText);
      showToast(t("ecommerce.affiliateCampaign.firstMessageCopied"), "success");
    } catch {
      showToast(t("ecommerce.affiliateCampaign.firstMessageCopyFailed"), "error");
    }
  };

  const copyCampaignProductId = async (productId: string) => {
    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(productId);
      showToast(t("common.copied"), "success");
    } catch {
      showToast(t("ecommerce.affiliateWorkspace.copyFailed"), "error");
    }
  };

  const campaignDetailActions = selectedCampaign ? (
    <>
      {!isTerminalCampaignStatus(selectedCampaign.status) && (
        <TkButton type="button" variant="secondary" onClick={() => openEdit(selectedCampaign)}>
          {t("ecommerce.affiliateCampaign.edit")}
        </TkButton>
      )}
      <TkButton
        type="button"
        variant="secondary"
        disabled={duplicateCampaignState.loading}
        onClick={() => void copyCampaign(selectedCampaign)}
      >
        {t("ecommerce.affiliateCampaign.copyCampaign")}
      </TkButton>
      {selectedCampaign.status !== GQL.AffiliateCampaignStatus.Archived && (
        <TkButton
          type="button"
          variant="danger"
          disabled={statusMutationState.loading}
          onClick={() => archiveCampaign(selectedCampaign)}
        >
          {t("ecommerce.affiliateCampaign.archive")}
        </TkButton>
      )}
      {selectedCampaign.status === GQL.AffiliateCampaignStatus.Draft && (
        <TkButton
          type="button"
          variant="danger"
          disabled={deleteDraftState.loading}
          onClick={() => void deleteDraftCampaign(selectedCampaign)}
        >
          {t("ecommerce.affiliateCampaign.deleteDraft")}
        </TkButton>
      )}
      {!isTerminalCampaignStatus(selectedCampaign.status) && (
        <TkButton
          type="button"
          variant={
            selectedCampaign.status === GQL.AffiliateCampaignStatus.Active ? "secondary" : "primary"
          }
          disabled={
            statusMutationState.loading ||
            (selectedCampaign.status !== GQL.AffiliateCampaignStatus.Active &&
              selectionReadiness?.ready === false)
          }
          onClick={() => void changeStatus(selectedCampaign)}
        >
          {selectedCampaign.status === GQL.AffiliateCampaignStatus.Active
            ? t("ecommerce.affiliateCampaign.pause")
            : t("ecommerce.affiliateCampaign.reopen")}
        </TkButton>
      )}
    </>
  ) : null;

  return (
    <AffiliatePageFrame className="affiliate-campaign-page">
      <AffiliatePageHeader
        className="affiliate-campaign-hero"
        data-tutorial-id="affiliate-campaign-header"
        eyebrow={t("ecommerce.affiliateCampaign.eyebrow")}
        title={t("ecommerce.affiliateCampaign.title")}
        subtitle={t("ecommerce.affiliateCampaign.subtitle")}
        actions={
          <>
            <TkButton
              variant="secondary"
              leadingIcon={<RefreshIcon />}
              onClick={() => void refreshCampaigns()}
            >
              {t("common.refresh")}
            </TkButton>
            <TkButton
              variant="primary"
              leadingIcon={<UserPlusIcon />}
              onClick={() => openCreate()}
              data-tutorial-id="affiliate-campaign-create"
            >
              {t("ecommerce.affiliateCampaign.create")}
            </TkButton>
          </>
        }
      />

      {showAffiliateNuxBanner && (
          <TkAlert
            tone="info"
            className="affiliate-quickstart-nux-banner"
            data-testid="affiliate-nux-banner"
            title={t("onboardingAffiliate.bannerTitle")}
            actions={
              <div className="affiliate-quickstart-nux-actions">
                <TkButton
                  variant="primary"
                  size="sm"
                  onClick={() => openCreate({ guided: true })}
                  data-testid="affiliate-nux-guided-cta"
                >
                  {t("onboardingAffiliate.bannerCta")}
                </TkButton>
                <TkButton variant="ghost" size="sm" onClick={() => dismissModuleGuide("affiliate")}>
                  {t("onboardingAffiliate.bannerDismiss")}
                </TkButton>
              </div>
            }
          >
            {t("onboardingAffiliate.bannerDescription")}
          </TkAlert>
        )}

      <TkStatGrid data-tutorial-id="affiliate-campaign-summary">
        <TkMetric
          label={t("ecommerce.affiliateCampaign.sendingWindow")}
          value="08:00 – 22:00"
          note={`${t("ecommerce.affiliateCampaign.localTime")} · ${t("ecommerce.affiliateCampaign.pacing.uniform")}`}
        />
        <TkMetric
          label={t("ecommerce.affiliateCampaign.activeShops")}
          value={formatNumber(activeShopCount)}
          note={t("ecommerce.affiliateCampaign.activeShopsDescription")}
        />
        <TkMetric
          label={t("ecommerce.affiliateCampaign.activeCampaigns")}
          value={formatNumber(activeCount)}
          note={t("ecommerce.affiliateCampaign.totalCampaigns", {
            count: campaignPortfolioTotal,
          })}
        />
        <TkMetric
          label={t("ecommerce.affiliateCampaign.dailyTargetTotal")}
          value={formatNumber(dailyTargetTotal)}
          note={t("ecommerce.affiliateCampaign.acrossActiveCampaigns")}
        />
      </TkStatGrid>

      {!campaignPortfolio && portfolioQuery.loading ? (
        <TkPanel as="section" padding="none" clip data-tutorial-id="affiliate-campaign-directory">
          <TkPanelBody>
            <TkLoadingState label={t("common.loading")} />
          </TkPanelBody>
        </TkPanel>
      ) : !campaignPortfolio && portfolioQuery.error ? (
        <TkPanel as="section" padding="none" clip data-tutorial-id="affiliate-campaign-directory">
          <TkPanelBody>
            <TkAlert tone="danger">
              {portfolioQuery.error.message ||
                t("common.operationFailed", { message: t("common.unknown") })}
            </TkAlert>
            <TkCluster>
              <TkButton
                type="button"
                variant="secondary"
                onClick={() => void portfolioQuery.refetch()}
              >
                {t("common.retry")}
              </TkButton>
            </TkCluster>
          </TkPanelBody>
        </TkPanel>
      ) : campaignPortfolioTotal === 0 ? (
        <TkPanel as="section" padding="none" clip data-tutorial-id="affiliate-campaign-directory">
          <TkPanelBody>
            <TkEmptyState
              eyebrow={t("ecommerce.affiliateCampaign.emptyLabel")}
              title={t("ecommerce.affiliateCampaign.emptyTitle")}
              description={t("ecommerce.affiliateCampaign.emptyDescription")}
              action={
                <TkCluster>
                  {isOwner && !effectiveMilestones.affiliateQuickstartDone && (
                    <TkButton
                      type="button"
                      variant="primary"
                      data-testid="affiliate-empty-guided-cta"
                      onClick={() => openCreate({ guided: true })}
                    >
                      {t("onboardingAffiliate.guidedEmptyCta")}
                    </TkButton>
                  )}
                  <TkButton
                    type="button"
                    variant={
                      isOwner && !effectiveMilestones.affiliateQuickstartDone
                        ? "secondary"
                        : "primary"
                    }
                    onClick={() => openCreate()}
                  >
                    {t("ecommerce.affiliateCampaign.createFirst")}
                  </TkButton>
                </TkCluster>
              }
            />
          </TkPanelBody>
        </TkPanel>
      ) : (
        <TkPanel as="section" padding="none" clip data-tutorial-id="affiliate-campaign-directory">
          <TkPanelHeader
            headingLevel={2}
            eyebrow={t("ecommerce.affiliateCampaign.portfolio")}
            title={t("ecommerce.affiliateCampaign.campaignTableTitle")}
            description={t("ecommerce.affiliateCampaign.campaignTableDescription")}
            actions={
              <TkBadge>
                {formatNumber(campaignTotalCount)}{" "}
                {t("ecommerce.affiliateCampaign.campaignCountLabel")}
              </TkBadge>
            }
          />
          <TkFilterBar
            label={filterBarLabels(t).label}
            filters={
              <>
                <div
                  className="tk-v1-field"
                  role="group"
                  aria-labelledby="affiliate-campaign-status-filter-label"
                >
                  <span id="affiliate-campaign-status-filter-label" className="tk-v1-label">
                    {t("ecommerce.affiliateCampaign.statusFilter")}
                  </span>
                  <TkCluster>
                    {CAMPAIGN_STATUS_FILTER_OPTIONS.map((status) => (
                      <TkCheckbox
                        key={status}
                        label={campaignStatusLabel(status, t)}
                        checked={campaignStatusFilters.includes(status)}
                        onChange={() => toggleCampaignStatusFilter(status)}
                      />
                    ))}
                  </TkCluster>
                </div>
                {businessDeveloperViewer ? (
                  createdTimeFilter
                ) : (
                  <>
                    <TkChoiceSelect
                      label={t("ecommerce.affiliateCampaign.selectionBoundary")}
                      width="sm"
                      value={campaignStrategyFilter}
                      onChange={(value) =>
                        changeCampaignFilter(() =>
                          setCampaignStrategyFilter(
                            value as GQL.AffiliateCampaignSelectionStrategy | "",
                          ),
                        )
                      }
                      options={campaignStrategyFilterOptions}
                    />
                    <TkChoiceSelect
                      label={t("ecommerce.affiliateCampaign.createdByLabel")}
                      width="md"
                      searchable
                      searchPlaceholder={t(
                        "ecommerce.affiliateWorkspace.businessDeveloperSearchPlaceholder",
                      )}
                      value={campaignCreatorFilter}
                      onChange={(value) =>
                        changeCampaignFilter(() => setCampaignCreatorFilter(value))
                      }
                      options={campaignCreatorFilterOptions}
                    />
                  </>
                )}
              </>
            }
            moreFilters={{
              label: filterBarLabels(t).more,
              activeCount: [
                !businessDeveloperViewer && campaignTimeFilter.preset !== "ALL",
                campaignSortChoice !== DEFAULT_CAMPAIGN_SORT_CHOICE,
              ].filter(Boolean).length,
              content: (
                <>
                  {businessDeveloperViewer ? null : createdTimeFilter}
                  {campaignSortFilter}
                </>
              ),
            }}
            reset={{
              label: filterBarLabels(t).reset,
              onClick: resetCampaignFilters,
              disabled: campaignFiltersAreDefault,
            }}
          />
          {campaignPageQuery.error && !campaignPageData ? (
            <TkPanelBody>
              <TkAlert tone="danger">
                {campaignPageQuery.error.message ||
                  t("common.operationFailed", { message: t("common.unknown") })}
              </TkAlert>
              <TkCluster>
                <TkButton
                  type="button"
                  variant="secondary"
                  onClick={() => void campaignPageQuery.refetch()}
                >
                  {t("common.retry")}
                </TkButton>
              </TkCluster>
            </TkPanelBody>
          ) : !campaignPageData ? (
            <TkPanelBody>
              <TkLoadingState label={t("common.loading")} />
            </TkPanelBody>
          ) : visibleCampaigns.length === 0 ? (
            <TkPanelBody>
              <TkEmptyState
                title={t("ecommerce.affiliateCampaign.noCampaignsForFilters")}
                action={
                  <TkButton type="button" variant="secondary" onClick={resetCampaignFilters}>
                    {filterBarLabels(t).reset}
                  </TkButton>
                }
              />
            </TkPanelBody>
          ) : (
            <TkTableFrame variant="embedded">
              <table className="affiliate-campaign-table">
                <thead>
                  <tr>
                    <th className="affiliate-campaign-table-col-campaign">
                      {t("ecommerce.affiliateCampaign.campaign")}
                    </th>
                    <th>{t("ecommerce.affiliateCampaign.shopAndMarket")}</th>
                    <th className="tk-v1-table-cell-shrink">
                      {t("ecommerce.affiliateCampaign.statusLabel")}
                    </th>
                    <th className="tk-v1-table-cell-numeric">
                      {t("ecommerce.affiliateCampaign.dailyTarget")}
                    </th>
                    <th>{t("ecommerce.affiliateCampaign.selectionBoundary")}</th>
                    <th className="tk-v1-table-cell-shrink">
                      {t("ecommerce.affiliateCampaign.createdByLabel")}
                    </th>
                    <th>{t("ecommerce.affiliateCampaign.product")}</th>
                    <th
                      className="tk-v1-table-cell-shrink tk-v1-table-cell-end"
                      aria-label={t("ecommerce.affiliateCampaign.openDetail")}
                    />
                  </tr>
                </thead>
                <tbody>
                  {visibleCampaigns.map((campaign) => {
                    const campaignShop = shops.find((shop) => shop.id === campaign.shopId);
                    const campaignShopLabel = campaignShopDisplayName(
                      campaignShop,
                      campaign.shopId,
                    );
                    const campaignProductTitle = campaign.productSnapshot?.title?.trim() ?? "";
                    const isJustCreated = onboardingState.lastCreatedCampaignId === campaign.id;
                    return (
                      <TkInteractiveTableRow
                        key={campaign.id}
                        data-tutorial-id="affiliate-campaign-item"
                        className={isJustCreated ? "affiliate-quickstart-row-highlight" : undefined}
                        onActivate={() => setSelectedCampaignId(campaign.id)}
                      >
                        <td>
                          <div className="affiliate-quickstart-badge-row">
                            <strong
                              className="tk-v1-table-record-name affiliate-campaign-table-name"
                              title={campaign.name}
                            >
                              {campaign.name}
                            </strong>
                            {campaign.searchYield.needsAttention && (
                              <TkBadge
                                tone="warning"
                                title={t("ecommerce.affiliateCampaign.lowYield.listBadgeTitle")}
                              >
                                {t("ecommerce.affiliateCampaign.lowYield.listBadge")}
                              </TkBadge>
                            )}
                            {isJustCreated && (
                              <TkBadge tone="success">
                                {t("onboardingAffiliate.justCreatedBadge")}
                              </TkBadge>
                            )}
                          </div>
                          <TkText
                            as="div"
                            tone="muted"
                            size="supporting"
                            className="tk-v1-table-cell-shrink"
                          >
                            {t("ecommerce.affiliateCampaign.templateVersion", {
                              version: campaign.templateVersion,
                            })}{" "}
                            ·{" "}
                            {campaignSortChoice === "UPDATED_DESC"
                              ? t("ecommerce.affiliateCampaign.updatedAtLine", {
                                  time: formatDateTime(campaign.updatedAt),
                                })
                              : t("ecommerce.affiliateCampaign.createdAtLine", {
                                  time: formatDateTime(campaign.createdAt),
                                })}
                          </TkText>
                        </td>
                        <td>
                          <TkPrivate
                            as="strong"
                            className="tk-v1-table-record-name affiliate-campaign-table-shop"
                            title={campaignShopLabel.text}
                            sensitive={campaignShopLabel.sensitive}
                          >
                            {campaignShopLabel.text}
                          </TkPrivate>
                          <TkText as="div" tone="muted" size="supporting">
                            {campaign.market}
                          </TkText>
                        </td>
                        <td className="tk-v1-table-cell-shrink">
                          <TkBadge tone={campaignStatusTone(campaign.status)}>
                            {campaignStatusLabel(campaign.status, t)}
                          </TkBadge>
                        </td>
                        <td className="tk-v1-table-cell-numeric">
                          <strong>{formatNumber(campaign.dailyOutreachTarget)}</strong>
                          <TkText as="div" tone="muted" size="supporting">
                            {t("ecommerce.affiliateCampaign.messagesPerDayShort")}
                          </TkText>
                        </td>
                        <td className="affiliate-campaign-table-boundary">
                          <strong>
                            {campaignStrategyLabel(campaign.selectionPolicy.strategy, t)}
                          </strong>
                          <TkText as="div" tone="muted" size="supporting">
                            {campaignRuleSummary(campaign, t)}
                          </TkText>
                        </td>
                        <td className="tk-v1-table-cell-shrink">
                          {campaignCreatorLabel(campaign, t)}
                        </td>
                        <td>
                          <ProductTableCell
                            title={campaignProductTitle}
                            imageUrl={campaign.productSnapshot?.coverImage}
                            skus={campaign.productSnapshot?.sellerSkus}
                            skuLabel={t("ecommerce.affiliateCampaign.skuLabel")}
                            productId={campaignLeadProductId(campaign)}
                            productIdLabel={t("ecommerce.affiliateCampaign.productIdLabel")}
                          />
                        </td>
                        <td className="tk-v1-table-cell-shrink tk-v1-table-cell-end">
                          <ChevronRightIcon />
                        </td>
                      </TkInteractiveTableRow>
                    );
                  })}
                </tbody>
              </table>
            </TkTableFrame>
          )}
          <TkPanelFooter>
            <TkPagination
              {...paginationLabels(t)}
              summary={paginationSummary(t, {
                page: campaignPage,
                pageSize: CAMPAIGNS_PER_PAGE,
                shown: visibleCampaigns.length,
                total: campaignTotalCount,
              })}
              page={campaignPage}
              pageCount={campaignPageCount}
              onPageChange={setCampaignPage}
            />
          </TkPanelFooter>
        </TkPanel>
      )}

      <Modal
        isOpen={Boolean(selectedCampaign)}
        onClose={() => setSelectedCampaignId("")}
        title={
          selectedCampaign
            ? `${selectedCampaign.name} - ${maskedIfSensitive(
                selectedCampaignShopLabel.text,
                selectedCampaignShopLabel.sensitive,
                privacyMode,
              )}`
            : t("ecommerce.affiliateCampaign.detailTitle")
        }
        hideHeader
        padding="none"
        size="2xl"
        portal
        className="affiliate-campaign-detail-modal"
      >
        {selectedCampaign && (
          <>
            <TkModalHeader
              title={selectedCampaign.name}
              meta={
                <>
                  <TkBadge tone={campaignStatusTone(selectedCampaign.status)}>
                    {campaignStatusLabel(selectedCampaign.status, t)}
                  </TkBadge>
                  <TkText tone="muted" size="supporting">
                    {t("ecommerce.affiliateCampaign.templateVersion", {
                      version: selectedCampaign.templateVersion,
                    })}
                  </TkText>
                </>
              }
              actions={
                <>
                  {campaignSkipsDirectMessage(selectedCampaign.firstTouchMode) ? null : (
                    <TkButton
                      type="button"
                      variant="ghost"
                      aria-expanded={messageTemplateOpen}
                      onClick={() => setMessageTemplateOpen((open) => !open)}
                    >
                      {messageTemplateOpen
                        ? t("ecommerce.affiliateCampaign.hideFirstMessage")
                        : t("ecommerce.affiliateCampaign.viewFirstMessage")}
                    </TkButton>
                  )}
                  {selectedCampaign.collaborationInvitationText && (
                    <TkButton
                      type="button"
                      variant="ghost"
                      aria-expanded={invitationTextOpen}
                      onClick={() => setInvitationTextOpen((open) => !open)}
                    >
                      {invitationTextOpen
                        ? t("ecommerce.affiliateCampaign.hideInvitationText")
                        : t("ecommerce.affiliateCampaign.viewInvitationText")}
                    </TkButton>
                  )}
                  {selectedCampaignIsCreatorList && (
                    <AffiliateCampaignCreatorListToggle
                      open={creatorListOpen}
                      progress={selectedCreatorListProgress}
                      onToggle={() => setCreatorListOpen((open) => !open)}
                    />
                  )}
                  {selectedCampaign.searchPlanGuidance?.trim() && (
                    <AffiliateCampaignGuidanceToggle
                      open={guidanceChecklistOpen}
                      checklist={selectedCampaignInterpretation?.checklist ?? null}
                      onToggle={() => setGuidanceChecklistOpen((open) => !open)}
                    />
                  )}
                  {campaignDetailActions}
                </>
              }
            />
            <TkModalBody scroll>
              <LoadedListBackToTop
                enabled={
                  searchWorkspaceView === "conditions"
                    ? activeSearchPlanPageBuffer.loadedMore
                    : activeCreatorStatePageBuffer.loadedMore
                }
              />
              <TkFormStack gap="lg">
                {selectedCampaign.searchYield.needsAttention && (
                  <AffiliateCampaignLowYieldNotice
                    facts={{
                      zeroYieldRounds: selectedCampaign.searchYield.zeroYieldRounds,
                      scanned: selectedCampaign.searchYield.scanned,
                      slowedUntil: selectedCampaign.searchYield.slowedUntil,
                    }}
                    keeping={acknowledgeLowYieldState.loading}
                    onEdit={() => openEdit(selectedCampaign)}
                    onKeep={() => void keepLowYieldCampaign(selectedCampaign.id)}
                  />
                )}
                <TkPanel
                  as="section"
                  padding="none"
                  data-tutorial-id="affiliate-campaign-detail-overview"
                >
                  <TkPanelBody>
                    <TkFormStack>
                      <TkKeyValueList
                        items={[
                          {
                            id: "shop",
                            label: t("ecommerce.affiliateCampaign.shop"),
                            value: (
                              <>
                                <TkPrivate
                                  as="strong"
                                  sensitive={selectedCampaignShopLabel.sensitive}
                                >
                                  {selectedCampaignShopLabel.text}
                                </TkPrivate>
                                {selectedCampaignShop?.alias?.trim() &&
                                  selectedCampaignShop.shopName?.trim() &&
                                  selectedCampaignShop.alias.trim() !==
                                    selectedCampaignShop.shopName.trim() && (
                                    <>
                                      {" "}
                                      <TkText tone="muted" size="supporting">
                                        <TkPrivate>
                                          {selectedCampaignShop.shopName.trim()}
                                        </TkPrivate>
                                      </TkText>
                                    </>
                                  )}
                              </>
                            ),
                          },
                          {
                            id: "market",
                            label: t("ecommerce.affiliateCampaign.marketAndTimeZone"),
                            value: `${selectedCampaign.market} · ${selectedCampaign.resolvedTimeZone}`,
                          },
                          {
                            id: "product",
                            label: t("ecommerce.affiliateCampaign.product"),
                            value: (
                              <ProductTableCell
                                title={selectedCampaign.productSnapshot?.title}
                                imageUrl={selectedCampaign.productSnapshot?.coverImage}
                                skus={selectedCampaign.productSnapshot?.sellerSkus}
                                skuLabel={t("ecommerce.affiliateCampaign.skuLabel")}
                                productId={campaignLeadProductId(selectedCampaign)}
                                productIdLabel={t("ecommerce.affiliateCampaign.productIdLabel")}
                              />
                            ),
                          },
                        ]}
                      />
                      <TkCluster>
                        <TkBadge
                          tone="info"
                          title={t(
                            `ecommerce.affiliateCampaign.pacing.${selectedCampaign.outreachPacingMode === GQL.AffiliateCampaignOutreachPacingMode.Fast ? "fastHint" : "uniformHint"}`,
                          )}
                        >
                          {t(
                            `ecommerce.affiliateCampaign.pacing.${selectedCampaign.outreachPacingMode === GQL.AffiliateCampaignOutreachPacingMode.Fast ? "fast" : "uniform"}`,
                          )}
                        </TkBadge>
                        <TkBadge tone="info">
                          {campaignStrategyLabel(selectedCampaign.selectionPolicy.strategy, t)}
                        </TkBadge>
                        <TkBadge tone="info">
                          {t("ecommerce.affiliateCampaign.createdByValue", {
                            creator: campaignCreatorLabel(selectedCampaign, t),
                          })}
                        </TkBadge>
                        <TkBadge
                          tone={
                            selectionReadiness == null
                              ? "neutral"
                              : selectionReadiness.ready
                                ? "success"
                                : "warning"
                          }
                          title={
                            selectionReadiness == null
                              ? t("ecommerce.affiliateCampaign.checkingReadiness")
                              : selectionReadiness.ready
                                ? t("ecommerce.affiliateCampaign.ready")
                                : campaignReadinessMessage(selectionReadiness.reasonCode, t)
                          }
                        >
                          {selectionReadiness == null
                            ? t("ecommerce.affiliateCampaign.checkingReadiness")
                            : selectionReadiness.ready
                              ? t("ecommerce.affiliateCampaign.ready")
                              : campaignReadinessMessage(selectionReadiness.reasonCode, t)}
                        </TkBadge>
                        <TkBadge>
                          {t("ecommerce.affiliateCampaign.ordinaryCommissionRate")} ·{" "}
                          {affiliateCampaignCommissionRange(
                            selectedCampaign.products.map(
                              (product) => product.commissionRatePercent,
                            ),
                          )}
                        </TkBadge>
                        <TkBadge>
                          {t("ecommerce.affiliateCampaign.shopAdsCommissionRate")} ·{" "}
                          {affiliateCampaignCommissionRange(
                            selectedCampaign.products.map(
                              (product) =>
                                product.shopAdsCommissionRatePercent ??
                                product.commissionRatePercent,
                            ),
                          )}
                        </TkBadge>
                        {selectedCampaign.reachProtectedCreators && (
                          <TkBadge>
                            {t("ecommerce.affiliateCampaign.reachProtectedCreators")}
                          </TkBadge>
                        )}
                        {selectedCampaign.excludeOtherBusinessDevelopersCreators && (
                          <TkBadge>
                            {t("ecommerce.affiliateCampaign.excludeOtherBdCreators")}
                          </TkBadge>
                        )}
                        {selectedCampaign.selectionPolicy.strategy !==
                          GQL.AffiliateCampaignSelectionStrategy.CreatorList && (
                          <TkBadge>
                            {t("ecommerce.affiliateCampaign.verticalCreatorsOnly")}:{" "}
                            {t(
                              selectedCampaign.verticalCreatorsOnly
                                ? "ecommerce.affiliateCampaign.verticalCreatorsOnlyYes"
                                : "ecommerce.affiliateCampaign.verticalCreatorsOnlyNo",
                            )}
                          </TkBadge>
                        )}
                        {campaignSkipsDirectMessage(selectedCampaign.firstTouchMode) && (
                          <TkBadge>{t("ecommerce.affiliateCampaign.noDirectMessage")}</TkBadge>
                        )}
                      </TkCluster>
                    </TkFormStack>
                  </TkPanelBody>
                  {selectedCampaign.products.length > 1 ? (
                    <TkTableFrame variant="embedded">
                      <table>
                        <thead>
                          <tr>
                            <th>{t("ecommerce.affiliateCampaign.product")}</th>
                            <th className="tk-v1-table-cell-numeric">
                              {t("ecommerce.affiliateCampaign.ordinaryCommissionRate")}
                            </th>
                            <th className="tk-v1-table-cell-numeric">
                              {t("ecommerce.affiliateCampaign.shopAdsCommissionRate")}
                            </th>
                            <th className="tk-v1-table-cell-end">
                              <span className="tk-v1-label-hidden">
                                {t("ecommerce.affiliateWorkspace.copyProductPlatformId")}
                              </span>
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {selectedCampaign.products.map((product, index) => {
                            const productSummary = selectedCampaignProductSummaries.find(
                              (entry) =>
                                entry.shopId === selectedCampaign.shopId &&
                                entry.product.productId === product.productId,
                            )?.product;
                            return (
                              <tr key={product.productId}>
                                <td>
                                  <ProductTableCell
                                    title={productSummary?.title || `Product ${index + 1}`}
                                    imageUrl={productSummary?.coverImage}
                                    skus={
                                      productSummary?.skus?.[0]?.sellerSku
                                        ? [productSummary.skus[0].sellerSku]
                                        : undefined
                                    }
                                    skuLabel={t("ecommerce.affiliateCampaign.skuLabel")}
                                    productId={product.productId}
                                    productIdLabel={t("ecommerce.affiliateCampaign.productIdLabel")}
                                  />
                                </td>
                                <td className="tk-v1-table-cell-numeric">
                                  {affiliateCampaignCommissionRange([
                                    product.commissionRatePercent,
                                  ])}
                                </td>
                                <td className="tk-v1-table-cell-numeric">
                                  {affiliateCampaignCommissionRange([
                                    product.shopAdsCommissionRatePercent ??
                                      product.commissionRatePercent,
                                  ])}
                                </td>
                                <td className="tk-v1-table-cell-end">
                                  <TkButton
                                    type="button"
                                    size="sm"
                                    variant="ghost"
                                    leadingIcon={<CopyIcon />}
                                    title={product.productId}
                                    onClick={() => void copyCampaignProductId(product.productId)}
                                  >
                                    {t("ecommerce.affiliateWorkspace.copyProductPlatformId")}
                                  </TkButton>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </TkTableFrame>
                  ) : null}
                </TkPanel>

                {messageTemplateOpen &&
                  !campaignSkipsDirectMessage(selectedCampaign.firstTouchMode) && (
                    <TkPanel
                      as="section"
                      variant="subtle"
                      padding="none"
                      aria-label={t("ecommerce.affiliateCampaign.firstMessage")}
                    >
                      <TkPanelHeader
                        title={
                          <>
                            {t("ecommerce.affiliateCampaign.firstMessage")}{" "}
                            <TkInfoTip
                              label={t("ecommerce.affiliateCampaign.firstMessageTooltip")}
                            />
                          </>
                        }
                        actions={
                          <TkButton
                            type="button"
                            size="sm"
                            variant="secondary"
                            onClick={() => void copyFirstMessage()}
                          >
                            {t("ecommerce.affiliateCampaign.copyFirstMessage")}
                          </TkButton>
                        }
                      />
                      <TkPanelBody>
                        <TkText as="p" measure>
                          {selectedCampaign.messageTemplateText}
                        </TkText>
                      </TkPanelBody>
                    </TkPanel>
                  )}

                {invitationTextOpen && selectedCampaign.collaborationInvitationText && (
                  <TkPanel
                    as="section"
                    variant="subtle"
                    padding="none"
                    aria-label={t("ecommerce.affiliateCampaign.invitationText")}
                  >
                    <TkPanelHeader
                      title={
                        <>
                          {t("ecommerce.affiliateCampaign.invitationText")}{" "}
                          <TkInfoTip
                            label={t("ecommerce.affiliateCampaign.invitationTextTooltip")}
                          />
                        </>
                      }
                    />
                    <TkPanelBody>
                      <TkText as="p" measure>
                        {selectedCampaign.collaborationInvitationText}
                      </TkText>
                    </TkPanelBody>
                  </TkPanel>
                )}

                {creatorListOpen && selectedCampaignIsCreatorList && (
                  <AffiliateCampaignCreatorListPanel
                    key={selectedCampaign.id}
                    campaignId={selectedCampaign.id}
                    progress={selectedCreatorListProgress}
                    stopReason={latestExecution?.stopReason}
                  />
                )}

                {guidanceChecklistOpen && selectedCampaign.searchPlanGuidance?.trim() && (
                  <AffiliateCampaignGuidanceSummary
                    loading={guidanceInterpretationQuery.loading && !selectedCampaignInterpretation}
                    interpretation={selectedCampaignInterpretation}
                  />
                )}
                <TkStatGrid>
                  <TkMetric
                    label={t("ecommerce.affiliateCampaign.campaignTodayReachout")}
                    value={campaignRatioValue(
                      latestExecution?.counters.sent ?? 0,
                      latestExecution?.effectiveTarget ?? selectedCampaign.dailyOutreachTarget,
                      t("ecommerce.affiliateCampaign.todayTargetUnit"),
                    )}
                    note={campaignTodayReachoutSupportingText(
                      latestExecution,
                      selectedCampaign.dailyOutreachTarget,
                      selectedCampaign.outreachPacingMode,
                      t,
                      deliveryRetryReasons.length > 0,
                    )}
                    delta={
                      quotaStatus && hasStallProblem(quotaStatus.checks)
                        ? t("ecommerce.affiliateCampaign.quota.diagnosis.todayShort")
                        : undefined
                    }
                    deltaTone="warning"
                  />
                  <TkMetric
                    label={t("ecommerce.affiliateCampaign.campaignLifetimeReachout")}
                    value={campaignRatioValue(
                      summary?.lifetimeReachedOut ?? 0,
                      summary?.activeDayCount ?? 0,
                      t("ecommerce.affiliateCampaign.activeDaysUnit"),
                    )}
                    note={t("ecommerce.affiliateCampaign.lifetimeReachoutDescription")}
                  />
                  <TkMetric
                    label={t("ecommerce.affiliateCampaign.shopTodayReachout")}
                    value={campaignRatioValue(
                      summary?.shopDailyCapacity?.countedOutreachCount ?? 0,
                      summary?.shopDailyCapacity?.effectiveDailyLimit ?? null,
                      t("ecommerce.affiliateCampaign.shopCapacityUnit"),
                    )}
                    note={
                      summary?.shopDailyCapacity?.effectiveDailyLimit == null
                        ? t("ecommerce.affiliateCampaign.dailyCreatorOutreachLimitRequired")
                        : summary.shopDailyCapacity?.circuitOpenUntil
                          ? t("ecommerce.affiliateCampaign.shopCircuitUntil", {
                              time: formatDateTime(summary.shopDailyCapacity.circuitOpenUntil),
                            })
                          : t("ecommerce.affiliateCampaign.shopCapacityRemaining", {
                              count: summary.shopDailyCapacity?.remainingOutreachCapacity ?? 0,
                            })
                    }
                  />
                </TkStatGrid>
                <AffiliateCampaignStallDiagnosis
                  data={quotaStatus}
                  loading={quotaStatusQuery.loading}
                  failed={Boolean(quotaStatusQuery.error)}
                  nowMs={Date.now()}
                  canEdit={!isTerminalCampaignStatus(selectedCampaign.status)}
                  lowYieldNoticeShown={selectedCampaign.searchYield.needsAttention}
                  onEdit={() => openEdit(selectedCampaign, 2)}
                />
                {quotaStatus && (
                  <AffiliateCampaignOutreachQuotaCard
                    quota={quotaStatus.quota}
                    timeZone={quotaStatus.timeZone}
                  />
                )}

                <CampaignFunnel
                  screeningBreakdown={
                    screeningQuery.error
                      ? undefined
                      : screeningQuery.data?.affiliateCampaignScreeningBreakdown
                  }
                  screeningUnavailable={Boolean(screeningQuery.error)}
                  counters={summary?.counters}
                  selectionStrategy={latestExecution?.selectionStrategy}
                  counterSchemaVersion={latestExecution?.counterSchemaVersion ?? 3}
                  deliveryFailureReasons={summary?.deliveryFailureReasons ?? []}
                  weeklyQuotaMayBeFull={quotaStatus ? weeklyQuotaHoldsBack(quotaStatus.checks) : false}
                  searchPlanCount={latestExecution?.searchPlanExecutions?.length ?? 0}
                  onOpenSentCreators={showSentCreators}
                  t={t}
                />

                <TkPanel
                  as="section"
                  padding="none"
                  clip
                  className="affiliate-campaign-search-plan-panel data-card-hover"
                  data-tutorial-id="affiliate-campaign-detail-operations"
                >
                  <div
                    ref={searchWorkspaceRef}
                    className={`affiliate-campaign-search-workspace${
                      searchWorkspaceView === "creators" ? " is-detail" : ""
                    }`}
                  >
                    <div className="affiliate-campaign-search-workspace-track">
                      <div
                        className="affiliate-campaign-search-workspace-pane is-conditions"
                        aria-hidden={searchWorkspaceView !== "conditions"}
                        inert={searchWorkspaceView !== "conditions" ? true : undefined}
                      >
                        <div className="affiliate-campaign-section-heading">
                          <div>
                            <span>{t("ecommerce.affiliateCampaign.dynamicDiscoveryEyebrow")}</span>
                            <h3>{t("ecommerce.affiliateCampaign.searchPlanPerformance")}</h3>
                            <p>
                              {t("ecommerce.affiliateCampaign.searchPlanPerformanceDescription")}
                            </p>
                          </div>
                          <button
                            type="button"
                            className="affiliate-campaign-search-forward"
                            onClick={showCampaignCreators}
                          >
                            {t("ecommerce.affiliateCampaign.viewCampaignCreators")}
                            <span aria-hidden="true">→</span>
                          </button>
                        </div>
                        {searchPlanSummaries.length ? (
                          <TkTableFrame className="affiliate-campaign-search-plan-table-wrap">
                            <table className="affiliate-campaign-search-plan-table">
                              <thead>
                                <tr>
                                  <th>{t("ecommerce.affiliateCampaign.searchPlan")}</th>
                                  <th>{t("ecommerce.affiliateCampaign.searchProgress")}</th>
                                  <th>{t("ecommerce.affiliateCampaign.searchYield")}</th>
                                  <th>{t("ecommerce.affiliateCampaign.searchFiltered")}</th>
                                  <th>{t("ecommerce.affiliateCampaign.funnel.scheduled")}</th>
                                  <th>{t("ecommerce.affiliateCampaign.deliveryOutcome")}</th>
                                </tr>
                              </thead>
                              <tbody>
                                {searchPlanSummaries.map((summaryItem) => {
                                  const plan = summaryItem.plan;
                                  const filtered =
                                    summaryItem.duplicateCount +
                                    plan.totals.protected +
                                    plan.totals.outreachPolicyBlocked +
                                    plan.totals.qualificationFailed;
                                  const openDetails = () => showSearchPlanCreators(plan.id);
                                  return (
                                    <TkInteractiveTableRow key={plan.id} onActivate={openDetails}>
                                      <td>
                                        <div className="affiliate-campaign-search-plan-select">
                                          <span>#{plan.generation}</span>
                                          <strong>
                                            {searchPlanTitle(plan, t) ??
                                              searchPlanStatusLabel(plan.status, t)}
                                          </strong>
                                          <small lang={plan.phrase?.explanationLocale || undefined}>
                                            {plan.phrase?.explanation ??
                                              t(
                                                "ecommerce.affiliateCampaign.dynamicSearchPlanGenerationDescription",
                                              )}
                                          </small>
                                          <em>
                                            {plan.discoveryRules
                                              ? campaignSearchGroupRuleSummary(
                                                  plan.discoveryRules,
                                                  t,
                                                ).join(" · ")
                                              : t(
                                                  "ecommerce.affiliateCampaign.noAdditionalProviderRules",
                                                )}
                                          </em>
                                        </div>
                                      </td>
                                      <td>
                                        <span
                                          className={`affiliate-campaign-plan-status is-${plan.status.toLowerCase()}`}
                                        >
                                          {searchPlanStatusLabel(plan.status, t)}
                                        </span>
                                        <small>
                                          {plan.pageSequence} / 50{" "}
                                          {t("ecommerce.affiliateCampaign.pagesUnit")}
                                        </small>
                                      </td>
                                      <td>
                                        <strong>{formatNumber(plan.totals.scanned)}</strong>
                                        <small>
                                          {formatNumber(plan.totals.matched)}{" "}
                                          {t("ecommerce.affiliateCampaign.uniqueCreatorsUnit")}
                                        </small>
                                      </td>
                                      <td>
                                        <strong>{formatNumber(filtered)}</strong>
                                        <small>
                                          {t(
                                            "ecommerce.affiliateCampaign.searchFilteredBreakdown",
                                            {
                                              duplicate: summaryItem.duplicateCount,
                                              protected: plan.totals.protected,
                                              policy: plan.totals.outreachPolicyBlocked,
                                              qualification: plan.totals.qualificationFailed,
                                            },
                                          )}
                                        </small>
                                      </td>
                                      <td>
                                        <strong>{formatNumber(plan.totals.scheduled)}</strong>
                                        <small>
                                          {formatNumber(plan.totals.qualified)}{" "}
                                          {t("ecommerce.affiliateCampaign.qualifiedCreatorsUnit")}
                                        </small>
                                      </td>
                                      <td>
                                        <strong>{formatNumber(summaryItem.delivery.sent)}</strong>
                                        <small>
                                          {t(
                                            "ecommerce.affiliateCampaign.searchPlanDeliveryOutcome",
                                            {
                                              sent: summaryItem.delivery.sent,
                                              failed: summaryItem.delivery.failed,
                                            },
                                          )}
                                        </small>
                                      </td>
                                    </TkInteractiveTableRow>
                                  );
                                })}
                              </tbody>
                            </table>
                          </TkTableFrame>
                        ) : (
                          <div className="affiliate-campaign-plan-waiting">
                            <strong>
                              {searchPlanStatusLabel(selectedCampaign.searchPlanning.state, t)}
                            </strong>
                            <p>
                              {t(
                                "ecommerce.affiliateCampaign.dynamicSearchPlanGenerationDescription",
                              )}
                            </p>
                          </div>
                        )}
                        {(activeSearchPlan?.status === "BLOCKED" ||
                          selectedCampaign.searchPlanning.state === "BLOCKED") && (
                          <div className="affiliate-campaign-search-plan-blocked">
                            <p>
                              {searchPlanGenerationErrorMessage(
                                activeSearchPlan?.errorCode ??
                                  selectedCampaign.searchPlanning.generationRequest?.errorCode,
                                t,
                              )}
                            </p>
                            <TkButton
                              type="button"
                              variant="primary"
                              disabled={retrySearchPlanState.loading}
                              onClick={() => void retryCurrentSearchPlan()}
                            >
                              {t("ecommerce.affiliateCampaign.retrySearchPlan")}
                            </TkButton>
                          </div>
                        )}
                        {activeSearchPlanPageBuffer.nextCursor && (
                          <TkButton
                            type="button"
                            variant="secondary"
                            className="affiliate-campaign-load-more"
                            disabled={searchPlansQuery.loading || loadingMoreSearchPlans}
                            onClick={() => void loadMoreSearchPlans()}
                          >
                            {t("ecommerce.affiliateCampaign.loadMoreSearchPlans")}
                          </TkButton>
                        )}
                      </div>

                      <div
                        className="affiliate-campaign-search-workspace-pane is-creators"
                        aria-hidden={searchWorkspaceView !== "creators"}
                        inert={searchWorkspaceView !== "creators" ? true : undefined}
                      >
                        <div className="affiliate-campaign-search-detail-heading">
                          {currentSearchPlan ? (
                            <button
                              type="button"
                              className="affiliate-campaign-search-back"
                              onClick={openSearchConditions}
                            >
                              <span aria-hidden="true">←</span>
                              {t("ecommerce.affiliateCampaign.backToSearchConditions")}
                            </button>
                          ) : !selectedCampaignIsCreatorList ? (
                            <button
                              type="button"
                              className="affiliate-campaign-search-forward"
                              onClick={openSearchConditions}
                            >
                              {t("ecommerce.affiliateCampaign.browseSearchConditions")}
                              <span aria-hidden="true">→</span>
                            </button>
                          ) : null}
                          <div className="affiliate-campaign-section-heading">
                            <div>
                              <span>{t("ecommerce.affiliateCampaign.creatorPipeline")}</span>
                              <h3>{t("ecommerce.affiliateCampaign.creatorStates")}</h3>
                              <p>
                                {currentSearchPlan?.phrase
                                  ? t("ecommerce.affiliateCampaign.creatorStatesForSearchPlan", {
                                      generation: currentSearchPlan.generation,
                                      phrase: searchPlanTitle(currentSearchPlan, t),
                                    })
                                  : t("ecommerce.affiliateCampaign.creatorStatesForAllSearchPlans")}
                              </p>
                            </div>
                            {currentSearchPlan && (
                              <span className="affiliate-campaign-selected-plan-chip">
                                #{currentSearchPlan.generation} ·{" "}
                                {searchPlanTitle(currentSearchPlan, t)}
                              </span>
                            )}
                          </div>
                        </div>
                        <TkFilterBar
                          label={filterBarLabels(t).label}
                          filters={
                            <>
                              <TkCheckbox
                                label={t("ecommerce.affiliateCampaign.sentCreatorsPreset")}
                                checked={isSentCreatorStatePreset(stateStatuses)}
                                onChange={() => setStateStatuses(toggleSentCreatorStatePreset)}
                              />
                              <CampaignStateFilterGroup
                                label={t("ecommerce.affiliateCampaign.filterState")}
                                options={stateStatusOptions.map((status) => ({
                                  value: status,
                                  label: campaignStateLabel(status, t),
                                }))}
                                selected={stateStatuses}
                                onToggle={(status) =>
                                  setStateStatuses((current) => toggleValue(current, status))
                                }
                              />
                              <CampaignStateFilterGroup
                                label={t("ecommerce.affiliateCampaign.eligibilityCategoryFilter")}
                                options={eligibilityCategoryOptions.map((category) => ({
                                  value: category,
                                  label: eligibilityCategoryLabel(category, t),
                                }))}
                                selected={eligibilityCategories}
                                onToggle={(category) =>
                                  setEligibilityCategories((current) =>
                                    toggleValue(current, category),
                                  )
                                }
                              />
                            </>
                          }
                          moreFilters={{
                            label: filterBarLabels(t).more,
                            activeCount: eligibilityReasons.length > 0 ? 1 : 0,
                            content: (
                              <CampaignStateFilterGroup
                                label={t("ecommerce.affiliateCampaign.reasonFilter")}
                                options={eligibilityReasonOptions.map((reason) => ({
                                  value: reason,
                                  label: eligibilityReasonLabel(reason, t),
                                }))}
                                selected={eligibilityReasons}
                                onToggle={(reason) =>
                                  setEligibilityReasons((current) => toggleValue(current, reason))
                                }
                              />
                            ),
                          }}
                          reset={{
                            label: filterBarLabels(t).reset,
                            disabled:
                              stateStatuses.length === 0 &&
                              eligibilityCategories.length === 0 &&
                              eligibilityReasons.length === 0,
                            onClick: () => {
                              setStateStatuses([]);
                              setEligibilityCategories([]);
                              setEligibilityReasons([]);
                            },
                          }}
                        />
                        <TkTableFrame className="affiliate-campaign-state-table-wrap">
                          <table className="affiliate-campaign-state-table">
                            <thead>
                              <tr>
                                <th>{t("ecommerce.affiliateCampaign.creator")}</th>
                                <th className="tk-v1-table-cell-numeric">
                                  {t("ecommerce.affiliateCampaign.followers")}
                                </th>
                                <th>{t("ecommerce.affiliateCampaign.outreachStatus")}</th>
                                <th>{t("ecommerce.affiliateCampaign.sentAt")}</th>
                                <th>{t("ecommerce.affiliateCampaign.creatorResponse")}</th>
                                <th>{t("ecommerce.affiliateCampaign.selectionBasis")}</th>
                              </tr>
                            </thead>
                            <tbody>
                              {activeCreatorStatePageBuffer.items.map((state) => (
                                <CampaignCreatorStateRow
                                  key={state.id}
                                  state={state}
                                  t={t}
                                  waitingForTargetCollaborationQuota={Boolean(
                                    targetCollaborationQuota?.active,
                                  )}
                                  onOpen={() =>
                                    setSelectedCreatorDetail(campaignCreatorDetailItem(state))
                                  }
                                />
                              ))}
                            </tbody>
                            {creatorStatesNextCursor && (
                              <tfoot>
                                <tr
                                  ref={setLoadMoreSentinel}
                                  className="affiliate-campaign-state-table-more"
                                >
                                  <td colSpan={6}>
                                    {loadingMoreCreatorStates ? (
                                      <LoadingSpinner
                                        variant="inline"
                                        label={t(
                                          "ecommerce.affiliateCampaign.loadingCreatorStates",
                                        )}
                                      />
                                    ) : (
                                      <TkButton
                                        type="button"
                                        variant="secondary"
                                        size="sm"
                                        onClick={() => void loadMoreCreatorStates()}
                                      >
                                        {t("ecommerce.affiliateCampaign.loadMoreCreators")}
                                      </TkButton>
                                    )}
                                  </td>
                                </tr>
                              </tfoot>
                            )}
                          </table>
                          {creatorStatesViewState === "loading" && (
                            <LoadingSpinner
                              variant="inline"
                              label={t("ecommerce.affiliateCampaign.loadingCreatorStates")}
                            />
                          )}
                          {creatorStatesViewState === "error" && (
                            <div
                              className="affiliate-campaign-table-empty affiliate-campaign-table-error"
                              role="alert"
                            >
                              <span>
                                {t("ecommerce.affiliateCampaign.creatorStatesLoadFailed")}
                              </span>
                              <TkButton
                                type="button"
                                variant="secondary"
                                onClick={() => void creatorStatesQuery.refetch()}
                              >
                                {t("ecommerce.affiliateCampaign.retryCreatorStates")}
                              </TkButton>
                            </div>
                          )}
                          {creatorStatesViewState === "empty" && (
                            <div className="affiliate-campaign-table-empty">
                              {t("ecommerce.affiliateCampaign.noCreatorStates")}
                            </div>
                          )}
                        </TkTableFrame>
                        {selectedCampaign.selectionPolicy.strategy ===
                          GQL.AffiliateCampaignSelectionStrategy.AiPreApproval && (
                          <p className="affiliate-campaign-state-table-footnote form-hint">
                            {t("ecommerce.affiliateCampaign.preApprovalDisclaimer")}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </TkPanel>
              </TkFormStack>
            </TkModalBody>
          </>
        )}
      </Modal>

      {selectedCreatorDetail && (
        <CreatorRelationshipDetailModal
          item={selectedCreatorDetail}
          selectedShopId={selectedCampaign?.shopId ?? ""}
          // Campaigns are supervision work: a BD-only member never reaches this page.
          businessDeveloperOnly={false}
          onClose={() => setSelectedCreatorDetail(null)}
        />
      )}

      <Modal
        isOpen={wizardOpen}
        onClose={() => {
          if (!writeCampaignState.loading) {
            setWizardOpen(false);
            setGuidedMode(false);
          }
        }}
        title={t(
          editingCampaignId
            ? "ecommerce.affiliateCampaign.editWizardTitle"
            : "ecommerce.affiliateCampaign.wizardTitle",
        )}
        size={guidedMode && !editingCampaignId ? "xl" : "2xl"}
        portal
        className={
          guidedMode && !editingCampaignId
            ? "affiliate-campaign-wizard affiliate-campaign-wizard-guided"
            : "affiliate-campaign-wizard"
        }
        preventBackdropClose={writeCampaignState.loading}
        hideHeader
        padding="none"
      >
        <TkModalHeader
          eyebrow={
            isGuidedActive ? (
              <GuidedBackButton
                label={t("onboardingAssistant.backToAssistantBtn")}
                data-testid="affiliate-guided-back-to-assistant"
                onClick={() => {
                  setWizardOpen(false);
                  setGuidedMode(false);
                  openOnboardingAssistant(null);
                }}
              />
            ) : undefined
          }
          title={t(
            editingCampaignId
              ? "ecommerce.affiliateCampaign.editWizardTitle"
              : "ecommerce.affiliateCampaign.wizardTitle",
          )}
        />
        <TkModalSteps
          data-tutorial-id="affiliate-campaign-wizard-stages"
          label={t(
            editingCampaignId
              ? "ecommerce.affiliateCampaign.editWizardTitle"
              : "ecommerce.affiliateCampaign.wizardTitle",
          )}
          steps={campaignWizardSteps(t)}
          current={String(wizardStep)}
        />
        {!editingCampaignId &&
          (guidedMode ||
            shops.length === 0 ||
            (showAffiliateAiOffNotice && !(wizardStep === 4 && isGuidedActive)) ||
            (selectedShop &&
              selectedShopPrereqIssues.blocksCampaign &&
              (!canAutoFixShopPrereqs || prereqAutoFixFailed))) && (
            <div className="affiliate-campaign-guided-stack">
              {guidedMode &&
                (() => {
                  const stepCopy = guidedStepCopyKeys(wizardStep);
                  return (
                    <div
                      className="affiliate-campaign-guided-banner"
                      data-testid="affiliate-guided-banner"
                      data-guided-step={wizardStep}
                    >
                      <div className="affiliate-campaign-guided-banner-copy">
                        <div className="affiliate-campaign-guided-banner-head">
                          <span className="affiliate-campaign-guided-step-pill">
                            {t("onboardingAffiliate.guidedBadge", { step: wizardStep })}
                          </span>
                          <strong>{t(stepCopy.titleKey)}</strong>
                        </div>
                        <p>{t(stepCopy.bodyKey)}</p>
                        <p data-testid="affiliate-guided-split-hint">
                          {t("onboardingAffiliate.guidedSplitHint")}
                        </p>
                      </div>
                      <div className="affiliate-campaign-guided-banner-actions">
                        {wizardStep === 2 && (
                          <GuidedFocus
                            active={isGuidedActive && !step2Ready}
                            label={t("onboardingAssistant.coachStep2ApplyDefaults")}
                            placement="bottom"
                            align="end"
                            inline
                          >
                            <TkButton
                              variant="secondary"
                              size="sm"
                              onClick={applyStarterDefaults}
                              data-testid="affiliate-apply-starter-defaults"
                            >
                              {t("onboardingAffiliate.applyStarterDefaults")}
                            </TkButton>
                          </GuidedFocus>
                        )}
                        <TkIconButton
                          variant="ghost"
                          size="sm"
                          label={t("onboardingAffiliate.guidedExit")}
                          onClick={() => setGuidedMode(false)}
                          data-testid="affiliate-guided-dismiss"
                        >
                          <CloseIcon size={14} />
                        </TkIconButton>
                      </div>
                    </div>
                  );
                })()}
              {shops.length === 0 && (
                <TkAlert
                  tone="warning"
                  className="affiliate-campaign-guided-alert"
                  data-testid="affiliate-no-shop-notice"
                  title={t("onboardingAffiliate.guidedNoShopTitle")}
                  actions={
                    <TkButton
                      variant="primary"
                      size="sm"
                      onClick={() => {
                        setDemoModeActive(false);
                        setFirstRunModalDismissed(false);
                        setWizardOpen(false);
                        setGuidedMode(false);
                      }}
                    >
                      {t("onboardingAffiliate.guidedNoShopCta")}
                    </TkButton>
                  }
                >
                  {t("onboardingAffiliate.guidedNoShopBody")}
                </TkAlert>
              )}
              {showAffiliateAiOffNotice &&
                (Boolean(editingCampaignId) || !canEnableAffiliateAi) &&
                !(wizardStep === 4 && isGuidedActive) && (
                <TkAlert
                  tone="info"
                  className="affiliate-campaign-guided-alert"
                  data-testid="affiliate-ai-off-notice"
                  title={t("onboardingAffiliate.aiOffNoticeTitle")}
                  actions={
                    canEnableAffiliateAi ? (
                      <TkButton
                        variant="secondary"
                        size="sm"
                        loading={enablingAffiliateAi}
                        disabled={enablingAffiliateAi}
                        onClick={() => void enableShopAffiliateAi()}
                        data-testid="affiliate-ai-enable-cta"
                      >
                        {t("onboardingAffiliate.aiOffNoticeAction")}
                      </TkButton>
                    ) : undefined
                  }
                >
                  {t("onboardingAffiliate.aiOffNoticeBody")}
                </TkAlert>
              )}
              {selectedShop &&
                selectedShopPrereqIssues.blocksCampaign &&
                (!canAutoFixShopPrereqs || prereqAutoFixFailed) && (
                  <TkAlert
                    tone="warning"
                    className="affiliate-campaign-guided-alert"
                    data-testid="affiliate-prereq-notice"
                    title={t("onboardingAffiliate.guidedPrereqTitle")}
                    actions={
                      canAutoFixShopPrereqs ? (
                        <TkButton
                          variant="secondary"
                          size="sm"
                          loading={configuringPrereqs}
                          disabled={configuringPrereqs}
                          onClick={() => void configureShopOutreachLimit()}
                          data-testid="affiliate-prereq-fix-cta"
                        >
                          {configuringPrereqs
                            ? t("onboardingAffiliate.guidedPrereqFixing")
                            : t("onboardingAffiliate.guidedPrereqAction")}
                        </TkButton>
                      ) : undefined
                    }
                  >
                    <ul className="affiliate-campaign-prereq-list">
                      {selectedShopPrereqIssues.missingDailyOutreachLimit && (
                        <li>{t("onboardingAffiliate.guidedPrereqOutreachLimit")}</li>
                      )}
                    </ul>
                  </TkAlert>
                )}
            </div>
          )}
        <TkModalBody scroll data-tutorial-id="affiliate-campaign-wizard">
          <span hidden ref={wizardBodyAnchorRef} />
          {wizardStep === 1 && (
            <div className="affiliate-campaign-wizard-grid">
              <section className="affiliate-campaign-wizard-copy">
                <span>01</span>
                <h3>{t("ecommerce.affiliateCampaign.stepShopTitle")}</h3>
                <p>{t("ecommerce.affiliateCampaign.stepShopDescription")}</p>
              </section>
              <section className="affiliate-campaign-wizard-fields">
                {/* The name comes after the products: a new Campaign's default name is rendered
                    from the shop and lead product, and a name typed before them stops it. */}
                <TkChoiceSelect
                  label={t("ecommerce.affiliateCampaign.shop")}
                  width="md"
                  value={form.shopId}
                  error={scopeFieldError("shop")}
                  onChange={(shopId) => {
                    // Only a new Campaign whose email the seller has not typed
                    // follows the shop; an edit keeps its stored address.
                    const defaultSellerContactEmail =
                      !editingCampaignId && !sellerContactEmailEdited
                        ? sellerContactDefaultEmail(sellerContactDefaults, shopId)
                        : null;
                    setForm((current) => ({
                      ...current,
                      shopId,
                      ...(defaultSellerContactEmail === null
                        ? {}
                        : { sellerContactEmail: defaultSellerContactEmail }),
                      productId: "",
                      refreshProductSnapshot: false,
                      messageProductName: "",
                      ageRanges: [],
                      audienceGender: "",
                      audienceGenderMinimum: "",
                      gmvRanges: [],
                      unitsSoldRanges: [],
                      languages: [],
                      creatorLevels: [],
                      categoryPros: [],
                    }));
                    setProductPreviews({});
                    setPendingProductResolution(null);
                  }}
                  options={shopOptions}
                  searchable
                  disabled={Boolean(editingCampaignId)}
                  searchPlaceholder={t("ecommerce.affiliateCampaign.searchShop")}
                  placeholder={t("ecommerce.affiliateCampaign.selectShop")}
                />
                {selectedShop && (
                  <div className="affiliate-campaign-derived-context">
                    <ShopIcon />
                    <span>
                      <strong>{selectedShop.region ?? "—"}</strong>
                      <small>{selectedShop.timezone}</small>
                    </span>
                    <i>{t("ecommerce.affiliateCampaign.systemDerived")}</i>
                  </div>
                )}
                <div className="affiliate-campaign-offer">
                  <span>{t("ecommerce.affiliateCampaign.offerTitle")}</span>
                  {!editingCampaignId && form.shopId && shopProducts.length > 0 && (
                    <GuidedFocus
                      active={isGuidedActive && !step1ProductReady}
                      label={t("onboardingAssistant.coachStep1PickProduct")}
                      placement="bottom"
                    >
                      <div
                        className="affiliate-shop-product-picker"
                        data-testid="affiliate-shop-product-picker"
                      >
                        <div className="affiliate-shop-product-picker-label">
                          {t("onboardingAssistant.shopProductsPickerTitle", {
                            shopName: selectedShop?.alias?.trim() || selectedShop?.shopName || "",
                          })}
                        </div>
                        <div className="affiliate-shop-product-picker-grid">
                          {shopProducts.map((item) => {
                            const selected = leadProductId === item.productId;
                            return (
                              <button
                                key={item.productId}
                                type="button"
                                className={`affiliate-shop-product-chip${selected ? " is-selected" : ""}`}
                                aria-pressed={selected}
                                title={item.title}
                                onClick={() => void selectShopProduct(item)}
                                disabled={resolveProductState.loading}
                              >
                                {item.coverImage && !privacyMode ? (
                                  <img src={resolveWebMediaSrc(item.coverImage)} alt="" />
                                ) : (
                                  <div className="affiliate-shop-product-chip-icon">
                                    <ShopIcon />
                                  </div>
                                )}
                                <span className="affiliate-shop-product-chip-copy">
                                  <TkPrivate as="strong">{item.title}</TkPrivate>
                                  <small>
                                    {item.priceMin ? `$${item.priceMin}` : ""} · ID {item.productId}
                                  </small>
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </GuidedFocus>
                  )}
                  {form.products.map((product, index) => {
                    const rowProductId = product.productId.trim();
                    const rowPreview = rowProductId
                      ? (productPreviews[rowProductId] ?? null)
                      : null;
                    const rowStatusKey = campaignProductStatusLabelKey(rowPreview?.status);
                    return (
                      // Each product owns its own id, rate, fetch and snapshot,
                      // so a resolved product sits under the id it belongs to
                      // instead of in a pile below the list.
                      <GuidedFocus
                        key={`offer-${index}`}
                        active={
                          isGuidedActive &&
                          index === 0 &&
                          !step1ProductReady &&
                          shopProducts.length === 0
                        }
                        label={t("onboardingAssistant.coachStep1PickProduct")}
                        placement="bottom"
                      >
                        <div className="affiliate-campaign-offer-item">
                          <div className="affiliate-campaign-offer-row tk-v1-form-action-row">
                            <TkField
                              ref={(node) => {
                                scopeFieldRefs.current[scopeFieldKey("productId", index)] = node;
                              }}
                              className="affiliate-campaign-offer-field"
                              width="md"
                              label={t("ecommerce.affiliateCampaign.productIdLabel")}
                              error={scopeFieldError("productId", index)}
                              value={product.productId}
                              disabled={!form.shopId}
                              onChange={(event) => {
                                updateProduct(index, { productId: event.target.value.trim() });
                                if (index === 0) {
                                  updateForm("refreshProductSnapshot", false);
                                  updateForm("messageProductName", "");
                                }
                                setPendingProductResolution(null);
                              }}
                              placeholder={t("ecommerce.affiliateCampaign.productIdPlaceholder")}
                            />
                            <TkField
                              className="affiliate-campaign-offer-field"
                              width="sm"
                              ref={(node) => {
                                scopeFieldRefs.current[scopeFieldKey("ordinaryCommission", index)] =
                                  node;
                              }}
                              label={t("ecommerce.affiliateCampaign.ordinaryCommissionColumn")}
                              error={scopeFieldError("ordinaryCommission", index)}
                              type="number"
                              min={1}
                              max={80}
                              step="0.1"
                              value={product.commissionRate}
                              onChange={(event) =>
                                updateProduct(index, { commissionRate: event.target.value })
                              }
                            />
                            <TkField
                              className="affiliate-campaign-offer-field"
                              width="sm"
                              ref={(node) => {
                                scopeFieldRefs.current[scopeFieldKey("shopAdsCommission", index)] =
                                  node;
                              }}
                              label={t("ecommerce.affiliateCampaign.shopAdsCommissionColumn")}
                              error={scopeFieldError("shopAdsCommission", index)}
                              type="number"
                              min={1}
                              max={80}
                              step="0.1"
                              value={product.shopAdsCommissionRate}
                              onChange={(event) =>
                                updateProduct(index, {
                                  shopAdsCommissionRate: event.target.value,
                                })
                              }
                            />
                            <TkButton
                              className="affiliate-campaign-fetch-button"
                              variant="secondary"
                              loading={
                                fetchingProductId === rowProductId && resolveProductState.loading
                              }
                              disabled={
                                !form.shopId || !rowProductId || resolveProductState.loading
                              }
                              onClick={() => fetchProduct(index)}
                            >
                              {fetchingProductId === rowProductId && resolveProductState.loading
                                ? t("ecommerce.affiliateCampaign.fetchingProduct")
                                : t("ecommerce.affiliateCampaign.fetchProduct")}
                            </TkButton>
                            <TkButton
                              variant="danger"
                              disabled={form.products.length < 2}
                              onClick={() => removeProduct(index)}
                            >
                              {t("ecommerce.affiliateCampaign.removeProduct")}
                            </TkButton>
                          </div>
                          {rowPreview && (
                            <article className="affiliate-campaign-product-preview">
                              {/* A plain <img>, so it cannot carry
                                RemoteMediaImage's masked branch: while masked
                                it falls back to the same empty-state box, which
                                also means the cover is never requested. */}
                              {rowPreview.coverImage && !privacyMode ? (
                                <img src={resolveWebMediaSrc(rowPreview.coverImage)} alt="" />
                              ) : (
                                <div className="affiliate-campaign-product-preview-placeholder">
                                  <ShopIcon />
                                </div>
                              )}
                              <div>
                                <span>{t("ecommerce.affiliateCampaign.productVerified")}</span>
                                <TkPrivate as="strong">{rowPreview.title}</TkPrivate>
                                <p>{rowPreview.categoryPathNames.join(" / ")}</p>
                                <small>
                                  ${rowPreview.minimumPriceUsdAmount.toFixed(2)}
                                  {rowPreview.maximumPriceUsdAmount !==
                                    rowPreview.minimumPriceUsdAmount &&
                                    ` – $${rowPreview.maximumPriceUsdAmount.toFixed(2)}`}
                                  {" · "}
                                  {rowPreview.brandName || t("ecommerce.affiliateCampaign.noBrand")}
                                  {" · "}
                                  {t("ecommerce.affiliateCampaign.snapshotObservedAt", {
                                    time: formatDateTime(rowPreview.observedAt),
                                  })}
                                </small>
                              </div>
                              {rowStatusKey && <i>{t(rowStatusKey)}</i>}
                            </article>
                          )}
                        </div>
                      </GuidedFocus>
                    );
                  })}
                  {/* Not gated on the shop: adding a row is just making space
                      to type an id. Only resolving one needs a shop. */}
                  <TkButton variant="secondary" onClick={addProduct}>
                    {t("ecommerce.affiliateCampaign.addProduct")}
                  </TkButton>
                  <small>{t("ecommerce.affiliateCampaign.offerHint")}</small>
                </div>
                {pendingProductResolution && productPreview && (
                  <div className="affiliate-campaign-product-diff">
                    <div>
                      <strong>{t("ecommerce.affiliateCampaign.productChanged")}</strong>
                      <span>
                        <TkPrivate>{productPreview.title}</TkPrivate> →{" "}
                        <TkPrivate>{pendingProductResolution.title}</TkPrivate>
                      </span>
                      <small>
                        ${productPreview.minimumPriceUsdAmount.toFixed(2)} → $
                        {pendingProductResolution.minimumPriceUsdAmount.toFixed(2)}
                      </small>
                    </div>
                    <div className="affiliate-campaign-product-diff-actions">
                      <TkButton
                        variant="secondary"
                        onClick={() => setPendingProductResolution(null)}
                      >
                        {t("common.cancel")}
                      </TkButton>
                      <TkButton
                        variant="primary"
                        onClick={() => applyProductResolution(pendingProductResolution)}
                      >
                        {t("ecommerce.affiliateCampaign.useLatestProduct")}
                      </TkButton>
                    </div>
                  </div>
                )}
                <div>
                  <div className="tk-v1-form-action-row">
                    <TkField
                      ref={(node) => {
                        scopeFieldRefs.current[scopeFieldKey("name")] = node;
                      }}
                      width="lg"
                      label={t("ecommerce.affiliateCampaign.campaignName")}
                      error={scopeFieldError("name")}
                      value={form.name}
                      onChange={(event) => {
                        setNameEdited(true);
                        updateForm("name", event.target.value);
                      }}
                      placeholder={
                        !editingCampaignId && !leadProductId
                          ? t("ecommerce.affiliateCampaign.campaignNameAutoPlaceholder")
                          : t("ecommerce.affiliateCampaign.campaignNamePlaceholder")
                      }
                      maxLength={AFFILIATE_CAMPAIGN_NAME_MAX_LENGTH}
                    />
                    {!editingCampaignId && (
                      <TkButton
                        variant="secondary"
                        loading={restoringDefaultName}
                        disabled={!form.shopId || !leadProductId || restoringDefaultName}
                        onClick={() => void restoreDefaultName()}
                      >
                        {t("ecommerce.affiliateCampaign.useDefaultCampaignName")}
                      </TkButton>
                    )}
                  </div>
                  {!editingCampaignId && (
                    <div className="form-hint">
                      {t("ecommerce.affiliateCampaign.campaignNameDefaultHint")}
                    </div>
                  )}
                </div>
                {isGuidedActive && (
                  <TkAlert
                    tone="info"
                    data-testid="affiliate-guided-step1-knowledge-tip"
                    title={t("onboardingAffiliate.step1KnowledgeTitle")}
                    actions={
                      <TkButton
                        type="button"
                        variant="secondary"
                        size="sm"
                        data-testid="affiliate-guided-open-knowledge"
                        onClick={() => {
                          setPendingReturnWizard({
                            target: "affiliate",
                            returnPath: "/commerce/affiliate/campaigns",
                          });
                          navigateFromGuide("/commerce/product-knowledge");
                        }}
                      >
                        {t("onboardingAffiliate.step1KnowledgeCta")}
                      </TkButton>
                    }
                  >
                    {t("onboardingAffiliate.step1KnowledgeBody")}
                  </TkAlert>
                )}
              </section>
            </div>
          )}

          {wizardStep === 2 && (
            <div className="affiliate-campaign-wizard-grid">
              <section className="affiliate-campaign-wizard-copy">
                <span>02</span>
                <h3>{t("ecommerce.affiliateCampaign.stepTargetTitle")}</h3>
                <p>{t("ecommerce.affiliateCampaign.stepTargetDescription")}</p>
              </section>
              <section className="affiliate-campaign-wizard-fields">
                <div className="affiliate-campaign-strategy-picker">
                  {campaignStrategyOffered(
                    access.campaignStrategies,
                    GQL.AffiliateCampaignSelectionStrategy.MarketplaceRules,
                  ) && (
                    <div className="affiliate-campaign-strategy-option">
                      <button
                        type="button"
                        className="affiliate-campaign-strategy-choice"
                        disabled={strategyLockedToCreatorList}
                        data-selected={
                          form.strategy ===
                            GQL.AffiliateCampaignSelectionStrategy.MarketplaceRules || undefined
                        }
                        onClick={() =>
                          updateForm(
                            "strategy",
                            GQL.AffiliateCampaignSelectionStrategy.MarketplaceRules,
                          )
                        }
                      >
                        <strong>{t("ecommerce.affiliateCampaign.strategyRuleTitle")}</strong>
                        <small>{t("ecommerce.affiliateCampaign.strategyRuleDescription")}</small>
                        <i>{t("ecommerce.affiliateCampaign.strategyRuleOrder")}</i>
                      </button>
                    </div>
                  )}
                  {campaignStrategyOffered(
                    access.campaignStrategies,
                    GQL.AffiliateCampaignSelectionStrategy.AiPreApproval,
                  ) && (
                    <div className="affiliate-campaign-strategy-option">
                      <button
                        type="button"
                        className="affiliate-campaign-strategy-choice"
                        disabled={!aiReadiness?.ready || strategyLockedToCreatorList}
                        aria-disabled={
                          !aiReadiness?.ready || strategyLockedToCreatorList || undefined
                        }
                        data-selected={
                          form.strategy === GQL.AffiliateCampaignSelectionStrategy.AiPreApproval ||
                          undefined
                        }
                        onClick={() =>
                          updateForm(
                            "strategy",
                            GQL.AffiliateCampaignSelectionStrategy.AiPreApproval,
                          )
                        }
                      >
                        <strong>{t("ecommerce.affiliateCampaign.strategyMlTitle")}</strong>
                        <small>{t("ecommerce.affiliateCampaign.strategyMlDescription")}</small>
                        <i>{campaignAiReadinessNote(aiReadiness, aiReadinessLoading, t)}</i>
                      </button>
                      <TkInfoTip
                        className="affiliate-campaign-strategy-info"
                        placement="bottom"
                        label={t("ecommerce.affiliateCampaign.screening.aiModeTooltip")}
                      />
                    </div>
                  )}
                  {campaignStrategyOffered(
                    access.campaignStrategies,
                    GQL.AffiliateCampaignSelectionStrategy.CreatorList,
                  ) && (
                    <div className="affiliate-campaign-strategy-option">
                      <button
                        type="button"
                        className="affiliate-campaign-strategy-choice"
                        disabled={strategyLockedToSearch}
                        data-selected={formIsCreatorList || undefined}
                        onClick={() =>
                          updateForm("strategy", GQL.AffiliateCampaignSelectionStrategy.CreatorList)
                        }
                      >
                        <strong>
                          {t("ecommerce.affiliateCampaign.creatorList.strategyTitle")}
                        </strong>
                        <small>
                          {t("ecommerce.affiliateCampaign.creatorList.strategyDescription")}
                        </small>
                        <i>{t("ecommerce.affiliateCampaign.creatorList.strategyOrder")}</i>
                      </button>
                    </div>
                  )}
                </div>
                {!formIsCreatorList && (
                  <div className="affiliate-campaign-provider-notes">
                    <div className="affiliate-campaign-capability-note">
                      <strong>
                        {capabilitiesQuery.loading
                          ? t("ecommerce.affiliateCampaign.loadingCapabilities")
                          : capabilities
                            ? t("ecommerce.affiliateCampaign.providerRulesReady", {
                                market: capabilities.market,
                              })
                            : t("ecommerce.affiliateCampaign.providerRulesUnavailable")}
                      </strong>
                      <small>{t("ecommerce.affiliateCampaign.providerRulesAuthority")}</small>
                    </div>
                    <div className="affiliate-campaign-search-boundary">
                      <strong>{t("ecommerce.affiliateCampaign.tiktokSearchConditions")}</strong>
                      <p>{t("ecommerce.affiliateCampaign.tiktokSearchConditionsDescription")}</p>
                    </div>
                  </div>
                )}
                <TkFormStack>
                  <TkChoiceSelect
                    label={t("ecommerce.affiliateCampaign.pacing.label")}
                    width="md"
                    value={form.outreachPacingMode}
                    hint={t(
                      `ecommerce.affiliateCampaign.pacing.${form.outreachPacingMode === GQL.AffiliateCampaignOutreachPacingMode.Fast ? "fastHint" : "uniformHint"}`,
                    )}
                    onChange={(value) =>
                      updateForm(
                        "outreachPacingMode",
                        value as GQL.AffiliateCampaignOutreachPacingMode,
                      )
                    }
                    options={[
                      {
                        value: GQL.AffiliateCampaignOutreachPacingMode.Uniform,
                        label: t("ecommerce.affiliateCampaign.pacing.uniform"),
                      },
                      {
                        value: GQL.AffiliateCampaignOutreachPacingMode.Fast,
                        label: t("ecommerce.affiliateCampaign.pacing.fast"),
                      },
                    ]}
                  />
                  <TkField
                    ref={(node) => {
                      targetFieldRefs.current.dailyTarget = node;
                    }}
                    label={t("ecommerce.affiliateCampaign.dailyTarget")}
                    width="xs"
                    type="number"
                    min={1}
                    value={form.dailyTarget}
                    error={
                      dailyTargetIssue
                        ? t(TARGET_STEP_ISSUE_MESSAGE_KEYS[dailyTargetIssue.code])
                        : undefined
                    }
                    onChange={(event) => updateForm("dailyTarget", event.target.value)}
                  />
                  <TkField
                    ref={(node) => {
                      targetFieldRefs.current.endDays = node;
                    }}
                    label={t("ecommerce.affiliateCampaign.endDays")}
                    suffix={t("ecommerce.affiliateCampaign.endDaysUnit")}
                    width="xs"
                    type="number"
                    min={1}
                    max={365}
                    step="1"
                    value={form.endDays}
                    error={
                      endDaysIssue
                        ? t(TARGET_STEP_ISSUE_MESSAGE_KEYS[endDaysIssue.code])
                        : undefined
                    }
                    hint={t("ecommerce.affiliateCampaign.endDaysHint")}
                    onChange={(event) => updateForm("endDays", event.target.value)}
                  />
                  <TkField
                    ref={(node) => {
                      targetFieldRefs.current.sellerContactEmail = node;
                    }}
                    label={t("ecommerce.affiliateCampaign.sellerContactEmail")}
                    width="lg"
                    type="email"
                    required
                    aria-required="true"
                    value={form.sellerContactEmail}
                    error={
                      sellerContactEmailIssue
                        ? t(TARGET_STEP_ISSUE_MESSAGE_KEYS[sellerContactEmailIssue.code])
                        : undefined
                    }
                    hint={
                      sellerContactEmailPrefilled
                        ? `${t("ecommerce.affiliateCampaign.sellerContactEmailPrefilled")} ${t("ecommerce.affiliateCampaign.sellerContactEmailHint")}`
                        : t("ecommerce.affiliateCampaign.sellerContactEmailHint")
                    }
                    onChange={(event) => {
                      setSellerContactEmailEdited(true);
                      updateForm("sellerContactEmail", event.target.value);
                    }}
                  />
                  <TkField
                    ref={(node) => {
                      targetFieldRefs.current.sellerContactWhatsapp = node;
                    }}
                    label={t("ecommerce.affiliateCampaign.sellerContactWhatsapp")}
                    width="md"
                    type="tel"
                    value={form.sellerContactWhatsapp}
                    placeholder={t("ecommerce.affiliateCampaign.sellerContactWhatsappPlaceholder")}
                    error={
                      sellerContactWhatsappIssue
                        ? t(TARGET_STEP_ISSUE_MESSAGE_KEYS[sellerContactWhatsappIssue.code])
                        : undefined
                    }
                    hint={t("ecommerce.affiliateCampaign.sellerContactWhatsappHint")}
                    onChange={(event) => updateForm("sellerContactWhatsapp", event.target.value)}
                  />
                  <TkFormStack gap="sm">
                    <TkCheckbox
                      label={t("ecommerce.affiliateCampaign.sampleApprovalExempt")}
                      checked={form.isSampleApprovalExempt}
                      onChange={(checked) => updateForm("isSampleApprovalExempt", checked)}
                    />
                    <TkText as="p" tone="muted" size="supporting" measure>
                      {t("ecommerce.affiliateCampaign.sampleApprovalExemptHint")}
                    </TkText>
                  </TkFormStack>
                  {formIsCreatorList && (
                    <TkFormStack gap="sm">
                      <TkCheckbox
                        label={t("ecommerce.affiliateCampaign.reachProtectedCreators")}
                        checked={form.reachProtectedCreators}
                        onChange={(checked) => updateForm("reachProtectedCreators", checked)}
                      />
                      <TkText as="p" tone="muted" size="supporting" measure>
                        {t("ecommerce.affiliateCampaign.reachProtectedCreatorsHint")}
                      </TkText>
                    </TkFormStack>
                  )}{" "}
                  {formIsCreatorList && formCampaignIsBdCreated && (
                    <TkFormStack gap="sm">
                      <TkCheckbox
                        label={t("ecommerce.affiliateCampaign.excludeOtherBdCreators")}
                        checked={form.excludeOtherBusinessDevelopersCreators}
                        onChange={(checked) =>
                          updateForm("excludeOtherBusinessDevelopersCreators", checked)
                        }
                      />
                      <TkText as="p" tone="muted" size="supporting" measure>
                        {t("ecommerce.affiliateCampaign.excludeOtherBdCreatorsHint")}
                      </TkText>
                    </TkFormStack>
                  )}{" "}
                  {!formIsCreatorList && (
                    <TkFormStack gap="sm">
                      <TkCheckbox
                        label={t("ecommerce.affiliateCampaign.verticalCreatorsOnly")}
                        checked={form.verticalCreatorsOnly}
                        onChange={(checked) => updateForm("verticalCreatorsOnly", checked)}
                      />
                      <TkText as="p" tone="muted" size="supporting" measure>
                        {t("ecommerce.affiliateCampaign.verticalCreatorsOnlyHint")}
                      </TkText>
                    </TkFormStack>
                  )}{" "}
                </TkFormStack>
                {formIsCreatorList ? (
                  <AffiliateCampaignCreatorListSection
                    draft={creatorListFile.draft}
                    existingTotal={editingCampaignId ? editingCreatorListTotal : null}
                    onFile={(file) => void creatorListFile.readFile(file)}
                    onDownloadTemplate={() => void downloadCreatorListTemplate()}
                  />
                ) : (
                  <section className="affiliate-campaign-dynamic-discovery">
                    <div>
                      <strong>{t("ecommerce.affiliateCampaign.dynamicDiscoveryTitle")}</strong>
                      <p>{t("ecommerce.affiliateCampaign.guidance.discoveryDescription")}</p>
                    </div>
                    <ul>
                      <li>{t("ecommerce.affiliateCampaign.dynamicDiscoverySequential")}</li>
                      <li>{t("ecommerce.affiliateCampaign.dynamicDiscoveryPageLimit")}</li>
                    </ul>
                    <GuidedFocus
                      active={isGuidedActive && step2Ready && !formIsCreatorList}
                      label={t("onboardingAssistant.coachStep2GuidanceOptional")}
                      placement="top"
                      autoScroll
                    >
                      <div className="affiliate-campaign-guidance-editor">
                        <TkTextArea
                          ref={(node) => {
                            targetFieldRefs.current.searchPlanGuidance = node;
                          }}
                          label={t("ecommerce.affiliateCampaign.searchPlanGuidance")}
                          value={form.searchPlanGuidance}
                          maxLength={CAMPAIGN_SEARCH_PLAN_GUIDANCE_MAX_LENGTH}
                          rows={4}
                          error={
                            searchPlanGuidanceIssue
                              ? t(TARGET_STEP_ISSUE_MESSAGE_KEYS[searchPlanGuidanceIssue.code])
                              : undefined
                          }
                          hint={t("ecommerce.affiliateCampaign.guidance.hint", {
                            count: form.searchPlanGuidance.length,
                          })}
                          onChange={(event) => updateForm("searchPlanGuidance", event.target.value)}
                          placeholder={t("ecommerce.affiliateCampaign.searchPlanGuidancePlaceholder")}
                        />
                        <AffiliateCampaignGuidanceUsage
                          capabilities={capabilities}
                          marketplaceLabel={marketplaceEnumLabel}
                        />
                      </div>
                    </GuidedFocus>
                    {currentGuidancePreviewInput && (
                      <AffiliateCampaignGuidancePreview
                        state={guidancePreview}
                        stale={guidancePreview !== null && !guidancePreviewIsCurrent}
                        onRequest={requestGuidancePreview}
                      />
                    )}
                  </section>
                )}
                <div className="affiliate-campaign-limits-row">
                  <section className="affiliate-campaign-outreach-limits">
                    <div>
                      <span>{t("ecommerce.affiliateCampaign.automaticOutreachLimits")}</span>
                      <strong>
                        {t("ecommerce.affiliateCampaign.automaticOutreachLimitsDescription")}
                      </strong>
                    </div>
                    <ul>
                      <li>{t("ecommerce.affiliateCampaign.protectionLimit")}</li>
                      <li>{t("ecommerce.affiliateCampaign.sameProductLimit")}</li>
                      <li>{t("ecommerce.affiliateCampaign.cadenceLimit")}</li>
                      <li>{t("ecommerce.affiliateCampaign.relationshipDoesNotBlock")}</li>
                      <li>{t("ecommerce.affiliateCampaign.replyHandoff")}</li>
                    </ul>
                  </section>
                  <div className="affiliate-campaign-allocation-preview">
                    <span>{t("ecommerce.affiliateCampaign.dailyPlanTarget")}</span>
                    <strong>{formatNumber(Number(form.dailyTarget) || 0)}</strong>
                    <small>{t("ecommerce.affiliateCampaign.dynamicRiskControlHint")}</small>
                  </div>
                </div>
                <details className="affiliate-campaign-advanced-rules" hidden>
                  <summary>
                    <span>{t("ecommerce.affiliateCampaign.advancedProviderRules")}</span>
                    <small>{t("ecommerce.affiliateCampaign.advancedProviderRulesHint")}</small>
                  </summary>
                  <div className="affiliate-campaign-rule-block">
                    <TkFormStack>
                      <TkChipSelect
                        label={t("ecommerce.affiliateCampaign.audienceRules")}
                        options={(capabilities?.ageRanges ?? []).map((value) => ({
                          id: value,
                          label: marketplaceEnumLabel(value),
                        }))}
                        selectedIds={form.ageRanges}
                        onChange={(ids) => updateForm("ageRanges", ids)}
                      />
                      <TkFormRow>
                        <TkChoiceSelect
                          label={t("ecommerce.affiliateCampaign.audienceGender")}
                          value={form.audienceGender}
                          onChange={(value) =>
                            updateForm(
                              "audienceGender",
                              value as GQL.CreatorSearchFollowerGender | "",
                            )
                          }
                          options={[
                            {
                              value: "",
                              label: t("ecommerce.affiliateCampaign.noMinimum"),
                            },
                            ...(capabilities?.genders ?? []).map((value) => ({
                              value,
                              label: marketplaceEnumLabel(value),
                            })),
                          ]}
                        />
                        <TkField
                          label={t("ecommerce.affiliateCampaign.minimumAudienceShare")}
                          type="number"
                          min={0}
                          max={100}
                          disabled={!form.audienceGender}
                          value={form.audienceGenderMinimum}
                          onChange={(event) =>
                            updateForm("audienceGenderMinimum", event.target.value)
                          }
                        />
                      </TkFormRow>
                    </TkFormStack>
                  </div>
                  <RuleChipSection
                    title={t("ecommerce.affiliateCampaign.gmv30d")}
                    values={capabilities?.gmvRanges ?? []}
                    selected={form.gmvRanges}
                    onChange={(ids) => updateForm("gmvRanges", ids)}
                  />
                  <RuleChipSection
                    title={t("ecommerce.affiliateCampaign.units30d")}
                    values={capabilities?.unitsSoldRanges ?? []}
                    selected={form.unitsSoldRanges}
                    onChange={(ids) => updateForm("unitsSoldRanges", ids)}
                  />
                  <RuleChipSection
                    title={t("ecommerce.affiliateCampaign.languages")}
                    values={capabilities?.languages ?? []}
                    selected={form.languages}
                    onChange={(ids) => updateForm("languages", ids)}
                  />
                  <RuleChipSection
                    title={t("ecommerce.affiliateCampaign.creatorLevels")}
                    values={capabilities?.creatorLevels ?? []}
                    selected={form.creatorLevels}
                    onChange={(ids) => updateForm("creatorLevels", ids)}
                  />
                  <RuleChipSection
                    title={t("ecommerce.affiliateCampaign.categoryPros")}
                    values={capabilities?.categoryPros ?? []}
                    selected={form.categoryPros}
                    onChange={(ids) => updateForm("categoryPros", ids)}
                  />
                  <div className="affiliate-campaign-rule-block">
                    <TkFormStack>
                      <TkField
                        label={t("ecommerce.affiliateCampaign.categoryIds")}
                        width="lg"
                        value={form.categoryIds}
                        onChange={(event) => updateForm("categoryIds", event.target.value)}
                        placeholder={t("ecommerce.affiliateCampaign.categoryIdsHint")}
                      />
                      <TkFormRow>
                        <TkField
                          label={t("ecommerce.affiliateCampaign.averageVideoViews")}
                          value={form.averageVideoViews}
                          onChange={(event) => updateForm("averageVideoViews", event.target.value)}
                        />
                        <TkField
                          label={t("ecommerce.affiliateCampaign.averageEngagementRate")}
                          value={form.averageEngagementRate}
                          onChange={(event) =>
                            updateForm("averageEngagementRate", event.target.value)
                          }
                        />
                      </TkFormRow>
                      <TkFormRow>
                        <TkField
                          label={t("ecommerce.affiliateCampaign.averageShoppableVideoViews")}
                          value={form.averageShoppableVideoViews}
                          onChange={(event) =>
                            updateForm("averageShoppableVideoViews", event.target.value)
                          }
                        />
                        <TkField
                          label={t("ecommerce.affiliateCampaign.averageShoppableEngagementRate")}
                          value={form.averageShoppableEngagementRate}
                          onChange={(event) =>
                            updateForm("averageShoppableEngagementRate", event.target.value)
                          }
                        />
                      </TkFormRow>
                      <TkFormRow>
                        <TkField
                          label={t("ecommerce.affiliateCampaign.averageLiveViewers")}
                          value={form.averageLiveViewers}
                          onChange={(event) => updateForm("averageLiveViewers", event.target.value)}
                        />
                        <TkField
                          label={t("ecommerce.affiliateCampaign.averageShoppableLiveViewers")}
                          value={form.averageShoppableLiveViewers}
                          onChange={(event) =>
                            updateForm("averageShoppableLiveViewers", event.target.value)
                          }
                        />
                      </TkFormRow>
                      <TkFormRow>
                        <TkField
                          label={t("ecommerce.affiliateCampaign.averageCommissionRate")}
                          value={form.averageCommissionRate}
                          onChange={(event) =>
                            updateForm("averageCommissionRate", event.target.value)
                          }
                        />
                        <TkField
                          label={t("ecommerce.affiliateCampaign.postRate")}
                          value={form.postRate}
                          onChange={(event) => updateForm("postRate", event.target.value)}
                        />
                      </TkFormRow>
                      <TkField
                        label={t("ecommerce.affiliateCampaign.creatorAgencyStatus")}
                        width="md"
                        value={form.creatorAgencyStatus}
                        onChange={(event) => updateForm("creatorAgencyStatus", event.target.value)}
                      />
                      <TkCheckbox
                        label={t("ecommerce.affiliateCampaign.fastGrowingOnly")}
                        checked={form.fastGrowingOnly}
                        onChange={(checked) => updateForm("fastGrowingOnly", checked)}
                      />
                      <TkCheckbox
                        label={t("ecommerce.affiliateCampaign.notInvitedLast90Days")}
                        checked={form.notInvitedLast90Days}
                        onChange={(checked) => updateForm("notInvitedLast90Days", checked)}
                      />
                    </TkFormStack>
                  </div>
                </details>
                {isGuidedActive && (
                  <TkAlert
                    tone="info"
                    data-testid="affiliate-guided-step2-rules-tip"
                    title={t("onboardingAffiliate.step2RulesTitle")}
                    actions={
                      <TkButton
                        type="button"
                        variant="secondary"
                        size="sm"
                        data-testid="affiliate-guided-open-rules"
                        onClick={() => navigateFromGuide("/commerce/affiliate/rules")}
                      >
                        {t("onboardingAffiliate.step2RulesCta")}
                      </TkButton>
                    }
                  >
                    {t("onboardingAffiliate.step2RulesBody")}
                  </TkAlert>
                )}
              </section>
            </div>
          )}

          {wizardStep === 3 && (
            <div className="affiliate-campaign-wizard-grid">
              <section className="affiliate-campaign-wizard-copy">
                <span>03</span>
                <h3>{t("ecommerce.affiliateCampaign.stepMessageTitle")}</h3>
                <p>{t("ecommerce.affiliateCampaign.stepMessageDescription")}</p>
              </section>
              <section className="affiliate-campaign-wizard-fields affiliate-campaign-touch-fields">
                {/* Shared by both touches below: one guidance, one AI run. */}
                <div className="affiliate-campaign-touch-ai">
                  <TkField
                    label={t("ecommerce.affiliateCampaign.templateGuidance")}
                    value={form.templateGuidance}
                    hint={t("ecommerce.affiliateCampaign.templateGuidanceHint")}
                    onChange={(event) => updateForm("templateGuidance", event.target.value)}
                    placeholder={t("ecommerce.affiliateCampaign.templateGuidancePlaceholder")}
                  />
                  <GuidedFocus
                    active={isGuidedActive && !step3Ready}
                    label={t("onboardingAssistant.coachStep3GenerateAi")}
                    placement="bottom"
                    align="end"
                    inline
                  >
                    <TkButton
                      type="button"
                      variant="secondary"
                      onClick={() => void generateMessage()}
                      disabled={generatingTemplate}
                    >
                      {generatingTemplate
                        ? t("ecommerce.affiliateCampaign.generating")
                        : t(campaignAiButtonLabelKey(form))}
                    </TkButton>
                  </GuidedFocus>
                </div>

                {/* 1. What every invited Creator sees first, on the TikTok
                    invitation itself (ADR-108). */}
                <TkPanel as="section" variant="subtle" padding="none">
                  <TkPanelHeader
                    headingLevel={4}
                    eyebrow={t("ecommerce.affiliateCampaign.invitationBlockEyebrow")}
                    title={
                      <AffiliateMetricLabel
                        label={t("ecommerce.affiliateCampaign.collaborationInvitationText")}
                        tooltip={t("ecommerce.affiliateCampaign.invitationTextTooltip")}
                      />
                    }
                    description={t("ecommerce.affiliateCampaign.invitationBlockDescription")}
                    actions={
                      <TkBadge tone="neutral">
                        {t("ecommerce.affiliateCampaign.invitationBlockBadge")}
                      </TkBadge>
                    }
                  />
                  <TkPanelBody>
                    <div className="affiliate-campaign-message-layout">
                      <div className="affiliate-campaign-message-editor">
                        <TkTextArea
                          ref={invitationTextRef}
                          label={t("ecommerce.affiliateCampaign.collaborationInvitationText")}
                          hideLabel
                          rows={6}
                          value={form.collaborationInvitationText}
                          error={
                            invitationTextIssue
                              ? t(`ecommerce.affiliateCampaign.errors.${invitationTextIssue}`)
                              : undefined
                          }
                          hint={`${campaignInvitationTextLength(form.collaborationInvitationText)}/${CAMPAIGN_INVITATION_TEXT_MAX_CODE_POINTS} · ${t("ecommerce.affiliateCampaign.collaborationInvitationTextHint")}`}
                          onChange={(event) =>
                            updateForm("collaborationInvitationText", event.target.value)
                          }
                          placeholder={t(
                            "ecommerce.affiliateCampaign.collaborationInvitationTextPlaceholder",
                          )}
                        />
                      </div>
                      <GuidedFocus
                        active={isGuidedActive && step3Ready}
                        label={t("onboardingAssistant.coachStep3InvitationPreview")}
                        placement="bottom"
                        autoScroll
                        className="affiliate-campaign-message-preview-slot"
                      >
                        <div
                          className="affiliate-campaign-message-preview affiliate-campaign-invitation-preview"
                          data-testid="affiliate-invitation-preview"
                        >
                          <span>{t("ecommerce.affiliateCampaign.invitationPreviewLabel")}</span>
                          <TkPrivate as="strong">
                            {selectedShop?.shopName || t("ecommerce.affiliateCampaign.previewShop")}
                          </TkPrivate>
                          <p>
                            {form.collaborationInvitationText.trim() ||
                              t("ecommerce.affiliateCampaign.invitationPreviewEmpty")}
                          </p>
                        </div>
                      </GuidedFocus>
                    </div>
                  </TkPanelBody>
                </TkPanel>

                {/* 2. The optional per-Creator direct message. The mode switch
                    lives here because it governs this touch only. */}
                <TkPanel as="section" variant="subtle" padding="none">
                  <TkPanelHeader
                    headingLevel={4}
                    eyebrow={t("ecommerce.affiliateCampaign.dmBlockEyebrow")}
                    title={
                      <AffiliateMetricLabel
                        label={t("ecommerce.affiliateCampaign.dmBlockTitle")}
                        tooltip={t("ecommerce.affiliateCampaign.firstMessageTooltip")}
                      />
                    }
                    description={t("ecommerce.affiliateCampaign.dmBlockDescription")}
                    actions={
                      <TkBadge tone="accent">
                        {t("ecommerce.affiliateCampaign.dmBlockBadge")}
                      </TkBadge>
                    }
                  />
                  <TkPanelBody>
                    <div className="affiliate-campaign-touch-dm">
                      <div>
                        <TkCheckbox
                          label={t("ecommerce.affiliateCampaign.noDirectMessage")}
                          description={t("ecommerce.affiliateCampaign.noDirectMessageHint")}
                          checked={skipDirectMessage}
                          onChange={(checked) =>
                            updateForm(
                              "firstTouchMode",
                              checked
                                ? GQL.AffiliateCampaignFirstTouchMode.CollaborationOnly
                                : GQL.AffiliateCampaignFirstTouchMode.DirectMessage,
                            )
                          }
                        />
                      </div>
                      {!skipDirectMessage && (
                        <div className="affiliate-campaign-message-layout">
                          <div className="affiliate-campaign-message-editor">
                            <div className="affiliate-campaign-template-toolbar">
                              <div>
                                <strong>
                                  {t("ecommerce.affiliateCampaign.supportedVariables")}
                                </strong>
                                <span>{"{{creator_name}} · {{product_name}} · {{shop_name}}"}</span>
                              </div>
                            </div>
                            <TkFormStack>
                              <TkField
                                ref={messageProductNameRef}
                                label={t("ecommerce.affiliateCampaign.messageProductName")}
                                width="lg"
                                value={form.messageProductName}
                                maxLength={CAMPAIGN_MESSAGE_PRODUCT_NAME_MAX_LENGTH}
                                disabled={skipDirectMessage}
                                error={
                                  messageProductNameTooLong
                                    ? t("ecommerce.affiliateCampaign.messageProductNameTooLong")
                                    : undefined
                                }
                                hint={t("ecommerce.affiliateCampaign.messageProductNameHint")}
                                onChange={(event) =>
                                  updateForm("messageProductName", event.target.value)
                                }
                                placeholder={t(
                                  "ecommerce.affiliateCampaign.messageProductNamePlaceholder",
                                )}
                              />
                              <TkTextArea
                                label={t("ecommerce.affiliateCampaign.messageTemplate")}
                                rows={8}
                                maxLength={CAMPAIGN_MESSAGE_TEMPLATE_MAX_LENGTH}
                                value={form.templateText}
                                disabled={skipDirectMessage}
                                error={templateError}
                                hint={`${form.templateText.length}/${CAMPAIGN_MESSAGE_TEMPLATE_MAX_LENGTH} · ${
                                  form.templateSource ===
                                  GQL.AffiliateCampaignMessageTemplateSource.AiGenerated
                                    ? t("ecommerce.affiliateCampaign.aiDraftReviewRequired")
                                    : t("ecommerce.affiliateCampaign.userAuthored")
                                }`}
                                onChange={(event) => {
                                  const nextText = event.target.value;
                                  setForm((current) => ({
                                    ...current,
                                    templateText: nextText,
                                    templateSource:
                                      current.templateSource ===
                                        GQL.AffiliateCampaignMessageTemplateSource.AiGenerated &&
                                      affiliateCampaignAiTemplateMissingCreatorPlaceholder(nextText)
                                        ? GQL.AffiliateCampaignMessageTemplateSource.AiGenerated
                                        : GQL.AffiliateCampaignMessageTemplateSource.UserAuthored,
                                  }));
                                }}
                                placeholder={t("ecommerce.affiliateCampaign.messagePlaceholder")}
                              />
                            </TkFormStack>
                          </div>
                          <GuidedFocus
                            active={isGuidedActive && step3Ready && !skipDirectMessage}
                            label={t("onboardingAssistant.coachStep3Preview")}
                            placement="bottom"
                            className="affiliate-campaign-message-preview-slot"
                          >
                            <div
                              className="affiliate-campaign-message-preview"
                              data-testid="affiliate-dm-preview"
                            >
                              <span>{t("ecommerce.affiliateCampaign.preview")}</span>
                              <p>
                                {/* The two nouns are substituted rather than marked: the
                                    surrounding template is the seller's own copy and must
                                    stay readable, and the preview mirrors the message the
                                    creator receives — which carries the platform shop
                                    name, never the alias. */}
                                {renderAffiliateCampaignTemplatePreview(
                                  form.templateText,
                                  maskedIfSensitive(
                                    previewProductName ||
                                      t("ecommerce.affiliateCampaign.previewProduct"),
                                    previewProductName !== "",
                                    privacyMode,
                                  ),
                                  maskedIfSensitive(
                                    selectedShop?.shopName ||
                                      t("ecommerce.affiliateCampaign.previewShop"),
                                    Boolean(selectedShop?.shopName),
                                    privacyMode,
                                  ),
                                ) || t("ecommerce.affiliateCampaign.previewEmpty")}
                              </p>
                              {productPreview && (
                                <div className="affiliate-campaign-message-product-card">
                                  {/* Same plain-<img> masking as the product rows above. */}
                                  {productPreview.coverImage && !privacyMode ? (
                                    <img src={resolveWebMediaSrc(productPreview.coverImage)} alt="" />
                                  ) : (
                                    <span>
                                      <ShopIcon />
                                    </span>
                                  )}
                                  <div>
                                    <TkPrivate as="strong">
                                      {form.messageProductName || productPreview.title}
                                    </TkPrivate>
                                    <small>
                                      ${productPreview.minimumPriceUsdAmount.toFixed(2)}
                                      {" · "}
                                      {t("ecommerce.affiliateCampaign.productCardAttached")}
                                    </small>
                                  </div>
                                </div>
                              )}
                            </div>
                          </GuidedFocus>
                        </div>
                      )}
                    </div>
                  </TkPanelBody>
                </TkPanel>
                {isGuidedActive && (
                  <TkAlert
                    tone="info"
                    data-testid="affiliate-guided-step3-pacing-tip"
                    title={t("onboardingAffiliate.step3PacingTitle")}
                  >
                    {t("onboardingAffiliate.step3PacingBody")}
                  </TkAlert>
                )}
              </section>
            </div>
          )}

          {wizardStep === 4 && (
            <div className="affiliate-campaign-confirmation">
              <section className="affiliate-campaign-wizard-copy">
                <span>04</span>
                <h3>{t("ecommerce.affiliateCampaign.stepConfirmTitle")}</h3>
                <p>{t("ecommerce.affiliateCampaign.stepConfirmDescription")}</p>
              </section>
              <AffiliateCampaignDraftCheck
                editing={Boolean(editingCampaignId)}
                phase={draftCheck.phase}
                analysis={draftCheck.analysis}
                adoptions={draftCheck.adoptions}
                fields={{
                  dailyTarget: form.dailyTarget,
                  endDays: form.endDays,
                  strategy: form.strategy,
                  verticalCreatorsOnly: form.verticalCreatorsOnly,
                  outreachPacingMode: form.outreachPacingMode,
                }}
                creatorList={formIsCreatorList}
                timeZone={selectedShop?.timezone ?? null}
                canAdoptStrategy={canAdoptDraftStrategy}
                onAdopt={draftCheck.adopt}
                onUndo={draftCheck.undo}
                onRetry={draftCheck.retry}
                onEditRequirements={() => {
                  focusGuidanceAfterStepChange.current = true;
                  setWizardStep(2);
                }}
                onEditStrategy={() => setWizardStep(2)}
              />
              <div className="affiliate-campaign-confirm-grid">
                <ConfirmationItem
                  title={t("ecommerce.affiliateCampaign.shopAndProduct")}
                  value={`${maskedIfSensitive(
                    selectedShop?.shopName ?? "—",
                    Boolean(selectedShop?.shopName),
                    privacyMode,
                  )} · ${maskedIfSensitive(
                    productPreview?.title ?? leadProductId,
                    productPreview?.title != null,
                    privacyMode,
                  )}`}
                />
                <ConfirmationItem
                  title={t("ecommerce.affiliateCampaign.dailyTarget")}
                  value={t("ecommerce.affiliateCampaign.messagesPerDay", {
                    count: Number(form.dailyTarget),
                  })}
                />
                <ConfirmationItem
                  title={t("ecommerce.affiliateCampaign.selectionStrategy")}
                  value={campaignStrategyLabel(form.strategy, t)}
                />
                {formIsCreatorList && form.reachProtectedCreators && (
                  <ConfirmationItem
                    title={t("ecommerce.affiliateCampaign.reachProtectedCreators")}
                    value={t("ecommerce.affiliateCampaign.reachProtectedCreatorsOn")}
                  />
                )}
                {formExcludesOtherBdCreators && (
                  <ConfirmationItem
                    title={t("ecommerce.affiliateCampaign.excludeOtherBdCreators")}
                    value={t("ecommerce.affiliateCampaign.excludeOtherBdCreatorsOn")}
                  />
                )}
                {!formIsCreatorList && (
                  <ConfirmationItem
                    title={t("ecommerce.affiliateCampaign.verticalCreatorsOnly")}
                    value={t(
                      form.verticalCreatorsOnly
                        ? "ecommerce.affiliateCampaign.verticalCreatorsOnlyYes"
                        : "ecommerce.affiliateCampaign.verticalCreatorsOnlyNo",
                    )}
                  />
                )}
                {formIsCreatorList && (
                  <ConfirmationItem
                    title={t("ecommerce.affiliateCampaign.creatorList.confirmTitle")}
                    value={t("ecommerce.affiliateCampaign.creatorList.confirmValue", {
                      count: creatorListConfirmedCount(
                        creatorListFile.draft,
                        editingCreatorListTotal,
                      ),
                    })}
                  />
                )}
                <ConfirmationItem
                  title={t("ecommerce.affiliateCampaign.ordinaryCommissionRate")}
                  value={affiliateCampaignCommissionRange(
                    form.products.map((product) => product.commissionRate),
                  )}
                />
                <ConfirmationItem
                  title={t("ecommerce.affiliateCampaign.shopAdsCommissionRate")}
                  value={affiliateCampaignCommissionRange(
                    form.products.map(
                      (product) => product.shopAdsCommissionRate || product.commissionRate,
                    ),
                  )}
                />
                <ConfirmationItem
                  title={t("ecommerce.affiliateCampaign.endDays")}
                  value={t("ecommerce.affiliateCampaign.endDaysValue", {
                    count: Number(form.endDays),
                  })}
                />
                <ConfirmationItem
                  title={t("ecommerce.affiliateCampaign.sellerContactEmail")}
                  value={form.sellerContactEmail || "—"}
                />
                <ConfirmationItem
                  title={t("ecommerce.affiliateCampaign.sellerContactWhatsapp")}
                  value={form.sellerContactWhatsapp.trim() || "—"}
                />
                <ConfirmationItem
                  title={t("ecommerce.affiliateCampaign.sampleApprovalExempt")}
                  value={t(
                    form.isSampleApprovalExempt
                      ? "ecommerce.affiliateCampaign.sampleApprovalExemptOn"
                      : "ecommerce.affiliateCampaign.sampleApprovalExemptOff",
                  )}
                />
                <ConfirmationItem
                  title={t("ecommerce.affiliateCampaign.firstTouch")}
                  value={t(
                    skipDirectMessage
                      ? "ecommerce.affiliateCampaign.firstTouchCollaborationOnly"
                      : "ecommerce.affiliateCampaign.firstTouchDirectMessage",
                  )}
                />
                <ConfirmationItem
                  title={t("ecommerce.affiliateCampaign.sendingWindow")}
                  value={`${form.outreachPacingMode === GQL.AffiliateCampaignOutreachPacingMode.Fast ? t("ecommerce.affiliateCampaign.pacing.allDay") : "08:00–22:00"} · ${selectedShop?.timezone ?? "—"}`}
                />
                <ConfirmationItem
                  title={t("ecommerce.affiliateCampaign.estimatedInterval")}
                  value={
                    form.outreachPacingMode === GQL.AffiliateCampaignOutreachPacingMode.Fast
                      ? t("ecommerce.affiliateCampaign.pacing.apiPaced")
                      : t("ecommerce.affiliateCampaign.hourlyRate", {
                          rate: estimateCampaignCadence(Number(form.dailyTarget), 0),
                        })
                  }
                />
              </div>
              <div className="affiliate-campaign-authorization">
                <CheckIcon />
                <div>
                  <strong>{t("ecommerce.affiliateCampaign.authorizationTitle")}</strong>
                  <p>{t("ecommerce.affiliateCampaign.authorizationBody")}</p>
                </div>
              </div>
              {isGuidedActive && (
                <TkFormStack gap="md">
                  <TkPanel
                    as="section"
                    variant="subtle"
                    padding="none"
                    data-testid="affiliate-guided-step4-two-halves"
                  >
                    <TkPanelHeader
                      headingLevel={4}
                      title={t("onboardingAffiliate.step4TwoHalvesTitle")}
                      actions={
                        selectedShop ? (
                          <TkBadge
                            tone={
                              !showAffiliateAiOffNotice
                                ? "success"
                                : canEnableAffiliateAi && enableAffiliateAiOnCreate
                                  ? "info"
                                  : "neutral"
                            }
                          >
                            {!showAffiliateAiOffNotice
                              ? t("shopSettings.values.on")
                              : canEnableAffiliateAi && enableAffiliateAiOnCreate
                                ? t("onboardingAffiliate.step4AiEnablingOnLaunchBadge")
                                : t("shopSettings.values.off")}
                          </TkBadge>
                        ) : undefined
                      }
                    />
                    <TkPanelBody>
                      <TkFormStack gap="sm">
                        <div>
                          <strong>{t("onboardingAffiliate.step4OutreachHalfLabel")}</strong>
                          <TkText as="p" tone="muted" size="supporting">
                            {t("onboardingAffiliate.step4OutreachHalfBody")}
                          </TkText>
                        </div>
                        <div>
                          <strong>{t("onboardingAffiliate.step4AiHalfLabel")}</strong>
                          <TkText as="p" tone="muted" size="supporting">
                            {!showAffiliateAiOffNotice
                              ? t("onboardingAffiliate.step4AiOnBody")
                              : canEnableAffiliateAi && enableAffiliateAiOnCreate
                                ? t("onboardingAffiliate.step4AiWillEnableBody")
                                : t("onboardingAffiliate.step4AiOffBody")}
                          </TkText>
                        </div>
                        {showAffiliateAiOffNotice && canEnableAffiliateAi && (
                          <TkCheckbox
                            data-testid="affiliate-step4-enable-ai-checkbox"
                            checked={enableAffiliateAiOnCreate}
                            onChange={setEnableAffiliateAiOnCreate}
                            label={t("onboardingAffiliate.step4EnableAiOnLaunchLabel")}
                          />
                        )}
                      </TkFormStack>
                    </TkPanelBody>
                  </TkPanel>
                </TkFormStack>
              )}
              {!isGuidedActive &&
                !editingCampaignId &&
                showAffiliateAiOffNotice &&
                canEnableAffiliateAi && (
                  <TkPanel as="section" variant="subtle" padding="sm">
                    <TkCheckbox
                      data-testid="affiliate-step4-enable-ai-checkbox"
                      checked={enableAffiliateAiOnCreate}
                      onChange={setEnableAffiliateAiOnCreate}
                      label={t("onboardingAffiliate.step4EnableAiOnLaunchLabel")}
                    />
                  </TkPanel>
                )}
            </div>
          )}
        </TkModalBody>
        <TkModalFooter
          cancel={
            <TkButton
              type="button"
              variant="secondary"
              data-tutorial-id="affiliate-campaign-wizard-cancel"
              onClick={() => {
                if (wizardStep === 1) {
                  setWizardOpen(false);
                  setGuidedMode(false);
                } else {
                  if (wizardStep === 3) ensureGuidancePreview();
                  setWizardStep((step) => step - 1);
                }
              }}
              disabled={writeCampaignState.loading}
            >
              {wizardStep === 1 ? t("common.cancel") : t("ecommerce.affiliateCampaign.back")}
            </TkButton>
          }
          primary={
            wizardStep < 4 ? (
              <GuidedFocus
                active={
                  isGuidedActive &&
                  ((wizardStep === 1 && step1ProductReady) ||
                    (wizardStep === 2 && step2Ready) ||
                    (wizardStep === 3 && step3Ready))
                }
                label={
                  wizardStep === 1
                    ? t("onboardingAssistant.coachStep1Continue")
                    : wizardStep === 2
                      ? t("onboardingAssistant.coachStep2Continue")
                      : t("onboardingAssistant.coachStep3Continue")
                }
                placement="top"
                align="end"
                inline
              >
                <TkButton type="button" variant="primary" onClick={nextStep}>
                  {t("ecommerce.affiliateCampaign.continue")} <ChevronRightIcon />
                </TkButton>
              </GuidedFocus>
            ) : (
              <GuidedFocus
                active={isGuidedActive}
                label={t("onboardingAssistant.coachStep4Publish")}
                placement="top"
                align="end"
                inline
              >
                <TkButton
                  type="button"
                  variant="primary"
                  onClick={() => void createCampaign()}
                  disabled={writeCampaignState.loading || enablingAffiliateAi}
                >
                  {writeCampaignState.loading
                    ? t("ecommerce.affiliateCampaign.activating")
                    : t(
                        !editingCampaignId
                          ? "ecommerce.affiliateCampaign.createAndActivate"
                          : editingCampaign?.status === GQL.AffiliateCampaignStatus.Active
                            ? "ecommerce.affiliateCampaign.saveChanges"
                            : "ecommerce.affiliateCampaign.saveAndActivate",
                      )}
                </TkButton>
              </GuidedFocus>
            )
          }
        />
      </Modal>
      <ConfirmDialog
        isOpen={confirmation !== null}
        onCancel={() => setConfirmation(null)}
        onConfirm={confirmPendingAction}
        title={t(
          confirmation?.kind === "delete-draft"
            ? "ecommerce.affiliateCampaign.deleteDraftTitle"
            : "ecommerce.affiliateCampaign.archiveTitle",
        )}
        message={
          confirmation?.kind === "delete-draft"
            ? t("ecommerce.affiliateCampaign.deleteDraftConfirm", {
                name: confirmation.campaignName,
              })
            : t("ecommerce.affiliateCampaign.archiveConfirm", {
                name: confirmation?.campaignName,
              })
        }
        confirmLabel={t(
          confirmation?.kind === "delete-draft"
            ? "ecommerce.affiliateCampaign.deleteDraft"
            : "ecommerce.affiliateCampaign.archive",
        )}
        cancelLabel={t("common.cancel")}
        confirmVariant="danger"
      />
    </AffiliatePageFrame>
  );
});

function CampaignCreatorStateRow({
  state,
  t,
  onOpen,
  waitingForTargetCollaborationQuota,
}: {
  state: CampaignCreatorState;
  t: (key: string, options?: Record<string, unknown>) => string;
  onOpen: () => void;
  waitingForTargetCollaborationQuota: boolean;
}) {
  const profile = state.creatorProfile;
  const [avatarFailed, setAvatarFailed] = useState(false);
  useEffect(() => {
    setAvatarFailed(false);
  }, [profile?.avatarUrl]);
  const displayName =
    profile?.nickname?.trim() ||
    profile?.username?.trim() ||
    t("ecommerce.affiliateCampaign.profilePending");
  const handle = profile?.username
    ? `@${profile.username.replace(/^@/, "")}`
    : shortId(profile?.creatorOpenId || state.creatorId);
  const followerCount = state.followerCount ?? state.creatorPerformance?.followerCount ?? null;
  const disposition = campaignOutreachDisposition(state.status);
  const outreachReason = campaignOutreachReasonLabel(state, waitingForTargetCollaborationQuota, t);
  const response = campaignCreatorResponseSummary(state);

  return (
    <tr>
      <td>
        <button
          type="button"
          className="affiliate-campaign-creator-cell"
          title={t("ecommerce.affiliateWorkspace.openCreatorDetail")}
          aria-label={t("ecommerce.affiliateWorkspace.openCreatorDetail")}
          onClick={onOpen}
        >
          <div className="affiliate-campaign-creator-avatar">
            {profile?.avatarUrl && !avatarFailed ? (
              <img
                src={resolveWebMediaSrc(profile.avatarUrl)}
                alt=""
                onError={() => setAvatarFailed(true)}
              />
            ) : (
              <span>{displayName.slice(0, 1).toUpperCase()}</span>
            )}
          </div>
          <div>
            <strong>{displayName}</strong>
            <small>
              {handle} · {state.market}
            </small>
          </div>
        </button>
      </td>
      <td className="affiliate-campaign-follower-count tk-v1-table-cell-numeric">
        {followerCount == null ? (
          <span aria-hidden="true">—</span>
        ) : (
          <strong>{formatNumber(followerCount)}</strong>
        )}
      </td>
      <td>
        <span className={`affiliate-campaign-disposition is-${disposition}`}>
          {t(`ecommerce.affiliateCampaign.disposition.${disposition}`)}
        </span>
        {outreachReason && (
          <small title={state.decisionReason ?? undefined}>{outreachReason}</small>
        )}
      </td>
      <td className="affiliate-campaign-sent-at">
        {state.reachedOutAt ? (
          <strong>{formatDateTime(state.reachedOutAt)}</strong>
        ) : (
          <span aria-hidden="true">—</span>
        )}
      </td>
      <td>
        {response.kind === "replied" && response.repliedAt ? (
          <>
            <strong>{t("ecommerce.affiliateCampaign.responseReplied")}</strong>
            <small>{formatDateTime(response.repliedAt)}</small>
          </>
        ) : response.kind === "collaborating" ? (
          <strong>
            {t("ecommerce.affiliateCampaign.responseCollaborating", {
              count: response.activeCollaborationCount,
            })}
          </strong>
        ) : response.kind === "awaiting" ? (
          <strong>{t("ecommerce.affiliateCampaign.responseAwaiting")}</strong>
        ) : (
          <span aria-hidden="true">—</span>
        )}
        {response.pendingWorkCount > 0 && (
          <small>
            {t("ecommerce.affiliateCampaign.responsePendingWork", {
              count: response.pendingWorkCount,
            })}
          </small>
        )}
      </td>
      {state.selectionStrategy === GQL.AffiliateCampaignSelectionStrategy.CreatorList ? (
        <td>
          <small>{t("ecommerce.affiliateCampaign.creatorList.notScreened")}</small>
        </td>
      ) : state.selectionStrategy === GQL.AffiliateCampaignSelectionStrategy.MarketplaceRules ? (
        <td>
          <strong>{campaignRuleMatchLabel(state.filterResult, t)}</strong>
          {state.providerOrdinal != null && (
            <small>
              {t("ecommerce.affiliateCampaign.providerPagePosition", {
                page: (state.providerPageSequence ?? 0) + 1,
                rank: state.providerOrdinal,
              })}
            </small>
          )}
        </td>
      ) : (
        <td
          title={[
            t("ecommerce.affiliateCampaign.preApprovalModel", {
              model: state.preApprovalModelVersion ?? "—",
            }),
            state.preApprovalObservedAt
              ? t("ecommerce.affiliateCampaign.preApprovalObservedAt", {
                  date: formatDateTime(state.preApprovalObservedAt),
                })
              : t("ecommerce.affiliateCampaign.performancePending"),
            t("ecommerce.affiliateCampaign.preApprovalDisclaimer"),
          ].join("\n")}
        >
          <strong>
            {campaignPreApprovalOutcomeLabel(state.preApproved, t)}
            {state.preApprovalProbability != null &&
              ` ${formatProbability(state.preApprovalProbability)}`}
          </strong>
          {state.preApprovalCutoff != null && (
            <small>
              {t("ecommerce.affiliateCampaign.preApprovalCutoffLine", {
                cutoff: formatProbability(state.preApprovalCutoff),
              })}
            </small>
          )}
        </td>
      )}
    </tr>
  );
}

/**
 * A filter dropdown that behaves like a popover: it closes on a pointer press
 * outside the control and on Escape, not only on a second summary click.
 */
function CampaignStateFilterGroup<T extends string>({
  label,
  options,
  selected,
  onToggle,
}: {
  label: string;
  options: Array<{ value: T; label: string }>;
  selected: readonly T[];
  onToggle: (value: T) => void;
}) {
  const [open, setOpen] = useState(false);
  const workspaceTab = useWorkspaceTab();
  const rootRef = useRef<HTMLDetailsElement | null>(null);

  useEffect(() => {
    if (!workspaceTab.active) return;
    return () => {
      rootRef.current?.removeAttribute("open");
      setOpen(false);
    };
  }, [workspaceTab.active]);

  useEffect(() => {
    if (!open || !workspaceTab.active) return;
    const closeOnOutsidePress = (event: PointerEvent) => {
      const root = rootRef.current;
      if (root && event.target instanceof Node && !root.contains(event.target)) {
        setOpen(false);
      }
    };
    // Capture phase so Escape closes this popover first and never reaches the
    // enclosing modal's own document-level Escape handler.
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.stopPropagation();
      setOpen(false);
    };
    document.addEventListener("pointerdown", closeOnOutsidePress);
    document.addEventListener("keydown", closeOnEscape, true);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsidePress);
      document.removeEventListener("keydown", closeOnEscape, true);
    };
  }, [open, workspaceTab.active]);

  return (
    <details
      ref={rootRef}
      className="affiliate-campaign-state-filter"
      open={open}
      onToggle={(event) => setOpen(event.currentTarget.open)}
    >
      <summary>
        <span>{label}</span>
        <small>{selected.length || "—"}</small>
      </summary>
      <div>
        {options.map((option) => (
          <TkCheckbox
            key={option.value}
            label={option.label}
            checked={selected.includes(option.value)}
            onChange={() => onToggle(option.value)}
          />
        ))}
      </div>
    </details>
  );
}

function RuleChipSection<T extends string>({
  title,
  values,
  selected,
  onChange,
}: {
  title: string;
  values: readonly T[];
  selected: readonly T[];
  onChange: (ids: T[]) => void;
}) {
  if (!values.length) return null;
  return (
    <div className="affiliate-campaign-rule-block">
      <TkChipSelect
        label={title}
        options={values.map((value) => ({ id: value, label: marketplaceEnumLabel(value) }))}
        selectedIds={selected}
        onChange={onChange}
      />
    </div>
  );
}

function followerRangeLabel(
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

function createDefaultDiscoveryRules(): GQL.AffiliateCampaignDiscoveryRulesInput {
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

function normalizeDiscoveryRules(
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

function searchPlanStatusLabel(status: string, t: (key: string) => string): string {
  const key = status.toLowerCase();
  return t(`ecommerce.affiliateCampaign.searchPlanStatus.${key}`);
}

function toggleValue<T extends string>(values: readonly T[], value: T): T[] {
  return values.includes(value) ? values.filter((item) => item !== value) : [...values, value];
}

const MARKETPLACE_RANGE_PREFIX = /^(AGE_RANGE_|GMV_RANGE_|UNITS_SOLD_RANGE_)/;

function marketplaceEnumLabel(value: string): string {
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

function assertNever(value: never): never {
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

export function campaignScreeningPassRate(
  qualified: number | null,
  rejected: number | null,
): number | null {
  if (qualified == null || rejected == null || qualified + rejected === 0) return null;
  return (qualified / (qualified + rejected)) * 100;
}

export function CampaignFunnel({
  counters,
  screeningBreakdown,
  screeningUnavailable = false,
  selectionStrategy,
  counterSchemaVersion,
  deliveryFailureReasons,
  weeklyQuotaMayBeFull = false,
  searchPlanCount,
  onOpenSentCreators,
  t,
}: {
  counters?: GQL.AffiliateCampaignExecutionCounters;
  screeningBreakdown?: GQL.AffiliateCampaignScreeningBreakdown;
  screeningUnavailable?: boolean;
  selectionStrategy?: GQL.AffiliateCampaignSelectionStrategy;
  counterSchemaVersion: number;
  deliveryFailureReasons: GQL.AffiliateCampaignDeliveryFailureReason[];
  /** The diagnosis says this week's TikTok quota probably refuses creators (ADR-162). */
  weeklyQuotaMayBeFull?: boolean;
  searchPlanCount: number;
  onOpenSentCreators: () => void;
  t: (key: string, options?: Record<string, unknown>) => string;
}) {
  const legacyUnrecorded = counterSchemaVersion < 2;
  const matched = campaignFunnelCounterValue({
    counterSchemaVersion,
    introducedInVersion: 2,
    value: counters?.matched ?? 0,
  });
  const duplicate = matched == null ? null : Math.max(0, (counters?.scanned ?? 0) - matched);
  const protectedCount = campaignFunnelCounterValue({
    counterSchemaVersion,
    introducedInVersion: 2,
    value: counters?.protected ?? 0,
  });
  const outreachPolicyCount = campaignFunnelCounterValue({
    counterSchemaVersion,
    introducedInVersion: 2,
    value: counters?.outreachPolicyBlocked ?? 0,
  });
  const qualificationCount = campaignFunnelCounterValue({
    counterSchemaVersion,
    introducedInVersion: 2,
    value: counters?.qualificationFailed ?? 0,
  });
  const qualifiedCount = campaignFunnelCounterValue({
    counterSchemaVersion,
    introducedInVersion: 2,
    value: counters?.qualified ?? 0,
  });
  const passRate = campaignScreeningPassRate(qualifiedCount, qualificationCount);
  const ineligibleValues = [duplicate, protectedCount, outreachPolicyCount];
  const ineligibleTotal = ineligibleValues.some((value) => value == null)
    ? null
    : ineligibleValues.reduce<number>((sum, value) => sum + (value ?? 0), 0);
  const failureBreakdown = campaignDeliveryFailureBreakdown(
    deliveryFailureReasons,
    counters?.failed ?? 0,
  );
  const creatorListMode = selectionStrategy === GQL.AffiliateCampaignSelectionStrategy.CreatorList;
  // Neither mode runs a model, so there is no AI rejection to report.
  const marketplaceRulesMode =
    creatorListMode ||
    selectionStrategy === GQL.AffiliateCampaignSelectionStrategy.MarketplaceRules;
  const aiRejectedCount = marketplaceRulesMode ? 0 : (screeningBreakdown?.aiRejectedCount ?? null);
  return (
    <section className="affiliate-campaign-funnel">
      <div className="affiliate-campaign-section-heading">
        <div>
          <span>{t("ecommerce.affiliateCampaign.todayFunnel")}</span>
          <h3>{t("ecommerce.affiliateCampaign.discoveryToInvitation")}</h3>
          <p>{t("ecommerce.affiliateCampaign.funnelDescription")}</p>
          {legacyUnrecorded && (
            <small>{t("ecommerce.affiliateCampaign.legacyFunnelPartial")}</small>
          )}
        </div>
      </div>
      <div className="affiliate-campaign-funnel-flow">
        <div className="affiliate-campaign-funnel-mainline">
          <CampaignFunnelStage
            index="01"
            label={t("ecommerce.affiliateCampaign.funnel.scannedToday")}
            value={counters?.scanned ?? 0}
            tone="neutral"
            note={t("ecommerce.affiliateCampaign.searchConditionsUsedToday", {
              count: searchPlanCount,
            })}
          />
          <span className="affiliate-campaign-funnel-connector" aria-hidden="true" />
          <CampaignFunnelStage
            index="02"
            label={t("ecommerce.affiliateCampaign.screening.passed")}
            value={qualifiedCount}
            tone="primary"
            details={[
              {
                label: t("ecommerce.affiliateCampaign.screening.evaluated"),
                value: counters?.evaluated ?? 0,
                tooltip: t("ecommerce.affiliateCampaign.screening.evaluatedHint"),
              },
              {
                label: t("ecommerce.affiliateCampaign.screening.passRate"),
                value: passRate,
                suffix: "%",
                tooltip: t("ecommerce.affiliateCampaign.screening.rateHint"),
              },
            ]}
          />
          <span className="affiliate-campaign-funnel-connector" aria-hidden="true" />
          <CampaignFunnelStage
            index="03"
            label={t("ecommerce.affiliateCampaign.funnel.scheduledToday")}
            value={counters?.scheduled ?? 0}
            tone="primary"
            note={t("ecommerce.affiliateCampaign.funnelTooltip.scheduled")}
          />
          <span className="affiliate-campaign-funnel-connector" aria-hidden="true" />
          <CampaignFunnelStage
            index="04"
            label={t("ecommerce.affiliateCampaign.funnel.targetInvitationsSent")}
            value={counters?.sent ?? 0}
            tone="success"
            note={t("ecommerce.affiliateCampaign.funnelTooltip.sent")}
            actionLabel={t("ecommerce.affiliateCampaign.openSentCreators")}
            onActivate={onOpenSentCreators}
          />
        </div>
        <div className="affiliate-campaign-funnel-branches">
          <div className="affiliate-campaign-funnel-branch is-filtered">
            <span aria-hidden="true" />
            <CampaignFunnelStage
              index="01A"
              label={t("ecommerce.affiliateCampaign.screening.beforeScreening")}
              value={ineligibleTotal}
              tone="warning"
              details={[
                {
                  label: t("ecommerce.affiliateCampaign.funnel.duplicate"),
                  value: duplicate,
                  tooltip: t("ecommerce.affiliateCampaign.funnelTooltip.duplicate"),
                },
                {
                  label: t("ecommerce.affiliateCampaign.funnel.protected"),
                  value: protectedCount,
                  tooltip: t("ecommerce.affiliateCampaign.funnelTooltip.protected"),
                },
                {
                  label: t("ecommerce.affiliateCampaign.funnel.outreachPolicyBlocked"),
                  value: outreachPolicyCount,
                  tooltip: t("ecommerce.affiliateCampaign.funnelTooltip.outreachPolicyBlocked"),
                },
              ]}
              collapsibleDetails
              detailsLabel={t("ecommerce.affiliateCampaign.viewBreakdown")}
            />
          </div>
          <div className="affiliate-campaign-funnel-branch is-screened">
            <span aria-hidden="true" />
            <CampaignFunnelStage
              index="02A"
              label={t("ecommerce.affiliateCampaign.screening.aiFiltered")}
              labelTooltip={t("ecommerce.affiliateCampaign.screening.aiModeTooltip")}
              value={aiRejectedCount}
              tone="warning"
              note={
                marketplaceRulesMode
                  ? t("ecommerce.affiliateCampaign.screening.marketplaceModeZero")
                  : undefined
              }
              details={
                !marketplaceRulesMode
                  ? [
                      {
                        label: t("ecommerce.affiliateCampaign.screening.otherFiltered"),
                        value: screeningBreakdown?.otherRejectedCount ?? null,
                        tooltip: t("ecommerce.affiliateCampaign.screening.breakdownHint"),
                      },
                      ...(screeningBreakdown?.unattributedRejectedCount
                        ? [
                            {
                              label: t("ecommerce.affiliateCampaign.screening.unattributed"),
                              value: screeningBreakdown.unattributedRejectedCount,
                              tooltip: t("ecommerce.affiliateCampaign.screening.breakdownHint"),
                            },
                          ]
                        : []),
                    ]
                  : []
              }
            />
          </div>
          <div className="affiliate-campaign-funnel-branch is-failed">
            <span aria-hidden="true" />
            <CampaignFunnelStage
              index="03A"
              label={t("ecommerce.affiliateCampaign.funnel.deliveryFailed")}
              value={counters?.failed ?? 0}
              tone="danger"
              details={failureBreakdown.map((reason) => ({
                label: t(`ecommerce.affiliateCampaign.deliveryFailure.${reason.category}`),
                value: reason.count,
                tooltip: t(`ecommerce.affiliateCampaign.deliveryFailureTooltip.${reason.category}`),
              }))}
              emptyNote={t("ecommerce.affiliateCampaign.noDeliveryFailuresToday")}
              hint={
                weeklyQuotaMayBeFull
                  ? t("ecommerce.affiliateCampaign.quota.funnelRejectedHint")
                  : undefined
              }
              collapsibleDetails
              detailsLabel={t("ecommerce.affiliateCampaign.viewBreakdown")}
            />
          </div>
        </div>
      </div>
      <div className="affiliate-campaign-screening-context">
        <strong>
          {creatorListMode
            ? t("ecommerce.affiliateCampaign.creatorList.strategyTitle")
            : t(
                `ecommerce.affiliateCampaign.screening.${
                  selectionStrategy === GQL.AffiliateCampaignSelectionStrategy.AiPreApproval
                    ? "aiMode"
                    : selectionStrategy === GQL.AffiliateCampaignSelectionStrategy.MarketplaceRules
                      ? "rulesMode"
                      : "modeUnknown"
                }`,
              )}
        </strong>
        <p>
          {creatorListMode
            ? t("ecommerce.affiliateCampaign.creatorList.screeningHint")
            : t(
                `ecommerce.affiliateCampaign.screening.${
                  selectionStrategy === GQL.AffiliateCampaignSelectionStrategy.AiPreApproval
                    ? "aiHint"
                    : "rulesHint"
                }`,
              )}
        </p>
        <small>
          {t(
            `ecommerce.affiliateCampaign.screening.${screeningUnavailable && !marketplaceRulesMode ? "unavailable" : "breakdownHint"}`,
          )}
        </small>
        <small>{t("ecommerce.affiliateCampaign.screening.scopeHint")}</small>
      </div>
    </section>
  );
}

type CampaignFunnelDetail = {
  label: string;
  value: number | null;
  tooltip: string;
  suffix?: "%";
};

function CampaignFunnelStage({
  index,
  label,
  labelTooltip,
  value,
  tone,
  details = [],
  note,
  emptyNote,
  hint,
  collapsibleDetails = false,
  detailsLabel,
  actionLabel,
  onActivate,
}: {
  index: string;
  label: string;
  labelTooltip?: string;
  value: number | null;
  tone: "neutral" | "warning" | "primary" | "danger" | "success";
  details?: CampaignFunnelDetail[];
  note?: string;
  emptyNote?: string;
  /** A caution under the stage whatever its details are. */
  hint?: string;
  collapsibleDetails?: boolean;
  detailsLabel?: string;
  /** With `onActivate`, the whole stage becomes a button labelled by this text. */
  actionLabel?: string;
  onActivate?: () => void;
}) {
  const detailRows = details.length > 0 && (
    <div className="affiliate-campaign-funnel-details">
      {details.map((detail) => (
        <div key={detail.label}>
          <AffiliateMetricLabel label={detail.label} tooltip={detail.tooltip} />
          <strong>
            {detail.value == null
              ? "—"
              : detail.suffix === "%"
                ? `${detail.value.toFixed(1)}%`
                : formatNumber(detail.value)}
          </strong>
        </div>
      ))}
    </div>
  );
  return (
    <article
      className={`affiliate-campaign-funnel-stage data-card-hover is-${tone}${
        onActivate ? " is-interactive" : ""
      }`}
    >
      <header>
        <span>{index}</span>
        <strong>
          {labelTooltip ? <AffiliateMetricLabel label={label} tooltip={labelTooltip} /> : label}
        </strong>
      </header>
      <div className="affiliate-campaign-funnel-stage-value">
        {value == null ? "—" : formatNumber(value)}
      </div>
      {details.length > 0 && collapsibleDetails ? (
        <details className="affiliate-campaign-funnel-detail-disclosure">
          <summary>{detailsLabel}</summary>
          {detailRows}
        </details>
      ) : details.length > 0 ? (
        detailRows
      ) : note || emptyNote ? (
        <p>{note ?? emptyNote}</p>
      ) : null}
      {hint && (
        <TkText as="p" tone="secondary" size="supporting">
          {hint}
        </TkText>
      )}
      {onActivate && (
        <button
          type="button"
          className="affiliate-campaign-funnel-stage-action"
          onClick={onActivate}
        >
          {actionLabel}
          <span aria-hidden="true">→</span>
        </button>
      )}
    </article>
  );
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

function campaignWizardSteps(t: (key: string) => string) {
  return [
    { id: "1", label: t("ecommerce.affiliateCampaign.wizardShop") },
    { id: "2", label: t("ecommerce.affiliateCampaign.wizardTarget") },
    { id: "3", label: t("ecommerce.affiliateCampaign.wizardMessage") },
    { id: "4", label: t("ecommerce.affiliateCampaign.wizardConfirm") },
  ];
}

function ConfirmationItem({ title, value }: { title: string; value: string }) {
  return (
    <div>
      <span>{title}</span>
      <strong>{value}</strong>
    </div>
  );
}

/** "6 / 40 target": a count against its denominator, as one metric value. */
function campaignRatioValue(value: number, denominator: number | null, unit: string): string {
  return `${formatNumber(value)} / ${denominator == null ? "—" : formatNumber(denominator)} ${unit}`;
}

function campaignStatusTone(
  status: GQL.AffiliateCampaignStatus,
): "success" | "warning" | "neutral" {
  if (status === GQL.AffiliateCampaignStatus.Active) return "success";
  if (status === GQL.AffiliateCampaignStatus.Paused) return "warning";
  return "neutral";
}

function campaignStatusLabel(status: GQL.AffiliateCampaignStatus, t: (key: string) => string) {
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

function isTerminalCampaignStatus(status: GQL.AffiliateCampaignStatus): boolean {
  return (
    status === GQL.AffiliateCampaignStatus.Archived ||
    status === GQL.AffiliateCampaignStatus.Completed
  );
}

function campaignStateLabel(status: string, t: (key: string) => string) {
  return t(`ecommerce.affiliateCampaign.creatorState.${status.toLowerCase()}`);
}

function eligibilityCategoryLabel(category: string, t: (key: string) => string) {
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

const GENERIC_QUALIFIED_DECISION_CODES = new Set([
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

export function isAffiliateCampaignCommissionRateValid(value: string | number): boolean {
  const rate = Number(value);
  return Number.isFinite(rate) && rate >= 1 && rate <= 80;
}

export function estimateCampaignCadence(target: number, submitted: number) {
  const remaining = Math.max(0, target - submitted);
  return (remaining / 12).toFixed(1);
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

export function campaignFunnelCounterValue(input: {
  counterSchemaVersion: number;
  value: number;
  introducedInVersion?: number;
}): number | null {
  return input.counterSchemaVersion < (input.introducedInVersion ?? 1) ? null : input.value;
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

function searchPlanGenerationErrorMessage(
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

function campaignReadinessMessage(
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

/** The backend's limit for the product name used in the first message. */
export const CAMPAIGN_MESSAGE_PRODUCT_NAME_MAX_LENGTH = 80;

/**
 * Whether the product name the message would use is over the backend's limit.
 * An empty field falls back to the catalogue title, which is often far longer,
 * so this is checked on the value that would be sent, normalized the way the
 * backend normalizes it before counting.
 */
export function campaignMessageProductNameTooLong(
  form: Pick<CampaignForm, "firstTouchMode" | "messageProductName">,
  productTitle: string,
): boolean {
  const value = campaignMessageProductNameInput(form, productTitle);
  if (value === undefined) return false;
  const normalized = value.normalize("NFKC").trim().replace(/\s+/gu, " ");
  return normalized.length > CAMPAIGN_MESSAGE_PRODUCT_NAME_MAX_LENGTH;
}

export function campaignMessageProductNameInput(
  form: Pick<CampaignForm, "firstTouchMode" | "messageProductName">,
  productTitle: string,
): string | undefined {
  return campaignSkipsDirectMessage(form.firstTouchMode)
    ? undefined
    : form.messageProductName.trim() || productTitle;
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

function campaignExecutionReasonLabel(reason: string, t: (key: string) => string): string {
  if (reason === "INSUFFICIENT_QUALIFIED_CREATORS") {
    return t("ecommerce.affiliateCampaign.underDeliveryInsufficientCreators");
  }
  if (reason === "OUTREACH_WINDOW_CLOSED") {
    return t("ecommerce.affiliateCampaign.underDeliveryWindowClosed");
  }
  return t("ecommerce.affiliateCampaign.underDeliveryGeneric");
}

function formatNumber(value: number) {
  return new Intl.NumberFormat().format(value);
}

function formatProbability(value?: number | null) {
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

function formatDateTime(value: string) {
  return formatShortDateTime(value, panelI18n.language);
}

type GuidancePreviewState = { forKey: string } & (
  | { status: "loading" }
  | { status: "error"; errorKey: GuidancePreviewErrorKey }
  | {
      status: "ready";
      /** The interpretation the pre-launch check reads the creator rules from. */
      interpretationId: string;
      checklist: GuidanceChecklistItemView[];
      restatement: string | null;
    }
);

/** Copies a response checklist into plain rows so no response object outlives the render. */
function guidanceChecklistView(
  checklist: readonly GQL.AffiliateCampaignGuidanceChecklistItem[],
): GuidanceChecklistItemView[] {
  return checklist.map((item) => ({
    requirement: item.requirement,
    treatment: item.treatment,
    note: item.note ?? null,
  }));
}

export function normalizeCampaignExplanationLocale(
  value: string,
): "EN" | "ZH" | "DE" | "ES" | "FR" | "ID" | "IT" | "TH" {
  const locale = value.normalize("NFKC").trim().toLocaleLowerCase().split(/[-_]/u)[0];
  return ["en", "zh", "de", "es", "fr", "id", "it", "th"].includes(locale)
    ? (locale.toLocaleUpperCase() as "EN" | "ZH" | "DE" | "ES" | "FR" | "ID" | "IT" | "TH")
    : "EN";
}

function shortId(value: string) {
  return value.length > 14 ? `${value.slice(0, 7)}…${value.slice(-5)}` : value;
}

function campaignOutreachDisposition(status: string): "reached" | "hold" | "not_reached" {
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

export function renderAffiliateCampaignTemplatePreview(
  template: string,
  productName: string,
  shopName: string,
) {
  return template
    .replaceAll("{{creator_name}}", "Alex")
    .replaceAll("{{product_name}}", productName)
    .replaceAll("{{shop_name}}", shopName);
}

/** Customer-facing commission summary. Product ids belong in technical
 * metadata and must never be concatenated into this label. */
export function affiliateCampaignCommissionRange(
  values: ReadonlyArray<number | string | null | undefined>,
): string {
  const rates = [
    ...new Set(
      values.flatMap((value) => {
        if (value == null || String(value).trim() === "") return [];
        const numeric = Number(value);
        return Number.isFinite(numeric) ? [numeric] : [];
      }),
    ),
  ].sort((left, right) => left - right);
  if (rates.length === 0) return "—";
  const format = (value: number) =>
    `${new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(value)}%`;
  const first = format(rates[0]!);
  const last = format(rates[rates.length - 1]!);
  return first === last ? first : `${first}–${last}`;
}
