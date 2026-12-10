import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { useTranslation } from "react-i18next";
import { observer } from "mobx-react-lite";
import { LazyMotion, MotionConfig, domMax } from "motion/react";
import { Layout } from "./layout/Layout.js";
import { ROUTE_MAP, isRouteAvailableOnHost, isRoutableOnHost, shownPagePath } from "./routes.js";
import { WhatsNewModal } from "./components/modals/WhatsNewModal.js";
import { TelemetryConsentModal } from "./components/modals/TelemetryConsentModal.js";
import {
  AnnouncementModal,
  type ActiveAnnouncement,
  type ActiveAnnouncementAction,
} from "./components/modals/AnnouncementModal.js";
import { RecordingHighlightLayer } from "./components/recording/RecordingHighlightLayer.js";
import {
  fetchSettings,
  fetchChangelog,
  fetchUpdateInfo,
  trackEvent,
  updateSettings,
} from "./api/index.js";
import type { ChangelogEntry } from "./api/index.js";
import { getHost, hostSupports } from "./host/index.js";
import { entityStore } from "./store/entity-store.js";
import { useRuntimeStatus } from "./store/RuntimeStatusProvider.js";
import { getClient } from "./api/apollo-client.js";
import {
  ACTIVE_ANNOUNCEMENTS_QUERY,
  RECORD_ANNOUNCEMENT_EVENT_MUTATION,
} from "./api/announcement-queries.js";
import { normalizeLanguageCode } from "./i18n/meta.js";
import { canSeeRoute } from "./lib/permission-scope.js";
import { readAgentAccountKind } from "./lib/agent-account.js";
import { shellBootstrapReady, shouldStartSignInForProtectedAddress } from "./lib/shell-bootstrap.js";
import { resolveNavLabelKey } from "./lib/nav-label.js";
import { useWorkspaceTabs } from "./hooks/useWorkspaceTabs.js";
import { activeWorkspaceTab } from "./lib/workspace-tabs.js";
import { PageErrorBoundary } from "./components/PageErrorBoundary.js";
import { WorkspaceTabActivity } from "./components/WorkspaceTabActivity.js";
import { WorkspaceTabSlot } from "./components/WorkspaceTabSlot.js";
import { TkConfirmDialog } from "./components/design-system/index.js";
import { SessionExpiredDialog } from "./components/modals/SessionExpiredDialog.js";
import { DesktopCloseoutGate } from "./components/closeout/DesktopCloseoutGate.js";
import { FirstRunActivationModal } from "./components/onboarding/FirstRunActivationModal.js";
import { OnboardingAssistantDrawer } from "./components/onboarding/OnboardingAssistantDrawer.js";
import { OnboardingCompletionModal } from "./components/onboarding/OnboardingCompletionModal.js";
import { onboardingGuideStepKeys } from "./components/onboarding/OnboardingGuideEntry.js";
import { useToast } from "./components/Toast.js";
import { useProductCategoryWarmup } from "./hooks/useProductCategoryWarmup.js";
import {
  getOnboardingStateSnapshot,
  hydrateOnboardingState,
  openOnboardingCompletionModal,
  resolveEffectiveMilestones,
  setOnboardingUserScope,
  syncRealShopPresence,
  useOnboardingState,
} from "./lib/onboarding-state.js";

/** A page with a dialog open is not left: by a tab switch, or by the browser's Back and Forward. */
function tabSwitchAllowed(): boolean {
  return !document.querySelector('[role="dialog"][aria-modal="true"]');
}

/** Normalise a browser pathname to one of our known routes, defaulting to "/" */
function resolveRoute(pathname: string): string {
  return isRoutableOnHost(pathname) ? pathname : "/";
}

/** The telemetry name of the page a tab shows: for a data page, the former page its tab replaced. */
function pageNameFromRoute(path: string, view: Readonly<Record<string, string>> = {}): string {
  return ROUTE_MAP.get(shownPagePath(path, view))?.pageKey ?? "chat";
}

const WELCOME_PAGE_COMPLETED_KEY = "welcome_page_completed";
const LEGACY_ONBOARDING_ACCOUNT_ENTRY_COMPLETED_KEY = "onboarding_account_entry_completed";
const EMPTY_TAB_VIEW: Readonly<Record<string, string>> = {};

export const App = observer(function App() {
  // Workspace tabs are on by default (Desktop); `VITE_WORKSPACE_TABS=0` turns them off. The web build
  // sets it in `.env.web` (ADR-140).
  const workspaceTabsEnabled = import.meta.env.VITE_WORKSPACE_TABS !== "0";
  const { t, i18n } = useTranslation();
  const { showToast } = useToast();
  const runtimeStatus = useRuntimeStatus();

  // Sync <html lang="..."> so CSS :lang() / [lang] selectors work
  useEffect(() => {
    document.documentElement.lang = i18n.language;
    document.title = t("common.brandName");
  }, [i18n.language, t]);

  useEffect(() => {
    if (!runtimeStatus.snapshotReceived) return;
    const persistedLocale = runtimeStatus.appSettings.locale;
    if (!persistedLocale) return;
    const language = normalizeLanguageCode(persistedLocale);
    if (i18n.language !== language) {
      i18n.changeLanguage(language);
    }
  }, [runtimeStatus.snapshotReceived, runtimeStatus.appSettings.locale, i18n]);
  const [showWelcome, setShowWelcome] = useState<boolean | null>(null);
  const [showWhatsNew, setShowWhatsNew] = useState(false);
  const [showTelemetryConsent, setShowTelemetryConsent] = useState(false);
  const [activeAnnouncement, setActiveAnnouncement] = useState<ActiveAnnouncement | null>(null);
  const [changelogEntries, setChangelogEntries] = useState<ChangelogEntry[]>([]);
  const [currentVersion, setCurrentVersion] = useState("");
  const [onboardingHydrated, setOnboardingHydrated] = useState(false);
  const [firstRunModalOpen, setFirstRunModalOpen] = useState(false);
  const [welcomeDestination, setWelcomeDestination] = useState<string | null>(null);
  const onboardingState = useOnboardingState();
  const impressedAnnouncementKeys = useRef(new Set<string>());
  const dirtyTabsRef = useRef<Set<string>>(new Set());
  const lostDraftsRef = useRef(0);
  const voluntaryLogoutRef = useRef(false);

  // Clear auth state when the host reports the session gone (Desktop: any API call returning 401).
  // The web host keeps the Panel as it is instead and asks for a new sign-in (SessionExpiredDialog).
  useEffect(() => {
    const handler = () => {
      if (!voluntaryLogoutRef.current) lostDraftsRef.current = dirtyTabsRef.current.size;
      entityStore.clearAuth();
    };
    return getHost().auth.onSessionExpired(handler);
  }, []);

  // Primitives, not the MST node: the user node is replaced on every `me`
  // ingestion, and reading these during render is what makes observer() track
  // them. Never hand the node itself to an effect.
  const authBootstrapStatus: string | undefined = (entityStore as any).authBootstrap?.status;
  const authBootstrapLoading = authBootstrapStatus === "loading";
  const currentUserId = entityStore.currentUser?.userId ?? null;

  useEffect(() => {
    let cancelled = false;
    setOnboardingHydrated(false);
    setOnboardingUserScope(currentUserId);
    void hydrateOnboardingState().finally(() => {
      if (!cancelled) setOnboardingHydrated(true);
    });
    return () => {
      cancelled = true;
    };
  }, [currentUserId]);
  const categoriesLocale = normalizeLanguageCode(i18n.resolvedLanguage ?? i18n.language);
  useProductCategoryWarmup(
    currentUserId,
    entityStore.categorySession,
    categoriesLocale,
    showWelcome === false && !authBootstrapLoading,
  );
  // Navigation names follow the backend's credit-plan switch (unknown counts as off).
  const creditPlans = entityStore.copilotPlan.enabled === true;
  const currentUserIsOwner = entityStore.currentUser?.isOwner ?? true;
  const currentUserScopes = entityStore.currentUser?.permissionScopes.join(",") ?? "";
  // An agent-only account opens on the agent's page and sees no seller page (ADR-153).
  const agentAccount = readAgentAccountKind(entityStore);
  const workspaceController = useWorkspaceTabs({
    userId: currentUserId,
    isOwner: currentUserIsOwner,
    scopeSignature: currentUserScopes,
    agentAccount,
    bootstrapReady: shellBootstrapReady({
      showWelcome,
      workspaceTabsEnabled,
      snapshotReceived: runtimeStatus.snapshotReceived,
      authBootstrapLoading,
    }),
    tabsEnabled: workspaceTabsEnabled,
    canLeavePage: tabSwitchAllowed,
  });
  const workspaceControllerRef = useRef(workspaceController);
  workspaceControllerRef.current = workspaceController;
  const { workspace } = workspaceController;
  const activeTab = activeWorkspaceTab(workspace);
  const currentPath = activeTab.path;
  const [dirtyTabs, setDirtyTabs] = useState<Set<string>>(() => new Set());
  dirtyTabsRef.current = dirtyTabs;
  const [visitedTabs, setVisitedTabs] = useState<{ userId: string | null; ids: Set<string> }>(
    () => ({ userId: null, ids: new Set() }),
  );
  const [pendingCloseId, setPendingCloseId] = useState<string | null>(null);
  const [pendingLogout, setPendingLogout] = useState(false);
  const [pendingLegacyPath, setPendingLegacyPath] = useState<string | null>(null);
  const [authDestination, setAuthDestination] = useState<string | null>(null);
  const initialProtectedPath = useRef(
    ROUTE_MAP.get(window.location.pathname)?.authRequired ? window.location.pathname : null,
  );

  const tabViewOf = (path: string) =>
    workspaceControllerRef.current.workspace.tabs.find((tab) => tab.path === path)?.view;

  const navigate = useCallback(
    (path: string, view?: Record<string, string>) => {
      const route = resolveRoute(path);
      if (!workspaceTabsEnabled && route !== currentPath && dirtyTabs.has(activeTab.id)) {
        setPendingLegacyPath(route);
        return;
      }
      const result = workspaceController.openRoute(route, view);
      if (result === "limit") {
        showToast(t("workspace.limit"), "warning");
      } else if (result === "forbidden" && ROUTE_MAP.get(route)?.authRequired && !currentUserId) {
        getHost().auth.startSignIn(route);
      } else if (result === "opened") {
        trackEvent("panel.page_viewed", {
          page: pageNameFromRoute(route, view ?? tabViewOf(route)),
        });
      }
    },
    [
      workspaceTabsEnabled,
      currentPath,
      dirtyTabs,
      activeTab.id,
      workspaceController.openRoute,
      currentUserId,
      showToast,
      t,
    ],
  );
  const navigateRef = useRef(navigate);
  navigateRef.current = navigate;
  const stableNavigate = useCallback((path: string) => {
    navigateRef.current(path);
  }, []);

  useEffect(() => {
    const onOpenRoute = (event: Event) => {
      const { path, view } = (event as CustomEvent<{ path: string; view?: Record<string, string> }>)
        .detail;
      navigate(path, view);
    };
    window.addEventListener("rivonclaw:open-route", onOpenRoute);
    return () => window.removeEventListener("rivonclaw:open-route", onOpenRoute);
  }, [navigate]);

  useEffect(() => {
    if (!initialProtectedPath.current) return;
    if (
      !shouldStartSignInForProtectedAddress({
        workspaceReady: workspaceController.ready,
        signedIn: currentUserId !== null,
        authBootstrapStatus,
      })
    ) {
      return;
    }
    const path = initialProtectedPath.current;
    initialProtectedPath.current = null;
    getHost().auth.startSignIn(path);
  }, [workspaceController.ready, currentUserId, authBootstrapStatus]);

  useEffect(() => {
    if (!workspaceController.ready || !currentUserId || !authDestination) return;
    navigate(authDestination);
    setAuthDestination(null);
  }, [workspaceController.ready, currentUserId, authDestination, navigate]);

  useEffect(() => {
    if (!workspaceController.ready || !welcomeDestination) return;
    const destination = welcomeDestination;
    setWelcomeDestination(null);
    navigate(destination);
  }, [workspaceController.ready, welcomeDestination, navigate]);

  const shopsLoaded = entityStore.shopLifecycle.status === "ready";
  const shopCount = entityStore.shops.length;
  const anyShopCsEnabled = entityStore.shops.some((shop) =>
    Boolean(shop.services?.customerService?.enabled),
  );
  const effectiveOnboardingMilestones = resolveEffectiveMilestones(onboardingState, {
    shopCount,
    hasAnyCsEnabled: anyShopCsEnabled,
  });
  const allOnboardingDone = onboardingGuideStepKeys().every(
    (key) => effectiveOnboardingMilestones[key],
  );
  const prevAllOnboardingDoneRef = useRef<boolean | null>(null);
  const suppressOnboardingModals =
    firstRunModalOpen || currentPath === "/onboarding" || shopCount === 0;

  useEffect(() => {
    if (!shopsLoaded || !onboardingHydrated || !currentUserId || !currentUserIsOwner) {
      prevAllOnboardingDoneRef.current = null;
      return;
    }
    const previous = prevAllOnboardingDoneRef.current;
    prevAllOnboardingDoneRef.current = allOnboardingDone;
    if (
      previous === false &&
      allOnboardingDone &&
      !onboardingState.assistantDismissed &&
      !onboardingState.dismissedModuleGuides.onboardingCompletionModal
    ) {
      const timer = window.setTimeout(() => {
        openOnboardingCompletionModal();
      }, 1500);
      return () => window.clearTimeout(timer);
    }
  }, [
    allOnboardingDone,
    currentUserId,
    currentUserIsOwner,
    onboardingHydrated,
    onboardingState.assistantDismissed,
    onboardingState.dismissedModuleGuides.onboardingCompletionModal,
    shopsLoaded,
  ]);

  useEffect(() => {
    if (!shopsLoaded || !onboardingHydrated) return;
    syncRealShopPresence(shopCount > 0);
  }, [shopsLoaded, shopCount, onboardingHydrated]);

  useEffect(() => {
    if (
      showWelcome !== false ||
      !workspaceController.ready ||
      !onboardingHydrated ||
      !currentUserId ||
      !currentUserIsOwner
    ) {
      setFirstRunModalOpen(false);
      return;
    }
    if (onboardingState.firstRunModalDismissed || onboardingState.assistantDismissed) {
      setFirstRunModalOpen(false);
      return;
    }
    if (currentPath === "/onboarding") {
      setFirstRunModalOpen(false);
      return;
    }
    // An agent-only account (ADR-153) invites sellers; it has no shop to connect and no AI to set up.
    if (agentAccount === "agentOnly") {
      setFirstRunModalOpen(false);
      return;
    }
    if (!shopsLoaded) return;
    const needsFirstShop = shopCount === 0 && !onboardingState.demoModeActive;
    const needsFirstWorkflowAfterConnect =
      shopCount > 0 &&
      !anyShopCsEnabled &&
      !effectiveOnboardingMilestones.csQuickstartDone &&
      !effectiveOnboardingMilestones.affiliateQuickstartDone;
    if (needsFirstShop || needsFirstWorkflowAfterConnect) {
      setFirstRunModalOpen(true);
    }
  }, [
    showWelcome,
    workspaceController.ready,
    onboardingHydrated,
    currentUserId,
    currentUserIsOwner,
    currentPath,
    agentAccount,
    shopsLoaded,
    shopCount,
    anyShopCsEnabled,
    effectiveOnboardingMilestones.csQuickstartDone,
    effectiveOnboardingMilestones.affiliateQuickstartDone,
    onboardingState.demoModeActive,
    onboardingState.firstRunModalDismissed,
    onboardingState.assistantDismissed,
  ]);

  const markTabDirty = useCallback((id: string, dirty: boolean) => {
    setDirtyTabs((previous) => {
      if (previous.has(id) === dirty) return previous;
      const next = new Set(previous);
      if (dirty) next.add(id);
      else next.delete(id);
      return next;
    });
  }, []);

  useEffect(() => {
    setDirtyTabs(new Set());
  }, [currentUserId]);

  useEffect(() => {
    if (!currentUserId) return;
    voluntaryLogoutRef.current = false;
    if (lostDraftsRef.current > 0) {
      lostDraftsRef.current = 0;
      showToast(t("workspace.draftsLost"), "warning");
    }
  }, [currentUserId]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!workspaceController.ready) return;
    setVisitedTabs((previous) => {
      const ids = previous.userId === currentUserId ? new Set(previous.ids) : new Set<string>();
      if (ids.has(workspace.activeTabId)) return previous;
      ids.add(workspace.activeTabId);
      return { userId: currentUserId, ids };
    });
  }, [workspaceController.ready, workspace.activeTabId, currentUserId]);

  useEffect(() => {
    const getDirtyCount = () => dirtyTabs.size;
    const beforeQuit = async () => {
      let saveFailed = false;
      if (workspaceController.ready) {
        try {
          await workspaceController.flush();
        } catch {
          saveFailed = true;
        }
      }
      return { dirtyCount: getDirtyCount(), saveFailed };
    };
    Object.assign(window, {
      __rivonclawWorkspaceDirtyCount: getDirtyCount,
      __rivonclawWorkspaceBeforeQuit: beforeQuit,
    });
    return () => {
      const globalWindow = window as Window & {
        __rivonclawWorkspaceDirtyCount?: () => number;
        __rivonclawWorkspaceBeforeQuit?: () => Promise<{ dirtyCount: number; saveFailed: boolean }>;
      };
      delete globalWindow.__rivonclawWorkspaceDirtyCount;
      delete globalWindow.__rivonclawWorkspaceBeforeQuit;
    };
  }, [dirtyTabs, workspaceController.ready, workspaceController.flush]);

  useEffect(() => {
    if (import.meta.env.VITE_FORCE_WELCOME === "1") {
      setShowWelcome(true);
      return;
    }
    // Onboarding writes Desktop-held settings; the browser has no welcome page.
    if (!hostSupports("desktopSettings")) {
      setShowWelcome(false);
      return;
    }
    checkWelcome();
  }, []);

  useEffect(() => {
    document.documentElement.dataset.rivonclawAppReady = showWelcome === null ? "0" : "1";
    document.documentElement.dataset.rivonclawAppSurface = showWelcome ? "welcome" : "shell";
  }, [showWelcome]);

  // Privacy mode masks every node marked `data-tk-private` (see
  // design-system/styles/privacy.css). Mirroring the setting onto the document
  // root keeps the toggle a single attribute write instead of a prop threaded
  // through every masked component.
  const privacyMode = runtimeStatus.appSettings.privacyMode;
  useEffect(() => {
    if (privacyMode) {
      document.documentElement.setAttribute("data-privacy", "on");
    } else {
      document.documentElement.removeAttribute("data-privacy");
    }
  }, [privacyMode]);

  async function checkWelcome() {
    try {
      const settings = await fetchSettings();
      if (
        settings[WELCOME_PAGE_COMPLETED_KEY] === "1" ||
        settings[LEGACY_ONBOARDING_ACCOUNT_ENTRY_COMPLETED_KEY] === "1"
      ) {
        setShowWelcome(false);
        return;
      }

      const session = await getHost().auth.getSession().catch(() => null);
      if (session?.authenticated || session?.tokenPresent) {
        updateSettings({ [WELCOME_PAGE_COMPLETED_KEY]: "1" }).catch(() => {});
        setShowWelcome(false);
        return;
      }

      setShowWelcome(true);
    } catch {
      setShowWelcome(false);
    }
  }

  // Check for "What's New" after the welcome page is resolved.
  // Wait for the SSE snapshot so we compare against the persisted MST value,
  // not the empty default (which would show "What's New" on every launch).
  useEffect(() => {
    if (showWelcome !== false) return;
    if (!hostSupports("desktopUpdates")) return;
    if (!runtimeStatus.snapshotReceived) return;
    fetchChangelog()
      .then((data) => {
        if (!data.currentVersion || data.entries.length === 0) return;
        const lastSeen = runtimeStatus.appSettings.whatsNewLastSeenVersion;
        if (lastSeen !== data.currentVersion) {
          setChangelogEntries(data.entries);
          setCurrentVersion(data.currentVersion);
          setShowWhatsNew(true);
        }
      })
      .catch(() => {});
  }, [
    showWelcome,
    runtimeStatus.snapshotReceived,
    runtimeStatus.appSettings.whatsNewLastSeenVersion,
  ]);

  // Show telemetry consent dialog on first launch (after the welcome page).
  // Gate on snapshotReceived so we don't flash the modal based on the MST
  // default before the real persisted value arrives via SSE.
  useEffect(() => {
    if (showWelcome !== false) return;
    if (!hostSupports("desktopSettings")) return;
    if (!runtimeStatus.snapshotReceived) return;
    if (!runtimeStatus.appSettings.telemetryConsentShown) {
      setShowTelemetryConsent(true);
    }
  }, [
    showWelcome,
    runtimeStatus.snapshotReceived,
    runtimeStatus.appSettings.telemetryConsentShown,
  ]);

  useEffect(() => {
    if (showWelcome !== false) return;
    // Announcements target the Desktop modal surface and a Desktop app version.
    if (!hostSupports("desktopUpdates")) return;
    if (!runtimeStatus.snapshotReceived) return;

    let cancelled = false;
    async function loadAnnouncements() {
      try {
        const updateInfo = await fetchUpdateInfo().catch(() => ({ currentVersion: null }));
        const result = await getClient().query<{ activeAnnouncements: ActiveAnnouncement[] }>({
          query: ACTIVE_ANNOUNCEMENTS_QUERY,
          variables: {
            surface: "DESKTOP_MODAL",
            appVersion: updateInfo.currentVersion,
            locale: i18n.language,
            deviceId: runtimeStatus.deviceId || null,
          },
          fetchPolicy: "network-only",
        });
        if (!cancelled) {
          setActiveAnnouncement(result.data?.activeAnnouncements?.[0] ?? null);
        }
      } catch {
        if (!cancelled) setActiveAnnouncement(null);
      }
    }

    loadAnnouncements();
    return () => {
      cancelled = true;
    };
  }, [
    showWelcome,
    runtimeStatus.snapshotReceived,
    runtimeStatus.deviceId,
    entityStore.currentUser?.userId,
    i18n.language,
  ]);

  useEffect(() => {
    if (!activeAnnouncement) return;
    if (showWhatsNew || showTelemetryConsent || suppressOnboardingModals) return;
    if (impressedAnnouncementKeys.current.has(activeAnnouncement.key)) return;
    impressedAnnouncementKeys.current.add(activeAnnouncement.key);
    trackEvent("announcement.impression", {
      key: activeAnnouncement.key,
      surface: activeAnnouncement.surface,
      category: activeAnnouncement.category,
      templateFormat: activeAnnouncement.template.format,
    });
  }, [activeAnnouncement, showWhatsNew, showTelemetryConsent, suppressOnboardingModals]);

  // Track initial page view when main app mounts (not during the welcome page)
  useEffect(() => {
    if (workspaceController.ready) {
      trackEvent("panel.page_viewed", { page: pageNameFromRoute(currentPath, activeTab.view) });
    }
  }, [workspaceController.ready]); // eslint-disable-line react-hooks/exhaustive-deps

  function handleWelcomeComplete(targetPath?: string) {
    setShowWelcome(false);
    const destination =
      typeof targetPath === "string"
        ? targetPath
        : getOnboardingStateSnapshot().demoModeActive
          ? "/onboarding"
          : "/";
    setWelcomeDestination(destination);
  }

  async function recordAnnouncementEvent(
    key: string,
    eventType: "DISMISS" | "PRIMARY_CLICK" | "SECONDARY_CLICK",
  ) {
    const updateInfo = await fetchUpdateInfo().catch(() => ({ currentVersion: null }));
    await getClient().mutate({
      mutation: RECORD_ANNOUNCEMENT_EVENT_MUTATION,
      variables: {
        input: {
          key,
          eventType,
          surface: "DESKTOP_MODAL",
          appVersion: updateInfo.currentVersion,
          locale: i18n.language,
          deviceId: runtimeStatus.deviceId || null,
        },
      },
    });
  }

  function dismissActiveAnnouncement() {
    const announcement = activeAnnouncement;
    setActiveAnnouncement(null);
    if (announcement) {
      trackEvent("announcement.dismiss", {
        key: announcement.key,
        surface: announcement.surface,
        category: announcement.category,
        templateFormat: announcement.template.format,
      });
      if (entityStore.currentUser || runtimeStatus.deviceId) {
        recordAnnouncementEvent(announcement.key, "DISMISS").catch(() => {});
      }
    }
  }

  function temporarilyHideActiveAnnouncement() {
    const announcement = activeAnnouncement;
    setActiveAnnouncement(null);
    if (announcement) {
      trackEvent("announcement.backdrop_close", {
        key: announcement.key,
        surface: announcement.surface,
        category: announcement.category,
        templateFormat: announcement.template.format,
      });
    }
  }

  function handleAnnouncementAction(
    action: ActiveAnnouncementAction,
    eventType: "PRIMARY_CLICK" | "SECONDARY_CLICK",
  ) {
    const announcement = activeAnnouncement;
    setActiveAnnouncement(null);
    if (announcement) {
      trackEvent(
        eventType === "PRIMARY_CLICK"
          ? "announcement.primary_click"
          : "announcement.secondary_click",
        {
          key: announcement.key,
          surface: announcement.surface,
          category: announcement.category,
          templateFormat: announcement.template.format,
          actionType: action.type,
          actionRole: action.role,
        },
      );
      if (entityStore.currentUser || runtimeStatus.deviceId) {
        recordAnnouncementEvent(announcement.key, eventType).catch(() => {});
      }
    }
    if (action.type === "NAVIGATE" && action.path) {
      navigate(action.path);
    } else if (action.type === "EXTERNAL_URL" && action.url) {
      window.open(action.url, "_blank", "noopener,noreferrer");
    }
  }

  const tabItems = useMemo(
    () =>
      workspace.tabs.map((tab) => {
        const route = ROUTE_MAP.get(tab.path)!;
        const labelKey = resolveNavLabelKey(route, { creditPlans });
        return {
          id: tab.id,
          label: labelKey ? t(labelKey) : route.pageKey,
          icon: route.icon,
          dirty: dirtyTabs.has(tab.id),
        };
      }),
    [workspace.tabs, dirtyTabs, t, creditPlans],
  );

  const setTabView = useCallback((id: string, view: Record<string, string>) => {
    const controller = workspaceControllerRef.current;
    const tab = controller.workspace.tabs.find((candidate) => candidate.id === id);
    controller.setTabView(id, view);
    // Switching to another tab of a data page is opening another former page: count it as one.
    if (!tab || id !== controller.workspace.activeTabId) return;
    const page = pageNameFromRoute(tab.path, view);
    if (page !== pageNameFromRoute(tab.path, tab.view)) trackEvent("panel.page_viewed", { page });
  }, []);

  const handleActivateTab = useCallback((id: string) => {
    if (!tabSwitchAllowed()) return;
    const controller = workspaceControllerRef.current;
    controller.activateTab(id);
    const route = controller.workspace.tabs.find((tab) => tab.id === id);
    if (route) {
      trackEvent("panel.page_viewed", { page: pageNameFromRoute(route.path, route.view) });
    }
  }, []);

  const handleReorderTab = useCallback((id: string, index: number) => {
    if (tabSwitchAllowed()) workspaceControllerRef.current.reorderTab(id, index);
  }, []);

  const closeTab = useCallback((id: string) => {
    if (!tabSwitchAllowed()) return;
    if (dirtyTabsRef.current.has(id)) {
      setPendingCloseId(id);
      return;
    }
    workspaceControllerRef.current.closeTab(id);
  }, []);

  const requestLogout = useCallback(() => {
    if (dirtyTabsRef.current.size > 0) {
      setPendingLogout(true);
      return;
    }
    voluntaryLogoutRef.current = true;
    void entityStore.logout();
  }, []);

  if (showWelcome === null) {
    return <div className="app-loading">{t("common.loading")}</div>;
  }

  if (showWelcome) {
    const WelcomeComponent = ROUTE_MAP.get("/welcome")!.component;
    return <WelcomeComponent onComplete={handleWelcomeComplete} />;
  }

  if (!workspaceController.ready) {
    return <div className="app-loading">{t("common.loading")}</div>;
  }

  const ChatComponent = ROUTE_MAP.get("/")!.component;
  const chatTab = workspace.tabs.find((tab) => tab.path === "/");
  const chatAllowed =
    isRouteAvailableOnHost(ROUTE_MAP.get("/")!) &&
    canSeeRoute(
      ROUTE_MAP.get("/")!,
      currentUserId
        ? {
            isOwner: currentUserIsOwner,
            permissionScopes: currentUserScopes.split(","),
            agentAccount,
          }
        : null,
    );
  const pageErrorTitle = t("common.pageErrorTitle", {
    defaultValue: "This page ran into a problem",
  });
  const pageErrorMessage = t("common.pageErrorMessage", {
    defaultValue:
      "The navigation is still available. Retry this page or open another section.",
  });
  const pageErrorRetryLabel = t("common.reload");

  function confirmCloseTab() {
    if (!pendingCloseId) return;
    workspaceController.closeTab(pendingCloseId);
    markTabDirty(pendingCloseId, false);
    setPendingCloseId(null);
  }

  function confirmLogout() {
    setPendingLogout(false);
    voluntaryLogoutRef.current = true;
    void entityStore.logout();
  }

  // The shell's motion root (README 5.7): `m` components load their features once, here, and
  // `strict` rejects the full `motion.*` component anywhere below. `reducedMotion="user"` lets the
  // operating system's reduced-motion setting turn transform and layout animation off.
  return (
    <LazyMotion features={domMax} strict>
      <MotionConfig reducedMotion="user">
        <Layout
          currentPath={currentPath}
          onNavigate={navigate}
          workspaceTabs={tabItems}
          activeTabId={workspace.activeTabId}
          onActivateTab={handleActivateTab}
          onCloseTab={closeTab}
          onReorderTab={handleReorderTab}
          onAuthSuccess={setAuthDestination}
          showWorkspaceTabs={workspaceTabsEnabled}
        >
          {workspaceController.loadError && (
            <div className="workspace-save-error" role="status">
              {t("workspace.loadFailed")}
            </div>
          )}
          {workspaceController.saveError && (
            <div className="workspace-save-error" role="status">
              {t("workspace.saveFailed")}
            </div>
          )}
          {/* Keep ChatPage always mounted so its WebSocket connection and pending
              message state survive navigation to other pages (e.g. ProvidersPage). */}
          <div
            className="workspace-page"
            id={chatTab ? `workspace-panel-${chatTab.id}` : undefined}
            role="tabpanel"
            aria-labelledby={chatTab ? `workspace-tab-${chatTab.id}` : undefined}
            hidden={!chatTab || currentPath !== "/"}
            inert={!chatTab || currentPath !== "/"}
          >
            {chatAllowed && (
              <PageErrorBoundary
                resetKey={chatTab?.id ?? "chat-suspended"}
                title={pageErrorTitle}
                message={pageErrorMessage}
                retryLabel={pageErrorRetryLabel}
              >
                <WorkspaceTabSlot
                  tabId={chatTab?.id ?? "chat-suspended"}
                  active={currentPath === "/"}
                  view={chatTab?.view ?? EMPTY_TAB_VIEW}
                  canMutateTab={Boolean(chatTab)}
                  onSetView={setTabView}
                  onSetDirty={markTabDirty}
                  component={ChatComponent}
                />
              </PageErrorBoundary>
            )}
          </div>
          {workspace.tabs
            .filter((tab) => tab.path !== "/")
            .map((tab) => {
              const route = ROUTE_MAP.get(tab.path)!;
              const active = workspace.activeTabId === tab.id;
              const rendered =
                active || (visitedTabs.userId === currentUserId && visitedTabs.ids.has(tab.id));
              const isAccountProfile = tab.path === "/account/profile";
              return (
                <div
                  className="workspace-page"
                  id={`workspace-panel-${tab.id}`}
                  role="tabpanel"
                  aria-labelledby={`workspace-tab-${tab.id}`}
                  hidden={!active}
                  inert={!active}
                  key={tab.id}
                >
                    <PageErrorBoundary
                      resetKey={tab.id}
                      title={pageErrorTitle}
                      message={pageErrorMessage}
                      retryLabel={pageErrorRetryLabel}
                    >
                      {rendered && (
                        <WorkspaceTabActivity active={active}>
                          <WorkspaceTabSlot
                            tabId={tab.id}
                            active={active}
                            view={tab.view}
                            onSetView={setTabView}
                            onSetDirty={markTabDirty}
                            component={route.component}
                            onNavigate={isAccountProfile ? stableNavigate : undefined}
                            onRequestLogout={isAccountProfile ? requestLogout : undefined}
                          />
                        </WorkspaceTabActivity>
                      )}
                    </PageErrorBoundary>
                </div>
              );
            })}
          <TkConfirmDialog
            isOpen={pendingLegacyPath !== null}
            onConfirm={() => {
              const path = pendingLegacyPath;
              setPendingLegacyPath(null);
              if (path) {
                workspaceController.openRoute(path);
                trackEvent("panel.page_viewed", { page: pageNameFromRoute(path, tabViewOf(path)) });
              }
            }}
            onCancel={() => setPendingLegacyPath(null)}
            title={t("workspace.closeDirtyTitle")}
            message={t("workspace.closeDirtyBody")}
            confirmLabel={t("workspace.discard")}
            cancelLabel={t("workspace.stay")}
          />
          <TkConfirmDialog
            isOpen={pendingLogout}
            onConfirm={confirmLogout}
            onCancel={() => setPendingLogout(false)}
            title={t("workspace.logoutDirtyTitle")}
            message={t("workspace.logoutDirtyBody")}
            confirmLabel={t("workspace.discardAndLogout")}
            cancelLabel={t("workspace.stay")}
          />
          <TkConfirmDialog
            isOpen={pendingCloseId !== null}
            onConfirm={confirmCloseTab}
            onCancel={() => setPendingCloseId(null)}
            title={t("workspace.closeDirtyTitle")}
            message={t("workspace.closeDirtyBody")}
            confirmLabel={t("workspace.discard")}
            cancelLabel={t("workspace.stay")}
          />
          <SessionExpiredDialog />
          {hostSupports("desktopCloseout") && <DesktopCloseoutGate />}
          <FirstRunActivationModal
            isOpen={firstRunModalOpen}
            onRequestClose={() => setFirstRunModalOpen(false)}
            onNavigate={navigate}
          />
          <OnboardingAssistantDrawer onNavigate={navigate} />
          <OnboardingCompletionModal onNavigate={navigate} />
          <WhatsNewModal
            isOpen={showWhatsNew && !suppressOnboardingModals}
            onClose={() => setShowWhatsNew(false)}
            entries={changelogEntries}
            currentVersion={currentVersion}
          />
          <TelemetryConsentModal
            isOpen={showTelemetryConsent && !showWhatsNew && !suppressOnboardingModals}
            onClose={() => setShowTelemetryConsent(false)}
          />
          <AnnouncementModal
            announcement={activeAnnouncement}
            isOpen={
              !!activeAnnouncement &&
              !showWhatsNew &&
              !showTelemetryConsent &&
              !suppressOnboardingModals
            }
            onClose={dismissActiveAnnouncement}
            onBackdropClose={temporarilyHideActiveAnnouncement}
            onAction={handleAnnouncementAction}
          />
        </Layout>
        <RecordingHighlightLayer />
      </MotionConfig>
    </LazyMotion>
  );
});
