import type { ReactNode } from "react";
import type { TkHierarchicalNavItem } from "../components/design-system/index.js";
import type { RouteEntry } from "../routes.js";

const NAV_GROUP_ID_PREFIX = "nav-group:";

export interface SidebarNavigationOptions {
  translate: (key: string) => string;
  getIcon?: (route: RouteEntry) => ReactNode;
  getGroupIcon?: (groupKey: string, routes: readonly RouteEntry[]) => ReactNode;
  getFlyoutLabel?: (label: string) => string;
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
 * Every destination carries its path as `href`, so the entry is a real link.
 *
 * Keeping this transformation outside Layout prevents route visibility,
 * permissions and presentation from drifting into separate menu definitions.
 */
export function buildSidebarNavigationItems(
  routes: readonly RouteEntry[],
  {
    translate,
    getIcon = (route) => route.icon,
    getGroupIcon,
    getFlyoutLabel,
  }: SidebarNavigationOptions,
): TkHierarchicalNavItem[] {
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
        id: `${NAV_GROUP_ID_PREFIX}${route.navGroupKey}`,
        label,
        icon:
          groupRoutes.find((child) => child.navGroupIcon)?.navGroupIcon ??
          getGroupIcon?.(route.navGroupKey, groupRoutes) ??
          getIcon(route),
        flyoutLabel: getFlyoutLabel?.(label),
        children: groupRoutes.map((child) => ({
          id: child.path,
          href: child.path,
          label: translate(child.navLabelKey!),
        })),
      });
      continue;
    }

    const childRoutes = routesByParent.get(route.path) ?? [];
    const label = translate(route.navLabelKey);
    if (route.navGroupOnly && childRoutes.length > 0) {
      items.push({
        id: route.path,
        label,
        icon: getIcon(route),
        flyoutLabel: getFlyoutLabel?.(label),
        children: childRoutes.map((child) => ({
          id: child.path,
          href: child.path,
          label: translate(child.navLabelKey!),
        })),
      });
      continue;
    }

    items.push({
      id: route.path,
      href: route.path,
      label,
      icon: getIcon(route),
    });
  }

  return items;
}
