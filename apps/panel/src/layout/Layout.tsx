import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { GlobalBannerStack } from "../components/banners/GlobalBannerStack.js";
import { MenuIcon, OfficeIcon, UserPlusIcon } from "../components/icons.js";
import { ROUTE_MAP, ROUTES, isRouteAvailableOnHost, type RouteEntry } from "../routes.js";
import { getHost, hostSupports } from "../host/index.js";
import { observer } from "mobx-react-lite";
import { useEntityStore } from "../store/EntityStoreProvider.js";
import { useRuntimeStatus } from "../store/RuntimeStatusProvider.js";
import { AuthModal } from "../components/modals/AuthModal.js";
import { getUserInitial } from "../lib/user-manager.js";
import { canSeeRoute } from "../lib/permission-scope.js";
import { readAgentAccountKind } from "../lib/agent-account.js";
import {
  TkButton,
  TkCommandTrigger,
  TkHierarchicalNav,
  TkIconButton,
  TkRoundAvatar,
  holdsOnlyLinks,
} from "../components/design-system/index.js";
import {
  GlobalCommandPalette,
  commandPaletteShortcutLabel,
} from "../components/navigation/GlobalCommandPalette.js";
import {
  readCollapsedSidebarGroups,
  writeCollapsedSidebarGroups,
} from "../lib/sidebar-collapsed-groups.js";
import { TkWorkspaceTabs, type TkWorkspaceTabItem } from "../components/design-system/index.js";
import {
  ACCOUNT_NAV_GROUP_KEY,
  placeRoutesForAgentOnlyAccount,
  buildSidebarNavigationItems,
  selectSidebarRoutes,
  splitSidebarRoutes,
} from "./sidebar-navigation.js";
import { CHANGELOG_PATH, useAccountMenuEntries } from "./account-menu.js";
import { useChangelogUnseenCount } from "../hooks/useChangelogUnseenCount.js";
import { useSidebarCounts } from "./useSidebarCounts.js";
import { useShopAlertCount } from "./useShopAlertCount.js";
import { useCopilotPlanSwitch } from "./useCopilotPlanSwitch.js";
import { SIDEBAR_CREDITS_TARGET_PATH, SidebarCredits } from "./SidebarCredits.js";
import { OnboardingGuideEntry } from "../components/onboarding/OnboardingGuideEntry.js";
import {
  dismissModuleGuide,
  resolveEffectiveMilestones,
  shouldShowRulesNuxHighlight,
  useOnboardingState,
} from "../lib/onboarding-state.js";
import { resolveNavLabelKey } from "../lib/nav-label.js";
import {
  routeCountKeys,
  SIDEBAR_FETCHED_COUNT_KEYS,
  type SidebarCounts,
  type SidebarFetchedCountKey,
} from "../lib/sidebar-counts.js";
import { OfficeShutter } from "../components/office/OfficeShutter.js";
import { useOfficeShutter } from "../components/office/useOfficeShutter.js";
import { useMediaQuery } from "../hooks/useMediaQuery.js";
import tkMarkLightUrl from "../assets/brand/tk-mark-light.svg";
import tkMarkDarkUrl from "../assets/brand/tk-mark-dark.svg";
import tkjiangWordmarkLightUrl from "../assets/brand/tkjiang-wordmark-light.svg";
import tkjiangWordmarkDarkUrl from "../assets/brand/tkjiang-wordmark-dark.svg";
import tkCopilotWordmarkLightUrl from "../assets/brand/tk-copilot-wordmark-light.svg";
import tkCopilotWordmarkDarkUrl from "../assets/brand/tk-copilot-wordmark-dark.svg";

/** Below this width the sidebar is a drawer opened from a top bar. Layout.css uses the same width. */
const NARROW_SHELL_QUERY = "(max-width: 760px)";
const SIDEBAR_MIN = 140;
const SIDEBAR_MAX = 360;
const SIDEBAR_DEFAULT = 200;

export const Layout = observer(function Layout({
  children,
  currentPath,
  onNavigate,
  workspaceTabs,
  activeTabId,
  onActivateTab,
  onCloseTab,
  onReorderTab,
  onAuthSuccess,
  showWorkspaceTabs,
}: {
  children: ReactNode;
  currentPath: string;
  onNavigate: (path: string) => void;
  workspaceTabs: TkWorkspaceTabItem[];
  activeTabId: string;
  onActivateTab: (id: string) => void;
  onCloseTab: (id: string) => void;
  onReorderTab: (id: string, targetIndex: number) => void;
  onAuthSuccess: (path: string) => void;
  showWorkspaceTabs: boolean;
}) {
  const { t, i18n } = useTranslation();
  const isWebHost = getHost().kind === "web";
  const isChineseBrand = (i18n.resolvedLanguage ?? i18n.language ?? "")
    .toLowerCase()
    .startsWith("zh");
  const entityStore = useEntityStore();
  const runtimeStatus = useRuntimeStatus();
  const user = entityStore.currentUser;
  const isOwner = (user as { isOwner?: boolean } | null | undefined)?.isOwner ?? true;
  const onboarding = useOnboardingState();
  const shops = entityStore.shops ?? [];
  const effectiveMilestones = resolveEffectiveMilestones(onboarding, {
    shopCount: shops.length,
    hasAnyCsEnabled: shops.some((shop) =>
      Boolean((shop as { services?: { customerService?: { enabled?: boolean } } }).services?.customerService?.enabled),
    ),
  });

  useEffect(() => {
    if (
      currentPath === "/commerce/customer-service/rules" &&
      !onboarding.dismissedModuleGuides.csRulesNavNux
    ) {
      dismissModuleGuide("csRulesNavNux");
    }
    if (
      currentPath === "/commerce/affiliate/rules" &&
      !onboarding.dismissedModuleGuides.affiliateRulesNavNux
    ) {
      dismissModuleGuide("affiliateRulesNavNux");
    }
  }, [
    currentPath,
    onboarding.dismissedModuleGuides.affiliateRulesNavNux,
    onboarding.dismissedModuleGuides.csRulesNavNux,
  ]);
  const authChecking = (entityStore as any).authBootstrap?.status === "loading";
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [pendingAuthPath, setPendingAuthPath] = useState<string | null>(null);
  const [sidebarWidth, setSidebarWidth] = useState(SIDEBAR_DEFAULT);
  const [currentVersion, setCurrentVersion] = useState<string | null>(null);
  const narrow = useMediaQuery(NARROW_SHELL_QUERY);
  const [drawerOpen, setDrawerOpen] = useState(false);
  // Sidebar collapse is MST-backed (SSE-synced); observer() handles re-renders.
  // The drawer always shows the full navigation.
  const collapsed = !narrow && runtimeStatus.appSettings.sidebarCollapsed;
  const isDragging = useRef(false);
  const sidebarRef = useRef<HTMLElement>(null);
  const drawerTriggerRef = useRef<HTMLButtonElement>(null);
  const wasDrawerOpen = useRef(false);

  useEffect(() => {
    if (!narrow) setDrawerOpen(false);
  }, [narrow]);

  useEffect(() => {
    if (drawerOpen && narrow) {
      wasDrawerOpen.current = true;
      requestAnimationFrame(() => {
        const firstFocusable = sidebarRef.current?.querySelector<HTMLElement>(
          "button:not([disabled]), a[href], [tabindex]:not([tabindex='-1'])",
        );
        firstFocusable?.focus();
      });
    } else if (wasDrawerOpen.current) {
      wasDrawerOpen.current = false;
      drawerTriggerRef.current?.focus();
    }
  }, [drawerOpen, narrow]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDrawerOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [drawerOpen]);

  function handleToggleCollapse() {
    // MST action -> Desktop -> SQLite -> SSE patch back; observer re-renders.
    runtimeStatus.appSettings.setSidebarCollapsed(!collapsed).catch(() => {});
  }

  const handleMouseDown = useCallback(() => {
    if (collapsed) return;
    isDragging.current = true;
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
  }, [collapsed]);

  useEffect(() => {
    function onMouseMove(e: MouseEvent) {
      if (!isDragging.current) return;
      const newWidth = Math.min(SIDEBAR_MAX, Math.max(SIDEBAR_MIN, e.clientX));
      setSidebarWidth(newWidth);
    }
    function onMouseUp() {
      if (isDragging.current) {
        isDragging.current = false;
        document.body.style.cursor = "";
        document.body.style.userSelect = "";
      }
    }
    document.addEventListener("mousemove", onMouseMove);
    document.addEventListener("mouseup", onMouseUp);
    return () => {
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseup", onMouseUp);
    };
  }, []);

  const shutter = useOfficeShutter();

  // An agent-only account sees the agent's page and the account pages (ADR-153); until the shops
  // are known an agent keeps the full sidebar, so a seller-agent never sees the reduced one flash.
  const agentAccount = readAgentAccountKind(entityStore);
  const scopeHolder = user
    ? { isOwner, permissionScopes: [...user.permissionScopes], agentAccount }
    : null;
  const navRoutes = placeRoutesForAgentOnlyAccount(
    selectSidebarRoutes(
      ROUTES,
      (r) =>
        Boolean(r.navLabelKey) &&
        !r.navHidden &&
        (!r.navAuthOnly || !!user) &&
        isRouteAvailableOnHost(r) &&
        canSeeRoute(r, scopeHolder),
    ),
    agentAccount === "agentOnly",
  );

  // Credit plans (ADR-136): the billing entry's name and the credits card follow the backend's switch.
  // Both belong to a viewer whose sidebar has the billing entry, so only they read the status here.
  const hasBillingEntry = navRoutes.some((route) => route.path === SIDEBAR_CREDITS_TARGET_PATH);
  useCopilotPlanSwitch(user?.userId ?? null, hasBillingEntry);
  const creditPlans = entityStore.copilotPlan.enabled === true;
  const planStatus = entityStore.copilotPlan.accountStatus;
  // Primitives for the card: the status node is replaced on every refresh.
  const sidebarCredits =
    creditPlans && hasBillingEntry && planStatus
      ? {
          planId: planStatus.plan.planId,
          validUntil: planStatus.plan.validUntil ?? null,
          allowanceCredits: planStatus.credits.allowanceCredits,
          usedCredits: planStatus.credits.usedCredits,
          remainingCredits: planStatus.credits.remainingCredits,
        }
      : null;

  // Only what the viewer's sidebar shows is counted, so no page they cannot open is ever queried.
  const countedKeys = SIDEBAR_FETCHED_COUNT_KEYS.filter((key) =>
    navRoutes.some((route) => routeCountKeys(route.navCount).includes(key)),
  );
  useSidebarCounts(countedKeys, user?.userId ?? null);
  const shopAlertCount = useShopAlertCount(entityStore.shops);
  const sidebarCounts: SidebarCounts = {
    ...Object.fromEntries(
      countedKeys.flatMap((key): [SidebarFetchedCountKey, number][] => {
        const count = entityStore.sidebarCounts.count(key);
        return count === undefined ? [] : [[key, count]];
      }),
    ),
    shopAlerts: shopAlertCount,
  };

  useEffect(() => {
    const onAuthRequired = (event: Event) => {
      const path = (event as CustomEvent<{ path: string }>).detail.path;
      setPendingAuthPath(path);
      setAuthModalOpen(true);
    };
    window.addEventListener("rivonclaw:open-auth", onAuthRequired);
    return () => window.removeEventListener("rivonclaw:open-auth", onAuthRequired);
  }, []);

  function renderNavIcon(route: RouteEntry) {
    if (route.pageKey !== "account") return route.icon;
    if (user) {
      return <TkRoundAvatar name={getUserInitial(user)} size="xs" tone="solid" />;
    }
    if (authChecking) {
      return (
        <TkRoundAvatar name="..." size="xs" tone="muted">
          ...
        </TkRoundAvatar>
      );
    }
    return <UserPlusIcon />;
  }

  // The web changelog (ADR-182) is reached from the account menu; its unread count also marks the
  // sidebar's account item, since the menu is closed.
  const changelogUnseenCount = useChangelogUnseenCount(isWebHost ? (user?.userId ?? null) : null);
  const accountMenuEntries = useAccountMenuEntries(
    isWebHost && user
      ? { unseenCount: changelogUnseenCount, open: () => handleCommandNavigate(CHANGELOG_PATH) }
      : undefined,
  );
  const nuxHints: Record<string, { label: string; tooltip?: string }> = {};
  if (
    shouldShowRulesNuxHighlight(onboarding, {
      moduleKey: "csRulesNavNux",
      isOwner,
      milestoneDone: effectiveMilestones.csQuickstartDone,
    })
  ) {
    nuxHints["/commerce/customer-service/rules"] = {
      label: t("onboardingModules.rulesNuxNavPill"),
      tooltip: t("onboardingModules.rulesNuxNavTooltip"),
    };
  }
  if (
    shouldShowRulesNuxHighlight(onboarding, {
      moduleKey: "affiliateRulesNavNux",
      isOwner,
      milestoneDone: effectiveMilestones.affiliateQuickstartDone,
    })
  ) {
    nuxHints["/commerce/affiliate/rules"] = {
      label: t("onboardingModules.rulesNuxNavPill"),
      tooltip: t("onboardingModules.rulesNuxNavTooltip"),
    };
  }
  const navigationOptions = {
    translate: (key: string) => t(key),
    creditPlans,
    getIcon: renderNavIcon,
    getGroupIcon: (_groupKey: string, groupRoutes: readonly RouteEntry[]) =>
      renderNavIcon(groupRoutes.find((route) => route.pageKey === "account") ?? groupRoutes[0]!),
    getFlyoutLabel: (label: string) => t("nav.secondaryNavigation", { label }),
    counts: sidebarCounts,
    getCountLabel: (count: number, tone: "attention" | "warning" | "accent") =>
      t(tone === "warning" ? "nav.countNeedsCheck" : "nav.countToHandle", { number: count }),
    nuxHints,
  };
  // Two lists, two landmarks: the scrolling main list, and shops plus account pinned under it.
  const { main: mainRoutes, bottom: bottomRoutes } = splitSidebarRoutes(navRoutes);
  const navigationItems = buildSidebarNavigationItems(mainRoutes, navigationOptions);
  const bottomNavigationItems = buildSidebarNavigationItems(bottomRoutes, {
    ...navigationOptions,
    groupFooters: { [ACCOUNT_NAV_GROUP_KEY]: accountMenuEntries },
  });

  const currentRoute = ROUTES.find((route) => route.path === currentPath);
  // A route kept only for an older address stands for its sidebar entry.
  const currentNavPath = currentRoute?.navAliasOf ?? currentPath;
  const currentLabelKey = currentRoute && resolveNavLabelKey(currentRoute, { creditPlans });
  const currentPageLabel = currentLabelKey ? t(currentLabelKey) : t("common.brandName");

  function navigateToRoute(route: RouteEntry) {
    setDrawerOpen(false);
    if (route.authRequired && authChecking) return;
    if (route.authRequired && !user) {
      // The in-app sign-in modal runs through Desktop; a browser signs in on the account page.
      if (!hostSupports("desktopAuthFlows")) {
        getHost().auth.startSignIn(route.path);
        return;
      }
      setPendingAuthPath(route.path);
      setAuthModalOpen(true);
      return;
    }
    onNavigate(route.path);
  }

  function handleNavigationSelect(path: string) {
    const route = navRoutes.find((candidate) => candidate.path === path);
    if (!route) return;
    navigateToRoute(route);
  }

  function handleCommandNavigate(path: string) {
    const route = ROUTE_MAP.get(path);
    if (!route || !isRouteAvailableOnHost(route)) return;
    navigateToRoute(route);
  }

  // The main list starts with every group expanded; what is remembered is the groups this person
  // collapsed, per browser and per account. Only ids are kept, never nav items.
  const userKey = user?.userId ?? null;
  const inlineGroupIds = navigationItems.filter(holdsOnlyLinks).map((item) => item.id);
  const collapsedGroupIds = useMemo(() => readCollapsedSidebarGroups(userKey), [userKey]);
  const defaultExpandedGroupIds = inlineGroupIds.filter((id) => !collapsedGroupIds.includes(id));

  function handleExpandedGroupsChange(expandedIds: readonly string[]) {
    writeCollapsedSidebarGroups(
      userKey,
      inlineGroupIds.filter((id) => !expandedIds.includes(id)),
    );
  }

  return (
    <div className="layout-root">
      {/* The whole app is a roller shutter door with the pixel office behind
          it. Down (the normal state) the door is just the app plus a grab strip
          along its lower edge; the office is not mounted until something lifts
          the door, so the canvas renderer costs nothing while people work. A
          host without the office (the browser) gets the plain door: no grab
          strip that would lift onto nothing. */}
      <ShellDoor shutter={shutter} withOffice={hostSupports("office")}>
        <GlobalBannerStack onNavigate={onNavigate} onCurrentVersionChange={setCurrentVersion} />
        {narrow && (
          <div className="shell-topbar tk-v1-shell-topbar">
            <TkIconButton
              ref={drawerTriggerRef}
              variant="ghost"
              label={t("nav.mainNavigation")}
              aria-expanded={drawerOpen}
              aria-controls="shell-sidebar"
              onClick={() => setDrawerOpen(true)}
            >
              <MenuIcon />
            </TkIconButton>
            {isWebHost ? (
              <span className="sidebar-brand-mark">
                <img
                  src={tkMarkLightUrl}
                  alt=""
                  className="sidebar-brand-logo sidebar-brand-img-light"
                />
                <img
                  src={tkMarkDarkUrl}
                  alt=""
                  className="sidebar-brand-logo sidebar-brand-img-dark"
                />
              </span>
            ) : (
              <img src="/brand-mark.svg" alt="" className="sidebar-brand-logo" />
            )}
            <span className="shell-topbar-title tk-v1-shell-topbar-title">{currentPageLabel}</span>
          </div>
        )}
        <div className="layout-body">
          {narrow && drawerOpen && (
            <button
              type="button"
              className="sidebar-drawer-backdrop tk-v1-shell-drawer-backdrop"
              aria-label={t("common.close")}
              onClick={() => setDrawerOpen(false)}
            />
          )}
          <aside
            ref={sidebarRef}
            id="shell-sidebar"
            className={[
              "sidebar",
              "tk-v1-shell-sidebar",
              collapsed && "sidebar-collapsed",
              narrow && "sidebar-drawer is-drawer",
              narrow && drawerOpen && "is-open",
            ]
              .filter(Boolean)
              .join(" ")}
            style={
              collapsed || narrow ? undefined : { width: sidebarWidth, minWidth: sidebarWidth }
            }
            inert={narrow && !drawerOpen}
          >
            {!narrow && (
              <TkIconButton
                variant="ghost"
                size="sm"
                className="sidebar-collapse-toggle"
                onClick={handleToggleCollapse}
                label={collapsed ? t("nav.expand") : t("nav.collapse")}
                aria-expanded={!collapsed}
                aria-controls="shell-sidebar"
              >
                <MenuIcon />
              </TkIconButton>
            )}
            <div className="sidebar-brand tk-v1-shell-brand">
              {isWebHost ? (
                collapsed ? (
                  <span className="sidebar-brand-mark">
                    <img
                      src={tkMarkLightUrl}
                      alt={t("common.brandName")}
                      className="sidebar-brand-logo sidebar-brand-img-light"
                    />
                    <img
                      src={tkMarkDarkUrl}
                      alt={t("common.brandName")}
                      className="sidebar-brand-logo sidebar-brand-img-dark"
                    />
                  </span>
                ) : (
                  <span className="sidebar-brand-wordmark">
                    <img
                      src={isChineseBrand ? tkjiangWordmarkLightUrl : tkCopilotWordmarkLightUrl}
                      alt={t("common.brandName")}
                      className="sidebar-brand-wordmark-img sidebar-brand-img-light"
                    />
                    <img
                      src={isChineseBrand ? tkjiangWordmarkDarkUrl : tkCopilotWordmarkDarkUrl}
                      alt={t("common.brandName")}
                      className="sidebar-brand-wordmark-img sidebar-brand-img-dark"
                    />
                  </span>
                )
              ) : (
                <>
                  <img src="/brand-mark.svg" alt="" className="sidebar-brand-logo" />
                  {!collapsed && (
                    <>
                      <span className="sidebar-brand-text">{t("common.brandName")}</span>
                      {currentVersion && <span className="sidebar-version tk-v1-shell-version">v{currentVersion}</span>}
                    </>
                  )}
                </>
              )}
            </div>
            <TkCommandTrigger
              label={t("commandPalette.triggerLabel")}
              shortcut={commandPaletteShortcutLabel()}
              collapsed={collapsed}
              className="sidebar-command-trigger"
              onClick={() => setCommandPaletteOpen(true)}
            />
            <TkHierarchicalNav
              key={userKey ?? "guest"}
              items={navigationItems}
              value={currentNavPath}
              onChange={handleNavigationSelect}
              label={t("nav.mainNavigation")}
              collapsed={collapsed}
              disclosure="inline"
              defaultExpandedItemIds={defaultExpandedGroupIds}
              onExpandedItemIdsChange={handleExpandedGroupsChange}
              className="sidebar-hierarchical-nav tk-v1-shell-nav-scroll"
            />
            <OnboardingGuideEntry currentPath={currentPath} collapsed={collapsed} />
            {sidebarCredits && (
              <SidebarCredits
                {...sidebarCredits}
                collapsed={collapsed}
                onOpen={handleNavigationSelect}
              />
            )}
            {bottomNavigationItems.length > 0 && (
              <TkHierarchicalNav
                items={bottomNavigationItems}
                value={currentNavPath}
                onChange={handleNavigationSelect}
                label={t("nav.pinnedNavigation")}
                collapsed={collapsed}
                className="sidebar-bottom-navigation tk-v1-shell-nav-pinned"
                flyoutAlign="end"
              />
            )}
            {hostSupports("office") && (
              <TkButton
                variant="secondary"
                size="sm"
                onClick={shutter.open}
                title={t("office.openHint")}
              >
                {collapsed ? <OfficeIcon /> : t("office.open")}
              </TkButton>
            )}
            {!collapsed && !narrow && (
              <div
                className="sidebar-resize-handle tk-v1-shell-resize-handle"
                role="separator"
                aria-orientation="vertical"
                aria-label={t("nav.mainNavigation")}
                aria-valuemin={SIDEBAR_MIN}
                aria-valuemax={SIDEBAR_MAX}
                aria-valuenow={sidebarWidth}
                tabIndex={0}
                onMouseDown={handleMouseDown}
                onKeyDown={(event) => {
                  if (event.key === "ArrowLeft") {
                    event.preventDefault();
                    setSidebarWidth((w) => Math.max(SIDEBAR_MIN, w - 12));
                  } else if (event.key === "ArrowRight") {
                    event.preventDefault();
                    setSidebarWidth((w) => Math.min(SIDEBAR_MAX, w + 12));
                  } else if (event.key === "Home") {
                    event.preventDefault();
                    setSidebarWidth(SIDEBAR_MIN);
                  } else if (event.key === "End") {
                    event.preventDefault();
                    setSidebarWidth(SIDEBAR_MAX);
                  }
                }}
              />
            )}
          </aside>
          <div className="main-content">
            {showWorkspaceTabs && (
              <TkWorkspaceTabs
                items={workspaceTabs}
                value={activeTabId}
                onChange={onActivateTab}
                onClose={onCloseTab}
                onReorder={onReorderTab}
                label={t("workspace.tabs")}
                closeLabel={t("workspace.closeTab")}
                dirtyLabel={t("workspace.unsaved")}
              />
            )}
            <main>{children}</main>
          </div>
        </div>
      </ShellDoor>
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => {
          setAuthModalOpen(false);
          setPendingAuthPath(null);
        }}
        onSuccess={() => {
          if (pendingAuthPath) onAuthSuccess(pendingAuthPath);
        }}
      />
      <GlobalCommandPalette
        open={commandPaletteOpen}
        onOpenChange={setCommandPaletteOpen}
        navRoutes={navRoutes}
        currentPath={currentPath}
        creditPlans={creditPlans}
        onNavigate={handleCommandNavigate}
      />
    </div>
  );
});

/** The app's outer wrapper: the office's roller door where the host has the office, a plain passthrough elsewhere. */
function ShellDoor({
  shutter,
  withOffice,
  children,
}: {
  shutter: ReturnType<typeof useOfficeShutter>;
  withOffice: boolean;
  children: ReactNode;
}) {
  if (!withOffice) return <div className="tk-v1-shell-door">{children}</div>;
  return <OfficeShutter shutter={shutter}>{children}</OfficeShutter>;
}
