import type { ReactNode } from "react";
import type {
  TkCountPillTone,
  TkHierarchicalNavBadge,
  TkHierarchicalNavEntry,
  TkHierarchicalNavItem,
} from "../components/design-system/index.js";
import { resolveNavLabelKey } from "../lib/nav-label.js";
import {
  mostUrgentCountTone,
  routeCountKeys,
  routeCountTotal,
  SIDEBAR_COUNT_TONES,
  type SidebarCounts,
} from "../lib/sidebar-counts.js";
import type { RouteEntry } from "../routes.js";

const NAV_GROUP_ID_PREFIX = "nav-group:";

/** The generated group that holds the account pages (ADR-140); the layout adds its non-page entries. */
export const ACCOUNT_NAV_GROUP_KEY = "nav.group.account";

/** The id `buildSidebarNavigationItems` gives a generated group. */
export function navGroupItemId(groupKey: string): string {
  return `${NAV_GROUP_ID_PREFIX}${groupKey}`;
}

export interface SidebarNavigationOptions {
  translate: (key: string) => string;
  /** The backend's credit-plan switch is on (false while off or not yet known): some entries are named differently. */
  creditPlans?: boolean;
  getIcon?: (route: RouteEntry) => ReactNode;
  getGroupIcon?: (groupKey: string, routes: readonly RouteEntry[]) => ReactNode;
  getFlyoutLabel?: (label: string) => string;
  /**
   * Entries added after the pages of a generated group, keyed by its `navGroupKey`: what the group
   * offers that is not a page (separator, actions, choices). They need live state, so the layout
   * supplies them; the registry stays a list of pages.
   */
  groupFooters?: Readonly<Record<string, readonly TkHierarchicalNavEntry[]>>;
  /** The to-do counts read so far, by the `navCount` key a route names. Absent or zero shows nothing. */
  counts?: SidebarCounts;
  /** A count in words for assistive technology ("3 to handle"), already translated. */
  getCountLabel?: (count: number, tone: TkCountPillTone) => string;
  /** Optional per-route lightweight NUX highlight badges shown beside inline sidebar subitems. */
  nuxHints?: Readonly<Record<string, { label: string; tooltip?: string }>>;
}

/**
 * Splits the selected routes by where the sidebar shows them: the scrolling main list, or pinned at
 * the bottom-left (`navPlacement`). Order inside each list is the registry order.
 */
export function splitSidebarRoutes(routes: readonly RouteEntry[]): {
  main: RouteEntry[];
  bottom: RouteEntry[];
} {
  return {
    main: routes.filter((route) => route.navPlacement !== "bottom"),
    bottom: routes.filter((route) => route.navPlacement === "bottom"),
  };
}

/**
 * Moves the routes that stand alone for an agent-only account (`agentOnlyAccountNav`) out of their
 * usual group and out of the pinned list: the main list gets them as first-level entries. Every
 * other route, and every route of any other kind of account, is returned as it is.
 */
export function placeRoutesForAgentOnlyAccount(
  routes: readonly RouteEntry[],
  agentOnlyAccount: boolean,
): RouteEntry[] {
  if (!agentOnlyAccount) return [...routes];
  return routes.map((route) =>
    route.agentOnlyAccountNav === "main"
      ? { ...route, navGroupKey: undefined, navPlacement: undefined }
      : route,
  );
}

/**
 * Chooses the routes the sidebar shows: every route `isVisible` accepts, plus
 * each `navGroupOnly` parent that has at least one visible child.
 *
 * A group-only parent renders as a disclosure, not a destination, so it must
 * appear whenever one of its children does — even when the parent's own page
 * is gated more tightly (a business developer sees the Affiliate group's
 * workspace pages but not its Overview page). Route resolution still applies
 * the parent's own scopes, so this never unlocks the parent page itself.
 */
export function selectSidebarRoutes(
  routes: readonly RouteEntry[],
  isVisible: (route: RouteEntry) => boolean,
): RouteEntry[] {
  const visible = new Set(routes.filter(isVisible));
  const parentsWithVisibleChildren = new Set(
    [...visible].map((route) => route.parentPath).filter((path): path is string => Boolean(path)),
  );
  return routes.filter(
    (route) =>
      visible.has(route) ||
      (route.navGroupOnly &&
        Boolean(route.navLabelKey) &&
        !route.navHidden &&
        parentsWithVisibleChildren.has(route.path)),
  );
}

/**
 * Converts the flat route registry into the two-level navigation contract.
 *
 * - `parentPath` routes become children of their registered parent.
 * - `navGroupKey` routes become children of one generated first-level group.
 * - ungrouped routes remain direct navigation leaves.
 *
 * Call it once per placement (see `splitSidebarRoutes`): each list is its own navigation.
 *
 * Every destination carries its path as `href`, so the entry is a real link.
 *
 * Keeping this transformation outside Layout prevents route visibility,
 * permissions and presentation from drifting into separate menu definitions.
 */
export function buildSidebarNavigationItems(
  routes: readonly RouteEntry[],
  {
    translate,
    creditPlans = false,
    getIcon = (route) => route.icon,
    getGroupIcon,
    getFlyoutLabel,
    groupFooters,
    counts,
    getCountLabel = (count) => String(count),
    nuxHints,
  }: SidebarNavigationOptions,
): TkHierarchicalNavItem[] {
  /** The translated label of a route that has one. */
  function routeLabel(route: RouteEntry): string {
    return translate(resolveNavLabelKey(route, { creditPlans })!);
  }

  /** A route's own count, or `undefined` while there is nothing to show. */
  function routeBadge(route: RouteEntry): TkHierarchicalNavBadge | undefined {
    const count = routeCountTotal(route.navCount, counts);
    const keys = routeCountKeys(route.navCount);
    if (keys.length === 0 || !count || count <= 0) return undefined;
    // Several counts in one badge: it is as urgent as the most urgent part that has something in it.
    const tone = mostUrgentCountTone(
      keys.filter((key) => (counts?.[key] ?? 0) > 0).map((key) => SIDEBAR_COUNT_TONES[key]),
    );
    return { count, tone, label: getCountLabel(count, tone) };
  }

  /** A group shows the sum of what its entries show, so the number says where work is waiting. */
  function groupBadge(
    children: readonly RouteEntry[],
    footer: readonly TkHierarchicalNavEntry[] = [],
  ): TkHierarchicalNavBadge | undefined {
    // A counted action in the group's footer (unread updates) counts toward the group as well.
    const footerBadges = footer.flatMap((entry) =>
      entry.type === "action" && entry.badge && entry.badge.count > 0 ? [entry.badge] : [],
    );
    const badges = [
      ...children
        .map(routeBadge)
        .filter((badge): badge is TkHierarchicalNavBadge => badge !== undefined),
      ...footerBadges,
    ];
    const count = badges.reduce((sum, badge) => sum + badge.count, 0);
    if (count <= 0) return undefined;
    const tone = mostUrgentCountTone(badges.map((badge) => badge.tone ?? "attention"));
    return { count, tone, label: getCountLabel(count, tone) };
  }

  function childEntry(child: RouteEntry) {
    return {
      id: child.path,
      href: child.path,
      label: routeLabel(child),
      badge: routeBadge(child),
      nuxHint: nuxHints?.[child.path],
    };
  }

  const routesByParent = new Map<string, RouteEntry[]>();
  const routesByGroup = new Map<string, RouteEntry[]>();

  for (const route of routes) {
    if (route.parentPath) {
      const siblings = routesByParent.get(route.parentPath) ?? [];
      siblings.push(route);
      routesByParent.set(route.parentPath, siblings);
    }
    if (route.navGroupKey) {
      const groupRoutes = routesByGroup.get(route.navGroupKey) ?? [];
      groupRoutes.push(route);
      routesByGroup.set(route.navGroupKey, groupRoutes);
    }
  }

  const emittedGroups = new Set<string>();
  const items: TkHierarchicalNavItem[] = [];

  for (const route of routes) {
    if (!route.navLabelKey || route.parentPath) continue;

    if (route.navGroupKey) {
      if (emittedGroups.has(route.navGroupKey)) continue;
      emittedGroups.add(route.navGroupKey);

      const groupRoutes = routesByGroup.get(route.navGroupKey) ?? [];
      const label = translate(route.navGroupKey);
      items.push({
        id: navGroupItemId(route.navGroupKey),
        label,
        icon:
          groupRoutes.find((child) => child.navGroupIcon)?.navGroupIcon ??
          getGroupIcon?.(route.navGroupKey, groupRoutes) ??
          getIcon(route),
        flyoutLabel: getFlyoutLabel?.(label),
        badge: groupBadge(groupRoutes, groupFooters?.[route.navGroupKey]),
        children: [
          ...groupRoutes.map(childEntry),
          ...(groupFooters?.[route.navGroupKey] ?? []),
        ],
      });
      continue;
    }

    const childRoutes = routesByParent.get(route.path) ?? [];
    const label = routeLabel(route);
    if (route.navGroupOnly && childRoutes.length > 0) {
      items.push({
        id: route.path,
        label,
        icon: getIcon(route),
        flyoutLabel: getFlyoutLabel?.(label),
        badge: groupBadge(childRoutes),
        children: childRoutes.map(childEntry),
      });
      continue;
    }

    items.push({
      id: route.path,
      href: route.path,
      label,
      icon: getIcon(route),
      badge: routeBadge(route),
    });
  }

  return items;
}
