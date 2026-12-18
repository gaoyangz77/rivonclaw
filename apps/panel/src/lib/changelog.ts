import { GQL } from "@rivonclaw/core";
import { panelReleaseChannel } from "../host/web/panel-release.js";
import { normalizeLanguageCode, type SupportedLanguageCode } from "../i18n/meta.js";

/**
 * The web changelog's rules that are not drawing (ADR-182): which channel and language to ask for,
 * which entries are unseen, and how a list of entries is grouped by the day it went live.
 */

/** Entries a page of the changelog reads, and what the unseen count reads once per page load. */
export const CHANGELOG_PAGE_SIZE = 50;
export const CHANGELOG_UNSEEN_READ_SIZE = 100;

/** The release channel the page is served on; a host without one (localhost) reads production. */
export function changelogChannel(): GQL.PanelReleaseChannel {
  return panelReleaseChannel() ?? GQL.PanelReleaseChannel.Production;
}

const APP_LOCALE: Record<SupportedLanguageCode, GQL.AppLocale> = {
  en: GQL.AppLocale.En,
  zh: GQL.AppLocale.Zh,
  de: GQL.AppLocale.De,
  es: GQL.AppLocale.Es,
  fr: GQL.AppLocale.Fr,
  id: GQL.AppLocale.Id,
  it: GQL.AppLocale.It,
  th: GQL.AppLocale.Th,
};

/** The language an entry's text is asked in: the Panel's active language. */
export function changelogLocale(language: string): GQL.AppLocale {
  return APP_LOCALE[normalizeLanguageCode(language)];
}

/** The i18n key of the Panel section an entry belongs to; it reads as the section's own name in the sidebar. */
export const CHANGELOG_AREA_LABEL_KEY: Record<GQL.ChangelogArea, string> = {
  [GQL.ChangelogArea.CustomerService]: "nav.customerService",
  [GQL.ChangelogArea.Affiliate]: "nav.affiliateManagement",
  [GQL.ChangelogArea.Chat]: "nav.chat",
  [GQL.ChangelogArea.Channels]: "nav.channels",
  [GQL.ChangelogArea.ScheduledTasks]: "nav.crons",
  [GQL.ChangelogArea.ShopAnalytics]: "nav.shopAnalytics",
  [GQL.ChangelogArea.Ads]: "nav.adsManagement",
  [GQL.ChangelogArea.Inventory]: "nav.inventoryManagement",
  [GQL.ChangelogArea.Knowledge]: "nav.productKnowledge",
  [GQL.ChangelogArea.Shops]: "nav.shopManagement",
  [GQL.ChangelogArea.Members]: "nav.members",
  [GQL.ChangelogArea.Account]: "nav.group.account",
  [GQL.ChangelogArea.General]: "changelog.areaGeneral",
};

export const CHANGELOG_AREAS = Object.keys(CHANGELOG_AREA_LABEL_KEY) as GQL.ChangelogArea[];
export const CHANGELOG_KINDS = [
  GQL.ChangelogEntryKind.Feature,
  GQL.ChangelogEntryKind.Improvement,
  GQL.ChangelogEntryKind.Fix,
] as const;

/** A changelog entry as the page holds it: plain values, never a store node. */
export interface ChangelogItem {
  id: string;
  kind: GQL.ChangelogEntryKind;
  area: GQL.ChangelogArea;
  title: string;
  body: string;
  /** ISO time the change went live. */
  releasedAt: string;
  reportedByViewer: boolean;
}

/** An entry is unseen when it went live after the newest one this browser has seen. */
export function isUnseen(releasedAt: string, lastSeenAt: string | null): boolean {
  return lastSeenAt !== null && Date.parse(releasedAt) > Date.parse(lastSeenAt);
}

/** How many of `releasedAts` are unseen. A visitor with nothing recorded yet has none. */
export function countUnseen(releasedAts: readonly string[], lastSeenAt: string): number {
  if (!lastSeenAt) return 0;
  return releasedAts.filter((releasedAt) => isUnseen(releasedAt, lastSeenAt)).length;
}

/** The newest release time of a list that is newest first. */
export function newestReleasedAt(items: readonly Pick<ChangelogItem, "releasedAt">[]): string | null {
  return items[0]?.releasedAt ?? null;
}

export interface ChangelogFilters {
  kind: GQL.ChangelogEntryKind | "ALL";
  area: GQL.ChangelogArea | "ALL";
  onlyReported: boolean;
}

export const NO_CHANGELOG_FILTERS: ChangelogFilters = { kind: "ALL", area: "ALL", onlyReported: false };

export function changelogFiltersSet(filters: ChangelogFilters): boolean {
  return filters.kind !== "ALL" || filters.area !== "ALL" || filters.onlyReported;
}

export function filterChangelog(
  items: readonly ChangelogItem[],
  filters: ChangelogFilters,
): ChangelogItem[] {
  return items.filter(
    (item) =>
      (filters.kind === "ALL" || item.kind === filters.kind) &&
      (filters.area === "ALL" || item.area === filters.area) &&
      (!filters.onlyReported || item.reportedByViewer),
  );
}

export interface ChangelogDay {
  /** The viewer's local calendar day, `YYYY-MM-DD`. */
  day: string;
  /** Any entry's release time of that day, for formatting the heading. */
  releasedAt: string;
  items: ChangelogItem[];
}

function localDay(releasedAt: string): string {
  const date = new Date(releasedAt);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

/** Groups a newest-first list by the viewer's local day, keeping the order. */
export function groupChangelogByDay(items: readonly ChangelogItem[]): ChangelogDay[] {
  const days: ChangelogDay[] = [];
  for (const item of items) {
    const day = localDay(item.releasedAt);
    const last = days[days.length - 1];
    if (last?.day === day) last.items.push(item);
    else days.push({ day, releasedAt: item.releasedAt, items: [item] });
  }
  return days;
}
