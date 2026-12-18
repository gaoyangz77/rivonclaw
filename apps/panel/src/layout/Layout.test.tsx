import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getHost, installHost } from "../host/index.js";
import { EXTERNAL_LINKS } from "../lib/external-links.js";
import { Layout } from "./Layout.js";
import { tooltipTextOf } from "../../test/tooltip-text.js";

const storeState = vi.hoisted(() => ({
  currentUser: null as unknown,
  shops: [] as Array<{ authStatus: string; refreshTokenExpiresAt: string | null }>,
  counts: {} as Record<string, number | undefined>,
  refresh: vi.fn(() => Promise.resolve([] as unknown[])),
  clear: vi.fn(),
  collapsed: false,
  language: "zh",
  // The credit-plan switch as the store reports it: null = not loaded yet.
  copilotEnabled: null as boolean | null,
  copilotStatus: null as unknown,
  refreshPlanStatus: vi.fn(() => Promise.resolve()),
  // How many web changelog entries the browser has not seen (ADR-182).
  changelogUnseen: 0,
}));

vi.mock("../hooks/useChangelogUnseenCount.js", () => ({
  useChangelogUnseenCount: (userId: string | null) => (userId ? storeState.changelogUnseen : 0),
}));

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => (key === "common.brandName" ? "TK Copilot" : key),
    i18n: {
      get resolvedLanguage() {
        return storeState.language;
      },
      get language() {
        return storeState.language;
      },
      changeLanguage: vi.fn(),
    },
  }),
}));

vi.mock("../components/banners/GlobalBannerStack.js", () => ({
  GlobalBannerStack: () => (
    <>
      <div role="status">First warning</div>
      <div role="status">Second warning</div>
    </>
  ),
}));

vi.mock("../routes.js", () => ({
  // The shape ADR-140 gives the registry: a leaf in the main list, a leaf and a group pinned at the bottom.
  ROUTES: [
    { path: "/", pageKey: "chat", navLabelKey: "nav.chat", requires: [] },
    {
      path: "/commerce/shops",
      pageKey: "shops",
      navLabelKey: "nav.shops",
      requires: [],
      navPlacement: "bottom",
      navCount: "shopAlerts",
    },
    { path: "/ops/orders", pageKey: "orders", navLabelKey: "nav.orders", requires: [], navGroupKey: "nav.group.ops" },
    { path: "/ops/ads", pageKey: "ads", navLabelKey: "nav.ads", requires: [], navGroupKey: "nav.group.ops" },
    { path: "/inbox", pageKey: "inbox", navLabelKey: "nav.inbox", requires: [], navCount: "csConversations" },
    {
      path: "/account/billing",
      pageKey: "billing",
      navLabelKey: "nav.billing",
      navLabelKeyWithCreditPlans: "copilotPlan.title",
      requires: [],
      navPlacement: "bottom",
      navAuthOnly: true,
      scopes: ["BILLING"],
    },
    {
      path: "/account/settings",
      pageKey: "settings",
      navLabelKey: "nav.settings",
      requires: [],
      navGroupKey: "nav.group.account",
      navPlacement: "bottom",
    },
    {
      path: "/account/profile",
      pageKey: "account",
      navLabelKey: "nav.account",
      requires: [],
      navGroupKey: "nav.group.account",
      navPlacement: "bottom",
    },
  ],
  ROUTE_MAP: new Map([["/account/changelog", { path: "/account/changelog", pageKey: "changelog", requires: [] }]]),
  isRouteAvailableOnHost: () => true,
}));


vi.mock("../store/EntityStoreProvider.js", () => ({
  useEntityStore: () => ({
    currentUser: storeState.currentUser,
    shops: storeState.shops,
    authBootstrap: { status: "ready" },
    copilotPlan: {
      enabled: storeState.copilotEnabled,
      accountStatus: storeState.copilotStatus,
      refreshStatus: storeState.refreshPlanStatus,
    },
    sidebarCounts: {
      count: (key: string) => storeState.counts[key],
      refresh: storeState.refresh,
      clear: storeState.clear,
    },
  }),
}));

vi.mock("../store/RuntimeStatusProvider.js", () => ({
  useRuntimeStatus: () => ({
    appSettings: {
      sidebarCollapsed: storeState.collapsed,
      showAgentName: true,
      setSidebarCollapsed: vi.fn(),
      panelTheme: "system",
      panelAccent: "blue",
      setPanelTheme: vi.fn(() => Promise.resolve()),
    },
  }),
}));

vi.mock("../components/modals/AuthModal.js", () => ({
  AuthModal: () => null,
}));

vi.mock("../lib/user-manager.js", () => ({
  getUserInitial: () => "U",
}));

beforeEach(() => {
  storeState.currentUser = null;
  storeState.shops = [];
  storeState.counts = {};
  storeState.refresh.mockClear();
  storeState.collapsed = false;
  storeState.language = "zh";
  storeState.copilotEnabled = null;
  storeState.copilotStatus = null;
  storeState.refreshPlanStatus.mockClear();
  storeState.changelogUnseen = 0;
  // jsdom has no matchMedia; the shell reads the colour scheme (theme) and the viewport width.
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: false,
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
});

describe("Layout branding", () => {
  it("keeps the localized product name even when a legacy agent-name preference is enabled", () => {
    const LegacyLayout = Layout as unknown as React.ComponentType<{
      currentPath: string;
      onNavigate: (path: string) => void;
      workspaceTabs: Array<{ id: string; label: string }>;
      activeTabId: string;
      onActivateTab: (id: string) => void;
      onCloseTab: (id: string) => void;
      onReorderTab: (id: string, index: number) => void;
      onAuthSuccess: (path: string) => void;
      showWorkspaceTabs: boolean;
      agentName?: string;
      children: React.ReactNode;
    }>;
    render(
      React.createElement(LegacyLayout, {
        currentPath: "/",
        onNavigate: () => {},
        workspaceTabs: [{ id: "chat", label: "Chat" }],
        activeTabId: "chat",
        onActivateTab: () => {},
        onCloseTab: () => {},
        onReorderTab: () => {},
        onAuthSuccess: () => {},
        showWorkspaceTabs: true,
        agentName: "Customer Named Agent",
        children: <div>content</div>,
      }),
    );

    expect(screen.getByText("TK Copilot")).toBeTruthy();
    expect(screen.queryByText("Customer Named Agent")).toBeNull();
    expect(document.querySelector<HTMLImageElement>(".sidebar-brand-logo")?.getAttribute("src")).toBe(
      "/brand-mark.svg",
    );
  });

  it("renders V3 light/dark wordmarks and collapsed marks on the web host without affecting Desktop", () => {
    const previousHost = getHost();
    installHost({ ...previousHost, kind: "web" });
    try {
      const renderBrand = () =>
        render(
          <Layout
            currentPath="/"
            onNavigate={() => {}}
            workspaceTabs={[]}
            activeTabId=""
            onActivateTab={() => {}}
            onCloseTab={() => {}}
            onReorderTab={() => {}}
            onAuthSuccess={() => {}}
            showWorkspaceTabs={false}
          >
            <div>content</div>
          </Layout>,
        );

      renderBrand();
      expect(document.querySelector(".sidebar-brand-text")).toBeNull();
      expect(
        document.querySelector<HTMLImageElement>(".sidebar-brand-wordmark .sidebar-brand-img-light")
          ?.getAttribute("src"),
      ).toContain("tkjiang-wordmark-light");
      expect(
        document.querySelector<HTMLImageElement>(".sidebar-brand-wordmark .sidebar-brand-img-dark")
          ?.getAttribute("src"),
      ).toContain("tkjiang-wordmark-dark");
      cleanup();

      storeState.language = "en";
      renderBrand();
      expect(
        document.querySelector<HTMLImageElement>(".sidebar-brand-wordmark .sidebar-brand-img-light")
          ?.getAttribute("src"),
      ).toContain("tk-copilot-wordmark-light");
      expect(
        document.querySelector<HTMLImageElement>(".sidebar-brand-wordmark .sidebar-brand-img-dark")
          ?.getAttribute("src"),
      ).toContain("tk-copilot-wordmark-dark");
      cleanup();

      storeState.collapsed = true;
      renderBrand();
      expect(document.querySelector(".sidebar-brand-wordmark")).toBeNull();
      expect(
        document.querySelectorAll(".sidebar-brand-mark img").length,
      ).toBe(2);
    } finally {
      installHost(previousHost);
    }
  });
});

describe("Layout sidebar placement (ADR-140)", () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  function renderShell(currentPath: string, onNavigate = vi.fn()) {
    render(
      <Layout
        currentPath={currentPath}
        onNavigate={onNavigate}
        workspaceTabs={[]}
        activeTabId=""
        onActivateTab={() => {}}
        onCloseTab={() => {}}
        onReorderTab={() => {}}
        onAuthSuccess={() => {}}
        showWorkspaceTabs={false}
      >
        <div>Page content</div>
      </Layout>,
    );
    return {
      main: screen.getByRole("navigation", { name: "nav.mainNavigation" }),
      pinned: screen.getByRole("navigation", { name: "nav.pinnedNavigation" }),
      onNavigate,
    };
  }

  it("shows the main list and the pinned entries as two navigation landmarks", () => {
    const { main, pinned } = renderShell("/");
    expect(within(main).getByRole("link", { name: "nav.chat" })).toBeTruthy();
    expect(within(main).queryByRole("link", { name: "nav.shops" })).toBeNull();
    expect(within(pinned).getByRole("link", { name: "nav.shops" })).toBeTruthy();
    expect(within(pinned).getByRole("button", { name: "nav.group.account" })).toBeTruthy();
    expect(within(main).queryByRole("button", { name: "nav.group.account" })).toBeNull();
  });

  it("opens the account flyout on its pages, then the entries that are not pages, and drops the old control row", () => {
    const { pinned, onNavigate } = renderShell("/");
    expect(document.querySelector(".sidebar-bottom-actions")).toBeNull();

    fireEvent.click(within(pinned).getByRole("button", { name: "nav.group.account" }));
    const flyout = screen.getByRole("navigation", { name: "nav.secondaryNavigation" });
    const stops = Array.from(flyout.querySelectorAll<HTMLElement>("[data-tk-nav-child]")).map(
      (node) => node.getAttribute("href") ?? node.textContent,
    );
    expect(stops).toEqual([
      "/account/settings",
      "/account/profile",
      // Language and theme show their current value; help is an address; no setup guide without a
      // sign-in; "open in browser" because the default host here is Desktop.
      "nav.accountMenu.language中文",
      "common.themeControltheme.system",
      EXTERNAL_LINKS.homepage,
      "common.openInBrowser",
    ]);
    expect(within(flyout).getByRole("separator")).toBeTruthy();

    fireEvent.click(within(flyout).getByRole("link", { name: "nav.account" }));
    expect(onNavigate).toHaveBeenCalledWith("/account/profile");
  });

  describe("web changelog entry (ADR-182)", () => {
    const desktop = getHost();
    afterEach(() => installHost(desktop));

    function openAccountFlyout() {
      installHost({ ...desktop, kind: "web" });
      storeState.currentUser = { userId: "u1", isOwner: true, permissionScopes: [] };
      const shell = renderShell("/");
      fireEvent.click(within(shell.pinned).getByRole("button", { name: /^nav\.group\.account/ }));
      return { ...shell, flyout: screen.getByRole("navigation", { name: "nav.secondaryNavigation" }) };
    }

    it("puts the changelog right under help, with the unread count, and marks the account row", () => {
      storeState.changelogUnseen = 3;
      const { pinned, flyout } = openAccountFlyout();
      const stops = Array.from(flyout.querySelectorAll<HTMLElement>("[data-tk-nav-child]")).map(
        (node) => node.getAttribute("href") ?? node.textContent,
      );
      expect(stops.indexOf("/account/changelog")).toBe(stops.indexOf(EXTERNAL_LINKS.homepage) + 1);
      const entry = within(flyout).getByRole("link", { name: "nav.accountMenu.changelog, changelog.unreadLabel" });
      expect(entry.querySelector(".tk-v1-count-pill")?.textContent).toBe("3");
      // The menu is closed most of the time, so the same count rides on the account row.
      fireEvent.keyDown(document.body, { key: "Escape" });
      const row = within(pinned).getByRole("button", { name: /^nav\.group\.account/ });
      expect(row.querySelector(".tk-v1-count-pill")?.textContent).toBe("3");
    });

    it("shows no count once everything is seen, and opens the page when picked", () => {
      const { flyout, onNavigate } = openAccountFlyout();
      const entry = within(flyout).getByRole("link", { name: "nav.accountMenu.changelog" });
      expect(entry.querySelector(".tk-v1-count-pill")).toBeNull();
      fireEvent.click(entry);
      expect(onNavigate).toHaveBeenCalledWith("/account/changelog");
    });
  });

  it("names the page open inside the account group on its row", () => {
    const { pinned } = renderShell("/account/profile");
    expect(within(pinned).getByRole("button", { name: "nav.group.account · nav.account" })).toBeTruthy();
  });
});

describe("Layout sidebar counts", () => {
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  function renderShell() {
    render(
      <Layout
        currentPath="/"
        onNavigate={() => {}}
        workspaceTabs={[]}
        activeTabId=""
        onActivateTab={() => {}}
        onCloseTab={() => {}}
        onReorderTab={() => {}}
        onAuthSuccess={() => {}}
        showWorkspaceTabs={false}
      >
        <div>Page content</div>
      </Layout>,
    );
  }

  it("shows the counts that were read and the shops that need attention, each said in words", () => {
    storeState.currentUser = { userId: "u1", isOwner: true, permissionScopes: [] };
    storeState.counts = { csConversations: 5 };
    storeState.shops = [
      { authStatus: "TOKEN_EXPIRED", refreshTokenExpiresAt: null },
      { authStatus: "AUTHORIZED", refreshTokenExpiresAt: null },
    ];
    renderShell();

    const inbox = screen.getByRole("link", { name: "nav.inbox, nav.countToHandle" });
    expect(inbox.querySelector(".tk-v1-count-pill")?.textContent).toBe("5");
    const shops = screen.getByRole("link", { name: "nav.shops, nav.countNeedsCheck" });
    expect(shops.querySelector(".tk-v1-count-pill-warning")?.textContent).toBe("1");
  });

  it("shows no pill for a count that could not be read", () => {
    storeState.currentUser = { userId: "u1", isOwner: true, permissionScopes: [] };
    renderShell();
    expect(screen.getByRole("link", { name: "nav.inbox" }).querySelector(".tk-v1-count-pill")).toBeNull();
  });

  it("reads the counts of the entries the viewer sees once signed in, and none while signed out", () => {
    renderShell();
    vi.useFakeTimers();
    expect(storeState.refresh).not.toHaveBeenCalled();
    cleanup();

    storeState.currentUser = { userId: "u1", isOwner: true, permissionScopes: [] };
    renderShell();
    vi.advanceTimersByTime(600);
    expect(storeState.refresh).toHaveBeenCalledTimes(1);
    expect(storeState.refresh).toHaveBeenCalledWith(["csConversations"]);
  });
});

describe("Layout workspace tabs", () => {
  it("renders the tab strip between stacked banners and the page", () => {
    const { container } = render(
      <Layout
        currentPath="/"
        onNavigate={() => {}}
        workspaceTabs={[{ id: "chat", label: "Chat" }]}
        activeTabId="chat"
        onActivateTab={() => {}}
        onCloseTab={() => {}}
        onReorderTab={() => {}}
        onAuthSuccess={() => {}}
        showWorkspaceTabs
      >
        <div data-testid="page-content">Page content</div>
      </Layout>,
    );

    const banners = screen.getAllByRole("status");
    const tablist = screen.getByRole("tablist", { name: "workspace.tabs" });
    const page = screen.getByTestId("page-content");
    expect(banners).toHaveLength(2);
    expect(container.contains(tablist)).toBe(true);
    expect(banners[1]!.compareDocumentPosition(tablist) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(tablist.compareDocumentPosition(page) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});

describe("Layout on a narrow screen", () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  function renderShell(narrow: boolean, onNavigate = vi.fn()) {
    vi.stubGlobal("matchMedia", (query: string) => ({
      matches: narrow,
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    }));
    const view = render(
      <Layout
        currentPath="/commerce/shops"
        onNavigate={onNavigate}
        workspaceTabs={[{ id: "shops", label: "Shops" }]}
        activeTabId="shops"
        onActivateTab={() => {}}
        onCloseTab={() => {}}
        onReorderTab={() => {}}
        onAuthSuccess={() => {}}
        showWorkspaceTabs
      >
        <div>Page content</div>
      </Layout>,
    );
    const sidebar = view.container.querySelector<HTMLElement>("#shell-sidebar")!;
    return { ...view, sidebar, onNavigate };
  }

  it("keeps the sidebar beside the page on a wide screen, with no top bar", () => {
    const { sidebar, container } = renderShell(false);
    expect(sidebar.classList.contains("sidebar-drawer")).toBe(false);
    expect(sidebar.hasAttribute("inert")).toBe(false);
    expect(container.querySelector(".shell-topbar")).toBeNull();
  });

  it("turns the sidebar into a drawer opened from a top bar that names the page", () => {
    const { sidebar, container, onNavigate } = renderShell(true);
    // Closed: off screen and out of reach of the keyboard.
    expect(sidebar.classList.contains("sidebar-drawer")).toBe(true);
    expect(sidebar.classList.contains("is-open")).toBe(false);
    expect(sidebar.hasAttribute("inert")).toBe(true);
    expect(container.querySelector(".shell-topbar")!.textContent).toContain("nav.shops");

    const menu = screen.getByRole("button", { name: "nav.mainNavigation" });
    expect(menu.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(menu);
    expect(sidebar.classList.contains("is-open")).toBe(true);
    expect(sidebar.hasAttribute("inert")).toBe(false);
    expect(menu.getAttribute("aria-expanded")).toBe("true");

    // Choosing a page closes the drawer.
    fireEvent.click(screen.getByRole("link", { name: "nav.chat" }));
    expect(onNavigate).toHaveBeenCalledWith("/");
    expect(sidebar.classList.contains("is-open")).toBe(false);

    // So do the backdrop and Escape.
    fireEvent.click(menu);
    fireEvent.click(screen.getByRole("button", { name: "common.close" }));
    expect(sidebar.classList.contains("is-open")).toBe(false);
    fireEvent.click(menu);
    fireEvent.keyDown(document, { key: "Escape" });
    expect(sidebar.classList.contains("is-open")).toBe(false);
  });
});

describe("Layout credit plans (ADR-136)", () => {
  const owner = { userId: "u1", isOwner: true, permissionScopes: [] as string[] };

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  function status(used: number, allowance: number, planId = "COPILOT_L3") {
    return {
      enabled: true,
      plan: { planId },
      credits: {
        allowanceCredits: allowance,
        usedCredits: used,
        remainingCredits: allowance - used,
      },
    };
  }

  function renderShell(currentPath = "/", onNavigate = vi.fn()) {
    render(
      <Layout
        currentPath={currentPath}
        onNavigate={onNavigate}
        workspaceTabs={[]}
        activeTabId=""
        onActivateTab={() => {}}
        onCloseTab={() => {}}
        onReorderTab={() => {}}
        onAuthSuccess={() => {}}
        showWorkspaceTabs={false}
      >
        <div>Page content</div>
      </Layout>,
    );
    return { onNavigate };
  }

  function useCreditPlans(used: number, allowance: number) {
    storeState.currentUser = owner;
    storeState.copilotEnabled = true;
    storeState.copilotStatus = status(used, allowance);
  }

  it("names the billing entry Billing while credit plans are off or not known yet", () => {
    storeState.currentUser = owner;
    renderShell();
    expect(screen.getByRole("link", { name: "nav.billing" })).toBeTruthy();
    cleanup();

    storeState.copilotEnabled = false;
    storeState.copilotStatus = { ...status(0, 100), enabled: false };
    renderShell();
    expect(screen.getByRole("link", { name: "nav.billing" })).toBeTruthy();
    expect(screen.queryByRole("link", { name: /^copilotPlan.credits.title/ })).toBeNull();
  });

  it("names the billing entry Plan and credits while credit plans are on", () => {
    useCreditPlans(100, 1000);
    renderShell();
    expect(screen.getByRole("link", { name: "copilotPlan.title" })).toBeTruthy();
    expect(screen.queryByRole("link", { name: "nav.billing" })).toBeNull();
  });

  it("reads the plan status once when the switch is not known, and not when it is", () => {
    storeState.currentUser = owner;
    renderShell();
    expect(storeState.refreshPlanStatus).toHaveBeenCalledTimes(1);
    cleanup();
    storeState.refreshPlanStatus.mockClear();

    useCreditPlans(100, 1000);
    renderShell();
    expect(storeState.refreshPlanStatus).not.toHaveBeenCalled();
  });

  it("shows the month's credits above the pinned entries with the plan, a meter and the used share", () => {
    useCreditPlans(2640, 4000);
    renderShell();

    const card = document.querySelector<HTMLElement>(".sidebar-credits")!;
    expect(card.getAttribute("href")).toBe("/account/billing");
    expect(card.textContent).toContain("copilotPlan.credits.title");
    expect(card.textContent).toContain("copilotPlan.plans.COPILOT_L3");
    expect(card.textContent).toContain("copilotPlan.sidebar.usedOfAllowance");
    expect(card.querySelector('[role="meter"]')).toBeTruthy();
    const pinned = screen.getByRole("navigation", { name: "nav.pinnedNavigation" });
    expect(card.compareDocumentPosition(pinned) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    const main = screen.getByRole("navigation", { name: "nav.mainNavigation" });
    expect(main.contains(card)).toBe(false);
    expect(card.className).not.toMatch(/usage-card-(warning|danger)/);
  });

  it("names an Enterprise trial with its days left", () => {
    useCreditPlans(0, 100);
    const base = status(0, 100, "COPILOT_ENTERPRISE_TRIAL");
    storeState.copilotStatus = {
      ...base,
      plan: { ...base.plan, validUntil: new Date(Date.now() + 3 * 86_400_000).toISOString() },
    };
    renderShell();

    const card = document.querySelector<HTMLElement>(".sidebar-credits")!;
    expect(card.textContent).toContain("copilotPlan.sidebar.trialValue");
  });

  it("normalizes legacy FREE planId to copilotPlan.plans.COPILOT_FREE", () => {
    useCreditPlans(0, 1000);
    const freeStatus = status(0, 1000);
    storeState.copilotStatus = {
      ...freeStatus,
      plan: { ...freeStatus.plan, planId: "FREE" },
    };
    renderShell();

    const card = document.querySelector<HTMLElement>(".sidebar-credits")!;
    expect(card.textContent).toContain("copilotPlan.plans.COPILOT_FREE");
    expect(card.textContent).not.toContain("copilotPlan.plans.FREE");
  });

  it("opens the plan page when the card is clicked", () => {
    useCreditPlans(2640, 4000);
    const { onNavigate } = renderShell();
    fireEvent.click(document.querySelector(".sidebar-credits")!);
    expect(onNavigate).toHaveBeenCalledWith("/account/billing");
  });

  it("takes the warning tone when credits are low and the danger tone when they are used up", () => {
    useCreditPlans(3700, 4000);
    renderShell();
    expect(document.querySelector(".tk-v1-usage-card-warning")).toBeTruthy();
    expect(document.querySelector(".tk-v1-meter-warning")).toBeTruthy();
    cleanup();

    useCreditPlans(4000, 4000);
    renderShell();
    expect(document.querySelector(".tk-v1-usage-card-danger")).toBeTruthy();
    expect(document.querySelector(".tk-v1-meter-danger")).toBeTruthy();
  });

  it("shrinks to the meter alone in the collapsed sidebar, named by the same numbers", () => {
    useCreditPlans(2640, 4000);
    storeState.collapsed = true;
    renderShell();

    const card = document.querySelector<HTMLElement>(".sidebar-credits")!;
    expect(card.classList.contains("tk-v1-usage-card-compact")).toBe(true);
    expect(card.querySelector(".tk-v1-usage-card-head")).toBeNull();
    expect(card.querySelector(".tk-v1-usage-card-detail")).toBeNull();
    expect(card.querySelector('[role="meter"]')).toBeTruthy();
    const label = card.getAttribute("aria-label")!;
    expect(label).toContain("copilotPlan.plans.COPILOT_L3");
    expect(label).toBe(tooltipTextOf(card));
  });

  it("shows no card without credit plans, without credits, or without the billing entry", () => {
    storeState.currentUser = owner;
    storeState.copilotEnabled = false;
    storeState.copilotStatus = { ...status(10, 100), enabled: false };
    renderShell();
    expect(document.querySelector(".sidebar-credits")).toBeNull();
    cleanup();

    storeState.copilotEnabled = true;
    storeState.copilotStatus = null;
    renderShell();
    expect(document.querySelector(".sidebar-credits")).toBeNull();
    cleanup();

    // A member whose role has no billing scope has no billing entry and so no card.
    storeState.currentUser = { userId: "u2", isOwner: false, permissionScopes: ["CHAT"] };
    storeState.copilotStatus = status(10, 100);
    renderShell();
    expect(screen.queryByRole("link", { name: "copilotPlan.title" })).toBeNull();
    expect(document.querySelector(".sidebar-credits")).toBeNull();
    expect(storeState.refreshPlanStatus).not.toHaveBeenCalled();
  });
});

describe("Layout sidebar group disclosure", () => {
  const STORAGE_KEY = "tkc.panel.sidebar.collapsedGroups.guest";

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    window.localStorage.clear();
  });

  function renderShell(currentPath = "/") {
    render(
      <Layout
        currentPath={currentPath}
        onNavigate={() => {}}
        workspaceTabs={[]}
        activeTabId=""
        onActivateTab={() => {}}
        onCloseTab={() => {}}
        onReorderTab={() => {}}
        onAuthSuccess={() => {}}
        showWorkspaceTabs={false}
      >
        <div>Page content</div>
      </Layout>,
    );
    return screen.getByRole("navigation", { name: "nav.mainNavigation" });
  }

  it("starts with every group expanded when nothing is remembered", () => {
    const main = renderShell();
    expect(within(main).getByRole("button", { name: "nav.group.ops" }).getAttribute("aria-expanded")).toBe("true");
    expect(within(main).getByRole("link", { name: "nav.orders" })).toBeTruthy();
  });

  it("remembers the groups the person collapsed, and restores them after a reload", () => {
    let main = renderShell();
    fireEvent.click(within(main).getByRole("button", { name: "nav.group.ops" }));
    expect(JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "null")).toEqual(["nav-group:nav.group.ops"]);
    cleanup();

    main = renderShell();
    expect(within(main).getByRole("button", { name: "nav.group.ops" }).getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(within(main).getByRole("button", { name: "nav.group.ops" }));
    expect(JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "null")).toEqual([]);
  });

  it("expands the group holding the open page even when it was remembered as collapsed", () => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(["nav-group:nav.group.ops"]));
    const main = renderShell("/ops/ads");
    expect(within(main).getByRole("button", { name: "nav.group.ops" }).getAttribute("aria-expanded")).toBe("true");
    expect(JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "null")).toEqual([]);
  });

  it("keeps working with the default when storage throws", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    const main = renderShell();
    const group = within(main).getByRole("button", { name: "nav.group.ops" });
    expect(group.getAttribute("aria-expanded")).toBe("true");
    fireEvent.click(group);
    expect(group.getAttribute("aria-expanded")).toBe("false");
  });
});
