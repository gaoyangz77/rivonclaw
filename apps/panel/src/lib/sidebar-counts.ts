import type { TkCountPillTone } from "../components/design-system/index.js";

/**
 * The to-do counts the sidebar can show beside an entry. A route names its count in `navCount`
 * (routes.tsx); `layout/sidebar-navigation.ts` turns the numbers into badges and sums a group's.
 */
export const SIDEBAR_COUNT_KEYS = [
  /** Customer Service conversations waiting for a person. */
  "csConversations",
  /** After-sale requests waiting for a decision. */
  "afterSales",
  /** Bad reviews not followed up yet. */
  "badReviews",
  /** Manual workbench: conversations waiting for a reply plus sample applications to review. */
  "affiliateManualWorkbench",
  /** Agent workbench: open escalations. */
  "affiliateAgentWorkbench",
  /** Shops whose authorization is lost or about to run out. Derived from the shops in the store. */
  "shopAlerts",
] as const;

export type SidebarCountKey = (typeof SIDEBAR_COUNT_KEYS)[number];

/** Counts the backend answers; each is its own request. `shopAlerts` is computed locally instead. */
export type SidebarFetchedCountKey = Exclude<SidebarCountKey, "shopAlerts">;

export const SIDEBAR_FETCHED_COUNT_KEYS: readonly SidebarFetchedCountKey[] =
  SIDEBAR_COUNT_KEYS.filter((key): key is SidebarFetchedCountKey => key !== "shopAlerts");

/** Work waiting for a person is red; a shop that needs a look is amber. */
export const SIDEBAR_COUNT_TONES: Readonly<Record<SidebarCountKey, TkCountPillTone>> = {
  csConversations: "attention",
  afterSales: "attention",
  badReviews: "attention",
  affiliateManualWorkbench: "attention",
  affiliateAgentWorkbench: "attention",
  shopAlerts: "warning",
};

export type SidebarCounts = Readonly<Partial<Record<SidebarCountKey, number>>>;
