// ADR-162 §2: how the running Campaign's detail page words TikTok's weekly outreach quota and the
// stall diagnosis. Pure functions over the plain GraphQL answer: the Backend decides which checks
// fire and what evidence they carry; this file only turns them into the seller's sentences.
import { GQL } from "@rivonclaw/core";
import { formatLocalizedDateTimeParts } from "../../lib/format-datetime.js";

type Translate = (key: string, options?: Record<string, unknown>) => string;

const QUOTA_KEY = "ecommerce.affiliateCampaign.quota";

type QuotaGroupLike = Pick<GQL.AffiliateOutreachQuotaGroup, "levels">;

/** `Lv.3`, or `Lv.4–Lv.7` for a run of levels; levels with a gap are joined with a comma. */
export function quotaLevelsLabel(levels: readonly number[]): string {
  const sorted = [...new Set(levels)].sort((left, right) => left - right);
  const runs: Array<[number, number]> = [];
  for (const level of sorted) {
    const last = runs.at(-1);
    if (last && level === last[1] + 1) last[1] = level;
    else runs.push([level, level]);
  }
  return runs.map(([from, to]) => (from === to ? `Lv.${from}` : `Lv.${from}–Lv.${to}`)).join(", ");
}

function joinList(items: readonly string[], locale: string): string {
  return new Intl.ListFormat(locale, { style: "long", type: "conjunction" }).format(items);
}

/**
 * The level groups a check is about, as the seller sees them on the quota card ("Lv.3 and
 * Lv.4–Lv.7"). A check carries a flat list of levels; the quota's groups say how TikTok splits them.
 * Without matching groups (the quota could not be read) the flat list is shown as runs.
 */
export function quotaLevelGroupsLabel(
  levels: readonly number[],
  groups: readonly QuotaGroupLike[],
  locale: string,
): string {
  const wanted = new Set(levels);
  const matched = groups.filter(
    (group) => group.levels.length > 0 && group.levels.every((level) => wanted.has(level)),
  );
  const covered = new Set(matched.flatMap((group) => group.levels));
  const coversAll = [...wanted].every((level) => covered.has(level));
  if (matched.length === 0 || !coversAll) return quotaLevelsLabel(levels);
  return joinList(
    matched.map((group) => quotaLevelsLabel(group.levels)),
    locale,
  );
}

export interface QuotaMoment {
  weekday: string;
  time: string;
  zone: string;
  /** "Sun 11:00 (Los Angeles Time)" in the seller's language. */
  text: string;
}

/**
 * A moment in the Campaign's own time zone, never the browser's: the quota resets at a fixed
 * moment for the shop, whoever looks at it from wherever.
 */
export function formatQuotaMoment(
  iso: string,
  timeZone: string,
  locale: string,
  t: Translate,
): QuotaMoment {
  const parts = formatLocalizedDateTimeParts(iso, locale, {
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone,
    timeZoneName: "shortGeneric",
  });
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((candidate) => candidate.type === type)?.value ?? "";
  const weekday = part("weekday");
  const time = `${part("hour")}:${part("minute")}`;
  const zone = part("timeZoneName");
  return { weekday, time, zone, text: t(`${QUOTA_KEY}.moment`, { weekday, time, zone }) };
}

/** "2 minutes ago"; null when the quota was never read. Under a minute is "just now". */
export function quotaCheckedAgo(
  fetchedAt: string | null | undefined,
  nowMs: number,
  locale: string,
): { justNow: true } | { justNow: false; text: string } | null {
  if (!fetchedAt) return null;
  const minutes = Math.floor((nowMs - new Date(fetchedAt).getTime()) / 60_000);
  if (minutes < 1) return { justNow: true };
  return {
    justNow: false,
    text: new Intl.RelativeTimeFormat(locale, { numeric: "always" }).format(-minutes, "minute"),
  };
}

export function stallDiagnosisSubtitle(
  fetchedAt: string | null | undefined,
  nowMs: number,
  locale: string,
  t: Translate,
): string {
  const ago = quotaCheckedAgo(fetchedAt, nowMs, locale);
  if (!ago) return t(`${QUOTA_KEY}.diagnosis.subtitleUnknown`);
  return ago.justNow
    ? t(`${QUOTA_KEY}.diagnosis.subtitleJustNow`)
    : t(`${QUOTA_KEY}.diagnosis.subtitleAgo`, { ago: ago.text });
}

/** True when a check says something holds the Campaign back. */
export function isStallProblem(status: GQL.AffiliateCampaignStallCheckStatus): boolean {
  return (
    status === GQL.AffiliateCampaignStallCheckStatus.Problem ||
    status === GQL.AffiliateCampaignStallCheckStatus.Likely
  );
}

export function hasStallProblem(
  checks: ReadonlyArray<Pick<GQL.AffiliateCampaignStallCheck, "status">>,
): boolean {
  return checks.some((check) => isStallProblem(check.status));
}

/** Whether the weekly quota is what probably refuses creators (the funnel's rejected hint). */
export function weeklyQuotaHoldsBack(
  checks: ReadonlyArray<Pick<GQL.AffiliateCampaignStallCheck, "code" | "status">>,
): boolean {
  return checks.some(
    (check) =>
      check.code === GQL.AffiliateCampaignStallCheckCode.WeeklyQuotaGroupsFull &&
      isStallProblem(check.status),
  );
}

export type StallFixAction = "editRequirements" | "editCampaign";

export interface StallRow {
  code: GQL.AffiliateCampaignStallCheckCode;
  status: GQL.AffiliateCampaignStallCheckStatus;
  title: string;
  /** Sentences under the title: what is going on and when it lifts. */
  details: string[];
  /** The Provider's own reasons, shown as they came (delivery retries). */
  reasons: string[];
  fix: { text: string; action: StallFixAction } | null;
}

export interface StallRowContext {
  t: Translate;
  locale: string;
  timeZone: string;
  quota: { kind: GQL.AffiliateOutreachQuotaKind; groups: readonly QuotaGroupLike[] };
}

function present<T>(value: T | null | undefined): value is T {
  return value !== null && value !== undefined;
}

function notRunningReason(status: GQL.AffiliateCampaignStatus | null | undefined, t: Translate) {
  const key = (() => {
    switch (status) {
      case GQL.AffiliateCampaignStatus.Paused:
        return "paused";
      case GQL.AffiliateCampaignStatus.Completed:
      case GQL.AffiliateCampaignStatus.Archived:
        return "ended";
      case GQL.AffiliateCampaignStatus.Draft:
        return "draft";
      // Running on paper, but it needs setting up again or has no product to invite for.
      default:
        return "needsSetup";
    }
  })();
  return t(`${QUOTA_KEY}.check.notRunning.${key}`);
}

function fixFor(check: GQL.AffiliateCampaignStallCheck, ctx: StallRowContext) {
  const { t, locale } = ctx;
  const fix = check.fix;
  if (!fix) return null;
  switch (fix.kind) {
    case GQL.AffiliateCampaignStallFixKind.UseLevelGroupWithRoom: {
      if (!fix.levels || fix.levels.length === 0) return null;
      const levels = quotaLevelGroupsLabel(fix.levels, ctx.quota.groups, locale);
      return {
        action: "editRequirements" as const,
        text: present(fix.remaining)
          ? t(`${QUOTA_KEY}.fix.useLevelGroup`, {
              levels,
              remaining: new Intl.NumberFormat(locale).format(fix.remaining),
            })
          : t(`${QUOTA_KEY}.fix.useLevelGroupUnlimited`, { levels }),
      };
    }
    case GQL.AffiliateCampaignStallFixKind.TurnOffVerticalOnly:
      return { action: "editCampaign" as const, text: t(`${QUOTA_KEY}.fix.turnOffVerticalOnly`) };
    case GQL.AffiliateCampaignStallFixKind.LoosenCreatorRequirements:
      return {
        action: "editRequirements" as const,
        text: t(`${QUOTA_KEY}.fix.loosenCreatorRequirements`),
      };
    default:
      // A fix kind a newer Backend added: the diagnosis still reads, just without a shortcut.
      return null;
  }
}

/**
 * One diagnosis row. Returns null for a code or status this Panel version has no sentence for (a
 * newer Backend may add checks); the rest of the list still renders.
 */
export function describeStallCheck(
  check: GQL.AffiliateCampaignStallCheck,
  ctx: StallRowContext,
): StallRow | null {
  const { t, locale, timeZone } = ctx;
  const evidence = check.evidence;
  const number = (value: number) => new Intl.NumberFormat(locale).format(value);
  const moment = (iso: string | null | undefined) =>
    iso ? formatQuotaMoment(iso, timeZone, locale, t).text : null;
  const row = (
    title: string,
    parts: { details?: Array<string | null>; reasons?: string[]; fix?: boolean } = {},
  ): StallRow => ({
    code: check.code,
    status: check.status,
    title,
    details: (parts.details ?? []).filter((detail): detail is string => Boolean(detail)),
    reasons: parts.reasons ?? [],
    fix: parts.fix ? fixFor(check, ctx) : null,
  });
  const resumeAt = moment(evidence.resumeAt);
  const problem = isStallProblem(check.status);
  const ok = check.status === GQL.AffiliateCampaignStallCheckStatus.Ok;
  const { Problem, Likely } = GQL.AffiliateCampaignStallCheckStatus;

  switch (check.code) {
    case GQL.AffiliateCampaignStallCheckCode.CampaignNotRunning:
      if (!problem) return null;
      return row(t(`${QUOTA_KEY}.check.notRunning.title`), {
        details: [notRunningReason(evidence.campaignStatus, t)],
      });

    case GQL.AffiliateCampaignStallCheckCode.ShopDailyLimitReached:
      if (ok) {
        return row(
          present(evidence.remaining)
            ? t(`${QUOTA_KEY}.check.shopDailyLimit.ok`, { remaining: number(evidence.remaining) })
            : t(`${QUOTA_KEY}.check.shopDailyLimit.okNoLimit`),
        );
      }
      if (!problem) return null;
      return row(t(`${QUOTA_KEY}.check.shopDailyLimit.title`), {
        details: [
          present(evidence.used) && present(evidence.limit)
            ? t(`${QUOTA_KEY}.check.shopDailyLimit.numbers`, {
                used: number(evidence.used),
                limit: number(evidence.limit),
              })
            : null,
          resumeAt ? t(`${QUOTA_KEY}.check.resumes`, { time: resumeAt }) : null,
        ],
      });

    case GQL.AffiliateCampaignStallCheckCode.WeeklyQuotaGroupsFull: {
      if (!problem || !evidence.levels || evidence.levels.length === 0) return null;
      const levels = quotaLevelGroupsLabel(evidence.levels, ctx.quota.groups, locale);
      if (check.status === Likely) {
        return row(t(`${QUOTA_KEY}.check.weeklyFull.likelyTitle`, { levels }), {
          details: [
            present(evidence.refusalsToday)
              ? t(`${QUOTA_KEY}.check.weeklyFull.likelyDetail`, {
                  count: number(evidence.refusalsToday),
                })
              : t(`${QUOTA_KEY}.check.weeklyFull.likelyDetailNoCount`),
          ],
          fix: true,
        });
      }
      return row(t(`${QUOTA_KEY}.check.weeklyFull.title`, { levels }), {
        details: [
          t(`${QUOTA_KEY}.check.weeklyFull.detail`, { levels }),
          resumeAt
            ? t(`${QUOTA_KEY}.check.weeklyFull.resumes`, { time: resumeAt })
            : t(`${QUOTA_KEY}.check.weeklyFull.resumesNoTime`),
        ],
        fix: true,
      });
    }

    case GQL.AffiliateCampaignStallCheckCode.TargetCollaborationCreateLimited:
      if (ok) return row(t(`${QUOTA_KEY}.check.targetCreate.ok`));
      if (!problem) return null;
      return row(t("ecommerce.affiliateCampaign.targetCollaborationQuotaTitle"), {
        details: [
          present(evidence.waitingCount)
            ? t("ecommerce.affiliateCampaign.targetCollaborationQuotaDescription", {
                count: evidence.waitingCount,
              })
            : null,
          resumeAt ? t(`${QUOTA_KEY}.check.nextCheck`, { time: resumeAt }) : null,
        ],
      });

    case GQL.AffiliateCampaignStallCheckCode.DeliveryRetrying:
      if (check.status !== Problem) return null;
      return row(t("ecommerce.affiliateCampaign.deliveryRetryTitle"), {
        details: [
          present(evidence.waitingCount)
            ? t("ecommerce.affiliateCampaign.deliveryRetryDescription", {
                count: evidence.waitingCount,
              })
            : null,
          resumeAt ? t(`${QUOTA_KEY}.check.retriesAt`, { time: resumeAt }) : null,
        ],
        reasons: evidence.errorCodes ?? [],
      });

    case GQL.AffiliateCampaignStallCheckCode.SearchLowYield: {
      if (ok) {
        return row(
          present(evidence.scanned) && present(evidence.matched)
            ? t(`${QUOTA_KEY}.check.searchYield.okNumbers`, {
                scanned: number(evidence.scanned),
                matched: number(evidence.matched),
              })
            : t(`${QUOTA_KEY}.check.searchYield.ok`),
        );
      }
      if (!problem) return null;
      return row(t(`${QUOTA_KEY}.check.searchYield.title`), {
        details: [
          present(evidence.scanned) && present(evidence.matched)
            ? t(`${QUOTA_KEY}.check.searchYield.numbers`, {
                scanned: number(evidence.scanned),
                matched: number(evidence.matched),
              })
            : null,
        ],
        fix: true,
      });
    }

    case GQL.AffiliateCampaignStallCheckCode.SearchPlanUnavailable:
      if (ok) return row(t(`${QUOTA_KEY}.check.searchPlan.ok`));
      if (!problem) return null;
      return row(
        resumeAt
          ? t(`${QUOTA_KEY}.check.searchPlan.title`, { time: resumeAt })
          : t(`${QUOTA_KEY}.check.searchPlan.titleNoTime`),
      );

    case GQL.AffiliateCampaignStallCheckCode.SharedWithOtherCampaigns: {
      if (!present(evidence.otherCampaignCount)) return null;
      const weekly = ctx.quota.kind === GQL.AffiliateOutreachQuotaKind.Weekly;
      return row(
        t(weekly ? `${QUOTA_KEY}.check.shared.titleWeekly` : `${QUOTA_KEY}.check.shared.title`, {
          count: evidence.otherCampaignCount,
        }),
      );
    }

    default:
      return null;
  }
}

/** The rows in the order the Backend ranked them; the first problem leads. */
export function describeStallChecks(
  checks: readonly GQL.AffiliateCampaignStallCheck[],
  ctx: StallRowContext,
): StallRow[] {
  return checks
    .map((check) => describeStallCheck(check, ctx))
    .filter((row): row is StallRow => row !== null);
}

export interface QuotaGroupView {
  key: string;
  label: string;
  /** Bar position; an unlimited group shows an empty bar. */
  value: number;
  max: number;
  valueText: string;
  tone: "accent" | "warning" | "neutral";
  /** The line under the bar. */
  note: string;
  exhausted: boolean;
  targeted: boolean;
}

/** One block of the quota card per level group. */
export function describeQuotaGroup(
  group: GQL.AffiliateOutreachQuotaGroup,
  ctx: { t: Translate; locale: string; resetWeekday: string | null },
): QuotaGroupView {
  const { t, locale } = ctx;
  const number = (value: number) => new Intl.NumberFormat(locale).format(value);
  const label = quotaLevelsLabel(group.levels);
  const targeted = group.targetedByCampaign;
  const key = group.levels.join("-");
  if (!present(group.limit)) {
    return {
      key,
      label,
      value: 0,
      max: 1,
      valueText: t(`${QUOTA_KEY}.card.usedUnlimited`, { used: number(group.used) }),
      tone: "neutral",
      note: t(`${QUOTA_KEY}.card.unlimitedGroup`),
      exhausted: false,
      targeted,
    };
  }
  const exhausted = (group.remaining ?? 0) <= 0;
  return {
    key,
    label,
    // A group with a limit of 0 is as full as it gets; the bar needs a positive scale.
    value: group.limit > 0 ? group.used : 1,
    max: group.limit > 0 ? group.limit : 1,
    valueText: t(`${QUOTA_KEY}.card.used`, {
      used: number(group.used),
      limit: number(group.limit),
    }),
    tone: exhausted ? "warning" : "accent",
    note: exhausted
      ? ctx.resetWeekday
        ? t(`${QUOTA_KEY}.card.exhausted`, { weekday: ctx.resetWeekday })
        : t(`${QUOTA_KEY}.card.exhaustedNoDay`)
      : t(`${QUOTA_KEY}.card.remaining`, { remaining: number(group.remaining ?? 0) }),
    exhausted,
    targeted,
  };
}

/** "Reach 12,500 US dollars to move to tier 6: Lv.2 750 a week, …". Null without a next tier. */
export function describeQuotaNextTier(
  nextTier: GQL.AffiliateOutreachQuotaNextTier | null | undefined,
  ctx: { t: Translate; locale: string },
): string | null {
  if (!nextTier || nextTier.groups.length === 0) return null;
  const { t, locale } = ctx;
  const groups = nextTier.groups
    .map((group) =>
      present(group.limit)
        ? t(`${QUOTA_KEY}.card.nextTierGroup`, {
            levels: quotaLevelsLabel(group.levels),
            limit: new Intl.NumberFormat(locale).format(group.limit),
          })
        : t(`${QUOTA_KEY}.card.nextTierGroupUnlimited`, { levels: quotaLevelsLabel(group.levels) }),
    )
    .join(t(`${QUOTA_KEY}.listSeparator`));
  const floor = nextTier.gmvFloor;
  if (!floor) return t(`${QUOTA_KEY}.card.nextTierNoFloor`, { tier: nextTier.gmvTier, groups });
  const gmv = new Intl.NumberFormat(locale, {
    style: "currency",
    currency: floor.currency,
    currencyDisplay: "name",
    maximumFractionDigits: 0,
  }).format(floor.amount);
  return t(`${QUOTA_KEY}.card.nextTier`, { gmv, tier: nextTier.gmvTier, groups });
}
