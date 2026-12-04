import type { SidebarFetchedCountKey } from "../../lib/sidebar-counts.js";

/**
 * The tabs of the Affiliate workbench, in the order they show. The first two are staff-owned queues
 * (sample applications and Creator messages waiting for a person); the other three are what the AI
 * hands over: its actions waiting for review, the cases it escalated, and everything it did.
 */
export const AFFILIATE_WORKBENCH_TABS = [
  "SAMPLES",
  "MESSAGES",
  "PENDING_AGENT",
  "ESCALATIONS",
  "ALL_AGENT",
] as const;

export type AffiliateWorkbenchTab = (typeof AFFILIATE_WORKBENCH_TABS)[number];

/**
 * Which kind of work a tab shows. The kind decides the filters a tab offers, the queries it asks
 * and the restriction a BD works under, so everything that used to depend on the page now depends
 * on the tab that is open.
 */
export type AffiliateWorkbenchKind = "AGENT" | "MANUAL";

export function affiliateWorkbenchKind(tab: AffiliateWorkbenchTab): AffiliateWorkbenchKind {
  return tab === "SAMPLES" || tab === "MESSAGES" ? "MANUAL" : "AGENT";
}

interface AffiliateWorkbenchTabSpec {
  id: AffiliateWorkbenchTab;
  /** Key under `ecommerce.affiliateWorkspace.workbench.tabs`. */
  labelKey: string;
  /** The sidebar count the tab shows beside its label; absent = no number. */
  countKey?: SidebarFetchedCountKey;
}

const TAB_SPECS: readonly AffiliateWorkbenchTabSpec[] = [
  { id: "SAMPLES", labelKey: "samples", countKey: "affiliateWorkbenchSamples" },
  { id: "MESSAGES", labelKey: "messages", countKey: "affiliateWorkbenchMessages" },
  { id: "PENDING_AGENT", labelKey: "pendingAgent" },
  { id: "ESCALATIONS", labelKey: "pendingEscalations", countKey: "affiliateWorkbenchEscalations" },
  { id: "ALL_AGENT", labelKey: "allAgent" },
];

export function affiliateWorkbenchTabs(): readonly AffiliateWorkbenchTabSpec[] {
  return TAB_SPECS;
}

/** The tutorial target of a tab's button, e.g. `affiliate-workbench-tab-pending-agent`. */
export function affiliateWorkbenchTabTutorialId(tab: AffiliateWorkbenchTab): string {
  return `affiliate-workbench-tab-${tab.toLowerCase().replaceAll("_", "-")}`;
}
