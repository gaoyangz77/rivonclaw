import { GQL } from "@rivonclaw/core";
import type { TFunction } from "i18next";

/**
 * The AI Affiliate switch as the editor holds it (ADR-175): the master switch and the kinds of
 * creator work it does not cover, and (ADR-181) whether content follow-up messages go out without
 * review. Plain data, no React. The list and the option are kept while the switch (or the follow-up
 * scope) is off, so turning it back on restores what the seller had ticked.
 */
export interface AffiliateAiValue {
  enabled: boolean;
  disabledScopes: GQL.AffiliateAiScope[];
  /** Stored as ticked; it takes effect only while the switch and the follow-up scope are on (`isDirectSendEffective`). */
  contentFollowUpDirectSend: boolean;
}

/** The scopes in the order the editor lists them, which is also the order they are saved in. */
export const AFFILIATE_AI_SCOPES: readonly GQL.AffiliateAiScope[] = [
  GQL.AffiliateAiScope.SampleReview,
  GQL.AffiliateAiScope.CreatorReply,
  GQL.AffiliateAiScope.ProactiveFollowUp,
];

/** Translation key of a scope: `shopSettings.groups.affiliateAiEnabled.scopes.<key>.*`. */
export const AFFILIATE_AI_SCOPE_KEYS: Record<GQL.AffiliateAiScope, string> = {
  [GQL.AffiliateAiScope.SampleReview]: "sampleReview",
  [GQL.AffiliateAiScope.CreatorReply]: "creatorReply",
  [GQL.AffiliateAiScope.ProactiveFollowUp]: "proactiveFollowUp",
};

const STEM = "shopSettings.groups.affiliateAiEnabled";

/** A switch being set up for the first time: on, with every scope on. */
export const EMPTY_AFFILIATE_AI: AffiliateAiValue = { enabled: true, disabledScopes: [], contentFollowUpDirectSend: false };

/** The list in the editor's order, without repeats. An account saved before ADR-175 has no list: every scope on. */
export function normalizeDisabledScopes(
  scopes: readonly GQL.AffiliateAiScope[] | null | undefined,
): GQL.AffiliateAiScope[] {
  const held = new Set(scopes ?? []);
  return AFFILIATE_AI_SCOPES.filter((scope) => held.has(scope));
}

export function affiliateAiValue(
  enabled: boolean,
  disabledScopes: readonly GQL.AffiliateAiScope[] | null | undefined,
  contentFollowUpDirectSend: boolean | null | undefined = false,
): AffiliateAiValue {
  return {
    enabled,
    disabledScopes: normalizeDisabledScopes(disabledScopes),
    contentFollowUpDirectSend: contentFollowUpDirectSend === true,
  };
}

export function sameAffiliateAi(a: AffiliateAiValue, b: AffiliateAiValue): boolean {
  return (
    a.enabled === b.enabled &&
    a.contentFollowUpDirectSend === b.contentFollowUpDirectSend &&
    normalizeDisabledScopes(a.disabledScopes).join() === normalizeDisabledScopes(b.disabledScopes).join()
  );
}

/** Whether the AI is on with nothing left to do: the backend refuses to save it. */
export function isEveryScopeDisabled(value: AffiliateAiValue): boolean {
  return value.enabled && normalizeDisabledScopes(value.disabledScopes).length === AFFILIATE_AI_SCOPES.length;
}

export function validateAffiliateAi(value: AffiliateAiValue, t: TFunction): string | null {
  return isEveryScopeDisabled(value) ? t(`${STEM}.allOff`) : null;
}

/** Whether follow-up messages for a content video go out without review: the option is ticked and the AI follows up at all. */
export function isDirectSendEffective(value: AffiliateAiValue): boolean {
  return (
    value.enabled &&
    value.contentFollowUpDirectSend &&
    !value.disabledScopes.includes(GQL.AffiliateAiScope.ProactiveFollowUp)
  );
}

/** Whether this save makes direct sending take effect: it is effective in `value` and was not in `saved` (or nothing is saved). */
export function newlyDirectSend(value: AffiliateAiValue, saved: AffiliateAiValue | null): boolean {
  return isDirectSendEffective(value) && !(saved && isDirectSendEffective(saved));
}

/** The scopes this save switches off while the AI stays on: ticked in `saved` (or nothing saved), unticked in `value`. */
export function newlyDisabledScopes(value: AffiliateAiValue, saved: AffiliateAiValue | null): GQL.AffiliateAiScope[] {
  if (!value.enabled || saved?.enabled === false) return [];
  const before = new Set(saved?.disabledScopes ?? []);
  return normalizeDisabledScopes(value.disabledScopes).filter((scope) => !before.has(scope));
}

/** The scopes that stay on in `value`. */
export function enabledScopes(value: AffiliateAiValue): GQL.AffiliateAiScope[] {
  const off = new Set(value.disabledScopes);
  return AFFILIATE_AI_SCOPES.filter((scope) => !off.has(scope));
}

/** The scopes as a list: their short names (a table cell), or their full labels (a sentence in a dialog). */
export function describeScopes(
  scopes: readonly GQL.AffiliateAiScope[],
  t: TFunction,
  form: "short" | "label" = "short",
): string {
  return scopes.map((scope) => t(`${STEM}.scopes.${AFFILIATE_AI_SCOPE_KEYS[scope]}.${form}`)).join(t(`${STEM}.scopeSeparator`));
}

/** "On", "Off", or "On · sample review, replies" while some scope is off; "· follow-ups sent directly" is added while that option is in effect. */
export function describeAffiliateAi(value: AffiliateAiValue, t: TFunction): string {
  if (!value.enabled) return t("shopSettings.values.off");
  const scopes = enabledScopes(value);
  const base =
    scopes.length === AFFILIATE_AI_SCOPES.length
      ? t("shopSettings.values.on")
      : t(`${STEM}.describeSome`, { scopes: describeScopes(scopes, t) });
  return isDirectSendEffective(value) ? t(`${STEM}.describeDirectSend`, { base }) : base;
}
