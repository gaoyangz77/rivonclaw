import type { TkCountPillTone } from "../components/design-system/index.js";

/**
 * The to-do counts the sidebar can show beside an entry. A route names its count in `navCount`
 * (routes.tsx); `layout/sidebar-navigation.ts` turns the numbers into badges and sums a group's.
 * The numbers are read once when the page loads; a reload shows new ones.
 */
export const SIDEBAR_COUNT_KEYS = [
  /** Customer Service conversations waiting for a person. */
  "csConversations",
  /** After-sale requests waiting for a decision. */
  "afterSales",
  /** Bad reviews not followed up yet. */
  "badReviews",
  /** Workbench, samples tab: sample applications waiting to be reviewed. */
  "affiliateWorkbenchSamples",
  /** Workbench, messages tab: conversations waiting for a reply. */
  "affiliateWorkbenchMessages",
  /** Workbench, escalations tab: open escalations the AI handed to a person. */
  "affiliateWorkbenchEscalations",
  /** Campaigns: search Campaigns whose conditions look too strict (20 search rounds found nobody). */
  "affiliateCampaignAttention",
  /** Shops whose authorization is lost or about to run out. Derived from the shops in the store. */
  "shopAlerts",
] as const;

export type SidebarCountKey = (typeof SIDEBAR_COUNT_KEYS)[number];

/** Counts the backend answers, all in one `sidebarCounts` request. `shopAlerts` is computed locally instead. */
export type SidebarFetchedCountKey = Exclude<SidebarCountKey, "shopAlerts">;

export const SIDEBAR_FETCHED_COUNT_KEYS: readonly SidebarFetchedCountKey[] =
  SIDEBAR_COUNT_KEYS.filter((key): key is SidebarFetchedCountKey => key !== "shopAlerts");

/**
 * Red is kept for what is urgent: an after-sale dispute, a bad review, an escalation the AI handed
 * to a person, a Campaign whose search has stalled. A shop that needs a look is amber. Routine queues and unread conversations take the
 * calm accent tint, so a busy sidebar does not read as a wall of alarms.
 */
export const SIDEBAR_COUNT_TONES: Readonly<Record<SidebarCountKey, TkCountPillTone>> = {
  csConversations: "accent",
  afterSales: "attention",
  badReviews: "attention",
  affiliateWorkbenchSamples: "accent",
  affiliateWorkbenchMessages: "accent",
  affiliateWorkbenchEscalations: "attention",
  affiliateCampaignAttention: "attention",
  shopAlerts: "warning",
};

/** Most urgent first: a badge that sums several counts takes the tone of its most urgent part. */
const SIDEBAR_COUNT_TONE_RANK: Readonly<Record<TkCountPillTone, number>> = {
  attention: 2,
  warning: 1,
  accent: 0,
};

/** The most urgent of the given tones (`accent` when there are none). */
export function mostUrgentCountTone(tones: Iterable<TkCountPillTone>): TkCountPillTone {
  let result: TkCountPillTone = "accent";
  for (const tone of tones) {
    if (SIDEBAR_COUNT_TONE_RANK[tone] > SIDEBAR_COUNT_TONE_RANK[result]) result = tone;
  }
  return result;
}

export type SidebarCounts = Readonly<Partial<Record<SidebarCountKey, number>>>;

/** What a route's `navCount` names: one count, or several that the entry shows as their sum. */
export type SidebarRouteCount = SidebarCountKey | readonly SidebarCountKey[];

/** The count keys a route names, as a list (empty for a route with no count). */
export function routeCountKeys(navCount: SidebarRouteCount | undefined): readonly SidebarCountKey[] {
  if (navCount === undefined) return [];
  return typeof navCount === "string" ? [navCount] : navCount;
}

/**
 * The number a route's entry shows: the sum of the counts it names. A count that is unread or could
 * not be read adds nothing (each source fails on its own); `undefined` when none of them is known.
 */
export function routeCountTotal(
  navCount: SidebarRouteCount | undefined,
  counts: SidebarCounts | undefined,
): number | undefined {
  const known = routeCountKeys(navCount)
    .map((key) => counts?.[key])
    .filter((count): count is number => count !== undefined);
  return known.length === 0 ? undefined : known.reduce((sum, count) => sum + count, 0);
}
