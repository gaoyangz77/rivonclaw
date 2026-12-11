// ADR-162 §3/§3a: the AI check on the Campaign wizard's last step. Pure functions over the plain
// wizard fields and the plain GraphQL answer: which request the check asks, when its answer still
// describes the draft, how a suggestion changes the form and how that is undone, and the sentences
// the Panel writes around the Backend's (the Backend writes the findings and advice itself).
import { GQL } from "@rivonclaw/core";
import { isKnownTimeZone } from "../../lib/format-datetime.js";
import {
  describeQuotaGroup,
  formatQuotaMoment,
  type QuotaGroupView,
} from "./affiliate-campaign-quota.js";

type Translate = (key: string, options?: Record<string, unknown>) => string;

const KEY = "ecommerce.affiliateCampaign.quota.draftCheck";
const CAMPAIGN_KEY = "ecommerce.affiliateCampaign";

const { MarketplaceRules, AiPreApproval, CreatorList } = GQL.AffiliateCampaignSelectionStrategy;
const { Uniform, Fast } = GQL.AffiliateCampaignOutreachPacingMode;
const Field = GQL.AffiliateCampaignDraftSuggestionField;

/** The wizard fields the check reads and a suggestion can change. All plain values. */
export interface DraftCheckFields {
  /** The seller's text; the check needs a positive whole number. */
  dailyTarget: string;
  endDays: string;
  strategy: GQL.AffiliateCampaignSelectionStrategy;
  verticalCreatorsOnly: boolean;
  outreachPacingMode: GQL.AffiliateCampaignOutreachPacingMode;
}

/** What the draft is about that the form fields above do not say. */
export interface DraftCheckContext {
  shopId: string;
  /** The stored Campaign being edited; null for a new one. */
  campaignId: string | null;
  /** The interpretation of the current 搜索方向说明, when there is one. */
  guidanceInterpretationId: string | null;
  /** Rows of the confirmed creator list; null unless the draft is a creator list. */
  creatorListSize: number | null;
  uiLocale: GQL.AffiliateCampaignSearchPlanExplanationLocale;
}

function positiveWholeNumber(text: string): number | null {
  const trimmed = text.trim();
  if (!/^\d+$/u.test(trimmed)) return null;
  const value = Number(trimmed);
  return Number.isSafeInteger(value) && value >= 1 ? value : null;
}

/** The request for this draft, or null while the target or the end days are not whole numbers. */
export function draftCheckInput(
  fields: DraftCheckFields,
  context: DraftCheckContext,
): GQL.AnalyzeAffiliateCampaignDraftInput | null {
  const dailyOutreachTarget = positiveWholeNumber(fields.dailyTarget);
  const endDays = positiveWholeNumber(fields.endDays);
  if (!context.shopId || dailyOutreachTarget === null || endDays === null) return null;
  const isList = fields.strategy === CreatorList;
  return {
    shopId: context.shopId,
    ...(context.campaignId ? { campaignId: context.campaignId } : {}),
    strategy: fields.strategy,
    // A creator list has no search; the Backend treats the option as always on there.
    ...(isList ? {} : { verticalCreatorsOnly: fields.verticalCreatorsOnly }),
    dailyOutreachTarget,
    outreachPacingMode: fields.outreachPacingMode,
    endDays,
    ...(context.guidanceInterpretationId
      ? { guidanceInterpretationId: context.guidanceInterpretationId }
      : {}),
    ...(isList && context.creatorListSize !== null
      ? { creatorListSize: context.creatorListSize }
      : {}),
    uiLocale: context.uiLocale,
  };
}

/**
 * Identity of a check request: an answer describes exactly this draft. Built from every field of
 * the request, so any difference means a shown answer is stale.
 */
export function draftCheckKey(input: GQL.AnalyzeAffiliateCampaignDraftInput): string {
  return JSON.stringify([
    input.shopId,
    input.campaignId ?? null,
    input.strategy,
    input.verticalCreatorsOnly ?? null,
    input.dailyOutreachTarget,
    input.outreachPacingMode,
    input.endDays,
    input.guidanceInterpretationId ?? null,
    input.creatorListSize ?? null,
    input.uiLocale,
  ]);
}

/** A change to the form fields; the same shape adopts a suggestion and undoes it. */
export type DraftFieldPatch = Partial<DraftCheckFields>;

/** A suggestion the form can represent, with the value already in the form's own type. */
export type DraftSuggestion = { reason: string } & (
  | { field: typeof GQL.AffiliateCampaignDraftSuggestionField.DailyOutreachTarget; value: number }
  | { field: typeof GQL.AffiliateCampaignDraftSuggestionField.VerticalCreatorsOnly; value: boolean }
  | {
      field: typeof GQL.AffiliateCampaignDraftSuggestionField.OutreachPacingMode;
      value: GQL.AffiliateCampaignOutreachPacingMode;
    }
  | {
      field: typeof GQL.AffiliateCampaignDraftSuggestionField.SelectionStrategy;
      value: GQL.AffiliateCampaignSelectionStrategy;
    }
);

function parseSuggestion(
  suggestion: GQL.AffiliateCampaignDraftSuggestion,
  draft: { editing: boolean; creatorList: boolean },
): DraftSuggestion | null {
  const { reason, value } = suggestion;
  switch (suggestion.field) {
    case Field.DailyOutreachTarget: {
      const target = positiveWholeNumber(value);
      return target === null ? null : { field: suggestion.field, value: target, reason };
    }
    case Field.VerticalCreatorsOnly:
      // A creator list has no search to narrow.
      if (draft.creatorList) return null;
      if (value === "true") return { field: suggestion.field, value: true, reason };
      if (value === "false") return { field: suggestion.field, value: false, reason };
      return null;
    case Field.OutreachPacingMode:
      if (value === Uniform || value === Fast) return { field: suggestion.field, value, reason };
      return null;
    case Field.SelectionStrategy:
      // Fixed once the Campaign exists (ADR-106), and a list is never what the check switches to.
      if (draft.editing || draft.creatorList) return null;
      if (value === MarketplaceRules || value === AiPreApproval) {
        return { field: suggestion.field, value, reason };
      }
      return null;
    default:
      // A field a newer Backend added: this form has nothing to change for it.
      return null;
  }
}

/**
 * The suggestions this form can adopt, in the Backend's order, one per field. A value the form
 * cannot represent is left out; the Panel never rewrites it.
 */
export function parseDraftSuggestions(
  suggestions: readonly GQL.AffiliateCampaignDraftSuggestion[],
  draft: { editing: boolean; creatorList: boolean },
): DraftSuggestion[] {
  const parsed: DraftSuggestion[] = [];
  for (const suggestion of suggestions) {
    const next = parseSuggestion(suggestion, draft);
    if (next && !parsed.some((existing) => existing.field === next.field)) parsed.push(next);
  }
  return parsed;
}

/** The form change that adopts a suggestion. */
export function suggestionPatch(suggestion: DraftSuggestion): DraftFieldPatch {
  switch (suggestion.field) {
    case Field.DailyOutreachTarget:
      return { dailyTarget: String(suggestion.value) };
    case Field.VerticalCreatorsOnly:
      return { verticalCreatorsOnly: suggestion.value };
    case Field.OutreachPacingMode:
      return { outreachPacingMode: suggestion.value };
    case Field.SelectionStrategy:
      return { strategy: suggestion.value };
  }
}

/** The form's current value for what a suggestion changes. */
export function currentPatch(
  field: GQL.AffiliateCampaignDraftSuggestionField,
  fields: DraftCheckFields,
): DraftFieldPatch {
  switch (field) {
    case Field.DailyOutreachTarget:
      return { dailyTarget: fields.dailyTarget };
    case Field.VerticalCreatorsOnly:
      return { verticalCreatorsOnly: fields.verticalCreatorsOnly };
    case Field.OutreachPacingMode:
      return { outreachPacingMode: fields.outreachPacingMode };
    case Field.SelectionStrategy:
      return { strategy: fields.strategy };
    default:
      return {};
  }
}

/** True when every field in `patch` already holds that value. */
export function patchHolds(fields: DraftCheckFields, patch: DraftFieldPatch): boolean {
  return (Object.keys(patch) as Array<keyof DraftFieldPatch>).every(
    (key) => fields[key] === patch[key],
  );
}

/** One suggestion the seller adopted: what the form held before and what it holds now. */
export interface DraftAdoption {
  field: GQL.AffiliateCampaignDraftSuggestionField;
  previous: DraftFieldPatch;
  applied: DraftFieldPatch;
}

export function adoptSuggestion(
  suggestion: DraftSuggestion,
  fields: DraftCheckFields,
): DraftAdoption {
  return {
    field: suggestion.field,
    previous: currentPatch(suggestion.field, fields),
    applied: suggestionPatch(suggestion),
  };
}

/**
 * The adoptions still in force. One the seller changed afterwards by hand is dropped: the form no
 * longer holds the adopted value, so it is the seller's own edit now and the answer is stale.
 */
export function standingAdoptions(
  adoptions: readonly DraftAdoption[],
  fields: DraftCheckFields,
): DraftAdoption[] {
  return adoptions.filter((adoption) => patchHolds(fields, adoption.applied));
}

/**
 * The fields as they were when the answer was asked for: standing adoptions put back. An answer is
 * stale when the draft changed in any way other than adopting one of its own suggestions, so the
 * freshness check compares this, not the form.
 */
export function fieldsBeforeAdoptions(
  fields: DraftCheckFields,
  standing: readonly DraftAdoption[],
): DraftCheckFields {
  return standing.reduce<DraftCheckFields>(
    (current, adoption) => ({ ...current, ...adoption.previous }),
    fields,
  );
}

// ─── the seller's words ───────────────────────────────────────────────────────────────────────

/** What a form value reads as in a "from → to" line. */
export function describeDraftFieldValue(
  patch: DraftFieldPatch,
  t: Translate,
  locale: string,
): string {
  if (patch.dailyTarget !== undefined) {
    const count = Number(patch.dailyTarget);
    return t(`${KEY}.value.perDay`, {
      count: Number.isFinite(count)
        ? new Intl.NumberFormat(locale).format(count)
        : patch.dailyTarget,
    });
  }
  if (patch.verticalCreatorsOnly !== undefined) {
    return t(`${KEY}.value.${patch.verticalCreatorsOnly ? "on" : "off"}`);
  }
  if (patch.outreachPacingMode !== undefined) {
    return t(`${CAMPAIGN_KEY}.pacing.${patch.outreachPacingMode === Fast ? "fast" : "uniform"}`);
  }
  if (patch.strategy !== undefined) {
    switch (patch.strategy) {
      case AiPreApproval:
        return t(`${CAMPAIGN_KEY}.strategyMlTitle`);
      case CreatorList:
        return t(`${CAMPAIGN_KEY}.creatorList.strategyTitle`);
      default:
        return t(`${CAMPAIGN_KEY}.strategyRuleTitle`);
    }
  }
  return "";
}

/** The label the wizard shows for the field a suggestion changes. */
export function draftFieldLabel(
  field: GQL.AffiliateCampaignDraftSuggestionField,
  t: Translate,
): string {
  switch (field) {
    case Field.DailyOutreachTarget:
      return t(`${CAMPAIGN_KEY}.dailyTarget`);
    case Field.VerticalCreatorsOnly:
      return t(`${CAMPAIGN_KEY}.verticalCreatorsOnly`);
    case Field.OutreachPacingMode:
      return t(`${CAMPAIGN_KEY}.pacing.label`);
    case Field.SelectionStrategy:
      return t(`${CAMPAIGN_KEY}.selectionStrategy`);
    default:
      return "";
  }
}

export type DraftCheckHeadline =
  | { tone: "success"; text: string }
  | { tone: "warning"; text: string }
  | { tone: "info"; text: string };

/** The verdict badge: how many findings need a look, or that it is only for reference. */
export function draftCheckHeadline(
  analysis: Pick<GQL.AffiliateCampaignDraftAnalysis, "verdict" | "findings">,
  t: Translate,
): DraftCheckHeadline {
  if (analysis.verdict === GQL.AffiliateCampaignDraftAnalysisVerdict.Ok) {
    return { tone: "success", text: t(`${KEY}.verdictOk`) };
  }
  if (analysis.findings.length === 0) {
    return { tone: "info", text: t(`${KEY}.verdictReference`) };
  }
  return {
    tone: "warning",
    text: t(`${KEY}.verdictAttention`, { count: analysis.findings.length }),
  };
}

/** The seller-kind label; an unclear kind has none and only its sentence is shown. */
export function draftSellerKindLabel(kind: GQL.AffiliateCampaignSellerKind, t: Translate) {
  switch (kind) {
    case GQL.AffiliateCampaignSellerKind.Small:
      return t(`${KEY}.kind.small`);
    case GQL.AffiliateCampaignSellerKind.MidSize:
      return t(`${KEY}.kind.midSize`);
    case GQL.AffiliateCampaignSellerKind.Brand:
      return t(`${KEY}.kind.brand`);
    default:
      return null;
  }
}

/** A time zone Intl knows, or null: the quota's reset moment is shown only in a real one. */
export function usableTimeZone(zone: string | null | undefined): string | null {
  return zone && isKnownTimeZone(zone) ? zone : null;
}

export interface DraftQuotaSummary {
  title: string;
  subtitle: string | null;
  groups: QuotaGroupView[];
  /** A one-off allowance has a single bar instead of groups. */
  oneOff: { used: number | null; limit: number | null; valueText: string | null } | null;
}

type DraftQuota = Pick<
  GQL.AffiliateOutreachQuota,
  "kind" | "gmvTier" | "periodEnd" | "totalLimit" | "totalUsed" | "groups"
>;

/**
 * The quota block beside the check. Only a weekly quota or a one-off allowance has one; a shop
 * with no quota to read (or one that could not be read) gets none, and the check never mentions it.
 */
export function describeDraftQuota(
  quota: DraftQuota,
  ctx: { t: Translate; locale: string; timeZone: string | null },
): DraftQuotaSummary | null {
  const { t, locale } = ctx;
  const number = (value: number) => new Intl.NumberFormat(locale).format(value);
  if (quota.kind === GQL.AffiliateOutreachQuotaKind.OneOffAllowance) {
    const used = quota.totalUsed ?? null;
    const limit = quota.totalLimit ?? null;
    return {
      title: t("ecommerce.affiliateCampaign.quota.oneOff.title"),
      subtitle: null,
      groups: [],
      oneOff: {
        used,
        limit,
        valueText:
          used === null
            ? null
            : limit === null
              ? t("ecommerce.affiliateCampaign.quota.card.usedUnlimited", { used: number(used) })
              : t("ecommerce.affiliateCampaign.quota.card.used", {
                  used: number(used),
                  limit: number(limit),
                }),
      },
    };
  }
  if (quota.kind !== GQL.AffiliateOutreachQuotaKind.Weekly) return null;
  const reset =
    quota.periodEnd && ctx.timeZone
      ? formatQuotaMoment(quota.periodEnd, ctx.timeZone, locale, t)
      : null;
  const tier = quota.gmvTier ?? null;
  const subtitle =
    tier !== null && reset
      ? t(`${KEY}.quota.subtitle`, { tier, time: reset.text })
      : tier !== null
        ? t(`${KEY}.quota.subtitleTier`, { tier })
        : reset
          ? t(`${KEY}.quota.subtitleReset`, { time: reset.text })
          : null;
  return {
    title: t(`${KEY}.quota.title`),
    subtitle,
    groups: quota.groups.map((group) =>
      describeQuotaGroup(group, { t, locale, resetWeekday: reset?.weekday ?? null }),
    ),
    oneOff: null,
  };
}

/** The two lines under the quota: the shop's daily limit and what the other Campaigns use. */
export function describeDraftLimits(
  analysis: Pick<
    GQL.AffiliateCampaignDraftAnalysis,
    "shopDailyLimit" | "otherActiveCampaignCount" | "otherActiveDailyTargetSum"
  >,
  ctx: { t: Translate; locale: string },
): string[] {
  const { t, locale } = ctx;
  const number = (value: number) => new Intl.NumberFormat(locale).format(value);
  const lines: string[] = [];
  if (analysis.shopDailyLimit !== null && analysis.shopDailyLimit !== undefined) {
    lines.push(t(`${KEY}.limits.dailyLimit`, { limit: number(analysis.shopDailyLimit) }));
  }
  lines.push(
    analysis.otherActiveCampaignCount > 0
      ? t(`${KEY}.limits.otherCampaigns`, {
          count: analysis.otherActiveCampaignCount,
          sum: number(analysis.otherActiveDailyTargetSum),
        })
      : t(`${KEY}.limits.noOtherCampaigns`),
  );
  return lines;
}
