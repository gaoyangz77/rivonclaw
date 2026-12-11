

import {
  GQL,
} from "@rivonclaw/core";

import {
  campaignStrategyOffered,
} from "./affiliate-campaign-access.js";

import {
  type GuidanceChecklistItemView,
  type GuidancePreviewErrorKey,
} from "./affiliate-campaign-guidance.js";


import {
  isAffiliateCampaignNameValid,
} from "./affiliate-campaign-name.js";

/**
 * One row of the offer. The first row is the product discovery searches on and
 * the message names, so its order in this list is meaningful.
 */
export type CampaignProductForm = {
  productId: string;
  commissionRate: string;
  shopAdsCommissionRate: string;
};

export type CampaignForm = {
  shopId: string;
  products: CampaignProductForm[];
  name: string;
  dailyTarget: string;
  endDays: string;
  isSampleApprovalExempt: boolean;
  sellerContactEmail: string;
  /** Optional; published with the email on every Target Collaboration. "" clears it. */
  sellerContactWhatsapp: string;
  refreshProductSnapshot: boolean;
  searchPlanGuidance: string;
  strategy: GQL.AffiliateCampaignSelectionStrategy;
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
  refreshProductSnapshot: false,
  searchPlanGuidance: "",
  strategy: GQL.AffiliateCampaignSelectionStrategy.MarketplaceRules,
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

export const CAMPAIGN_TEMPLATE_VARIABLES = new Set(["creator_name", "product_name", "shop_name"]);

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

export function isWholeNumberInRange(value: string, min: number, max: number): boolean {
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

export function scopeFieldKey(field: CampaignScopeStepField, productIndex?: number): string {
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
export const PRODUCT_STATUS_LABEL_KEYS: Partial<Record<string, string>> = {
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

export const TARGET_STEP_ISSUE_MESSAGE_KEYS: Record<CampaignTargetStepIssueCode, string> = {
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

export function isAffiliateCampaignCommissionRateValid(value: string | number): boolean {
  const rate = Number(value);
  return Number.isFinite(rate) && rate >= 1 && rate <= 80;
}

export function estimateCampaignCadence(target: number, submitted: number) {
  const remaining = Math.max(0, target - submitted);
  return (remaining / 12).toFixed(1);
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

export type GuidancePreviewState = { forKey: string } & (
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
export function guidanceChecklistView(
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

export type CampaignProductPreview =
  | GQL.AffiliateCampaignProductPreview
  | GQL.AffiliateCampaignProductSnapshot;
