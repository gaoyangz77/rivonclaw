import { describe, expect, it } from "vitest";
import { GQL } from "@rivonclaw/core";
import {
  ROUTES,
  resolveLandingPath,
  FALLBACK_LANDING_PATH,
  isRouteAvailableOnHost,
  isRoutableOnHost,
} from "./routes.js";
import { HOST_CAPABILITIES } from "./host/host-adapter.js";
import { getHost, installHost } from "./host/index.js";
import type { HostAdapter, HostCapability } from "./host/index.js";
import { canSeeRoute } from "./lib/permission-scope.js";
import i18n from "./i18n/index.js";
import { buildSidebarNavigationItems, selectSidebarRoutes } from "./layout/sidebar-navigation.js";

describe("commerce navigation", () => {
  it("puts Campaign and Team on the first Affiliate row, then the two workbenches", () => {
    const affiliateChildren = ROUTES.filter(
      (route) => route.parentPath === "/commerce/affiliate",
    ).map((route) => route.path);

    expect(affiliateChildren).toEqual([
      "/commerce/affiliate/campaigns",
      "/commerce/affiliate/team",
      "/commerce/affiliate/attention",
      "/commerce/affiliate/manual-workbench",
      "/commerce/affiliate/creators",
      "/commerce/affiliate/history",
      "/commerce/affiliate/analytics",
      "/commerce/affiliate/intelligence",
    ]);
  });
});

describe("product knowledge navigation", () => {
  it("is one first-level commerce entry that Affiliate and Customer Service members both see", () => {
    const entries = ROUTES.filter(
      (route) =>
        route.component === ROUTES.find((r) => r.path === "/commerce/product-knowledge")?.component,
    );
    expect(entries.map((route) => route.path)).toEqual(["/commerce/product-knowledge"]);
    const [entry] = entries;
    expect(entry.parentPath).toBeUndefined();
    expect(entry.navGroupOnly).toBeUndefined();

    for (const scope of [
      GQL.PermissionScope.Affiliate,
      GQL.PermissionScope.AffiliateBusinessDeveloper,
      GQL.PermissionScope.CustomerService,
    ]) {
      expect(canSeeRoute(entry, { isOwner: false, permissionScopes: [scope] })).toBe(true);
    }
    expect(
      canSeeRoute(entry, {
        isOwner: false,
        permissionScopes: [GQL.PermissionScope.ShopManagement],
      }),
    ).toBe(false);
  });
});

describe("runtime navigation (ADR-140, supersedes the 2026-08-31 flat first level)", () => {
  const routeByPath = new Map(ROUTES.map((route) => [route.path, route]));
  const groupOf = (path: string) => routeByPath.get(path)?.navGroupKey;

  it("groups the three business pages under Operations", () => {
    for (const path of ["/commerce/shop-analytics", "/commerce/ads", "/commerce/inventory"]) {
      expect(groupOf(path), path).toBe("nav.group.operations");
    }
  });

  it("groups configuration under AI configuration, skills and plugins included, and retires nav.extras", () => {
    for (const path of [
      "/commerce/product-knowledge",
      "/connections/channels",
      "/automation/crons",
      "/automation/skills",
      "/connections/extensions",
    ]) {
      expect(groupOf(path), path).toBe("nav.group.aiConfig");
    }
    expect(ROUTES.some((route) => route.navGroupKey === "nav.extras")).toBe(false);
  });

  it("groups billing, usage, settings and profile under Account", () => {
    for (const path of [
      "/account/billing",
      "/account/usage",
      "/account/settings",
      "/account/profile",
    ]) {
      expect(groupOf(path), path).toBe("nav.group.account");
    }
  });

  it("keeps Account's icon off the registry so Layout renders the signed-in avatar", () => {
    const accountGroup = ROUTES.filter((route) => route.navGroupKey === "nav.group.account");
    expect(accountGroup.some((route) => route.navGroupIcon)).toBe(false);
  });

  it("leaves Chat and Shops as first-level leaves", () => {
    for (const path of ["/", "/commerce/shops"]) {
      expect(groupOf(path), path).toBeUndefined();
      expect(routeByPath.get(path)?.parentPath, path).toBeUndefined();
    }
  });
});

describe("sidebar first level (ADR-140)", () => {
  const t = i18n.getFixedT("zh");

  function sidebarFor(user: { isOwner: boolean; permissionScopes: GQL.PermissionScope[] }) {
    // The same visibility rule Layout applies to the registry.
    const routes = selectSidebarRoutes(
      ROUTES,
      (route) =>
        Boolean(route.navLabelKey) &&
        !route.navHidden &&
        (!route.navAuthOnly || !!user) &&
        isRouteAvailableOnHost(route) &&
        canSeeRoute(route, user),
    );
    return buildSidebarNavigationItems(routes, { translate: (key) => t(key) });
  }

  const owner = { isOwner: true, permissionScopes: [] };

  function withWebHost<T>(run: () => T): T {
    const desktop = getHost();
    installHost({
      ...desktop,
      kind: "web",
      capabilities: new Set<HostCapability>(["backendChat", "backendChannels", "backendScheduledTasks"]),
    } as HostAdapter);
    try {
      return run();
    } finally {
      installHost(desktop);
    }
  }

  it("gives an owner on the web host seven entries in product order", () => {
    const items = withWebHost(() => sidebarFor(owner));
    expect(items.map((item) => [item.id, item.label])).toEqual([
      ["/", "对话"],
      ["/commerce/customer-service", "客服"],
      ["/commerce/affiliate", "达人联盟"],
      ["nav-group:nav.group.operations", "经营"],
      ["nav-group:nav.group.aiConfig", "AI 配置"],
      ["/commerce/shops", "店铺"],
      ["nav-group:nav.group.account", "账号"],
    ]);
    expect(items.find((item) => item.id.endsWith("aiConfig"))!.children!.map((c) => c.id)).toEqual([
      "/commerce/product-knowledge",
      "/connections/channels",
      "/automation/crons",
    ]);
    expect(items.find((item) => item.id.endsWith("account"))!.children!.map((c) => c.id)).toEqual([
      "/account/billing",
      "/account/settings",
      "/account/profile",
    ]);
  });

  it("gives an owner on Desktop the same seven entries, with skills, plugins and usage inside the groups", () => {
    const items = sidebarFor(owner);
    expect(items.map((item) => item.id)).toEqual([
      "/",
      "/commerce/customer-service",
      "/commerce/affiliate",
      "nav-group:nav.group.operations",
      "nav-group:nav.group.aiConfig",
      "/commerce/shops",
      "nav-group:nav.group.account",
    ]);
    expect(items.find((item) => item.id.endsWith("operations"))!.children!.map((c) => c.id)).toEqual([
      "/commerce/shop-analytics",
      "/commerce/ads",
      "/commerce/inventory",
    ]);
    expect(items.find((item) => item.id.endsWith("aiConfig"))!.children!.map((c) => c.id)).toEqual([
      "/commerce/product-knowledge",
      "/connections/channels",
      "/automation/crons",
      "/automation/skills",
      "/connections/extensions",
    ]);
    expect(items.find((item) => item.id.endsWith("account"))!.children!.map((c) => c.id)).toEqual([
      "/account/billing",
      "/account/usage",
      "/account/settings",
      "/account/profile",
    ]);
  });

  it("shows a business developer the Affiliate group plus the groups the base pages fill", () => {
    const items = sidebarFor({
      isOwner: false,
      permissionScopes: [GQL.PermissionScope.AffiliateBusinessDeveloper],
    });
    expect(items.map((item) => item.id)).toEqual([
      "/commerce/affiliate",
      "nav-group:nav.group.aiConfig",
      "nav-group:nav.group.account",
    ]);
    // No Customer Service, Operations or Shops: job separation needs no group-level rule.
    expect(items[0]!.children!.map((c) => c.id)).toEqual([
      "/commerce/affiliate/campaigns",
      "/commerce/affiliate/attention",
      "/commerce/affiliate/manual-workbench",
      "/commerce/affiliate/creators",
      "/commerce/affiliate/history",
      "/commerce/affiliate/analytics",
    ]);
  });
});

describe("Customer Service rules route (ADR-139)", () => {
  const route = ROUTES.find((entry) => entry.path === "/commerce/customer-service/rules")!;

  it("is the last child of the Customer Service group, behind sign-in and on every host", () => {
    expect(route).toMatchObject({
      pageKey: "ecommerce-customer-service-rules",
      navLabelKey: "nav.customerServiceRules",
      parentPath: "/commerce/customer-service",
      authRequired: true,
      requires: [],
    });
    expect(route.requiresOneOf).toBeUndefined();
    const children = ROUTES.filter((entry) => entry.parentPath === "/commerce/customer-service");
    expect(children[children.length - 1]).toBe(route);
  });

  it("is reachable on the web host as well as on Desktop", () => {
    expect(isRoutableOnHost(route.path)).toBe(true);
    const desktop = getHost();
    installHost({
      ...desktop,
      kind: "web",
      capabilities: new Set<HostCapability>(["backendChat"]),
    } as HostAdapter);
    try {
      expect(isRoutableOnHost(route.path)).toBe(true);
    } finally {
      installHost(desktop);
    }
  });

  it("is shown to people who manage shops, not to a Customer-Service-only member", () => {
    expect(
      canSeeRoute(route, { isOwner: false, permissionScopes: [GQL.PermissionScope.ShopManagement] }),
    ).toBe(true);
    expect(canSeeRoute(route, { isOwner: true, permissionScopes: [] })).toBe(true);
    for (const scope of [
      GQL.PermissionScope.CustomerService,
      GQL.PermissionScope.Affiliate,
      GQL.PermissionScope.AffiliateBusinessDeveloper,
    ]) {
      expect(canSeeRoute(route, { isOwner: false, permissionScopes: [scope] }), scope).toBe(false);
    }
  });
});

describe("design-system review route", () => {
  it("resolves directly without entering product navigation", () => {
    const route = ROUTES.find((entry) => entry.path === "/design-system");

    expect(route).toMatchObject({
      pageKey: "design-system",
      navHidden: true,
    });
    expect(route?.navLabelKey).toBeUndefined();
  });
});

describe("permission-scope navigation", () => {
  it("gives an AFFILIATE-only member the Affiliate group plus the base pages", () => {
    const supervisor = { isOwner: false, permissionScopes: [GQL.PermissionScope.Affiliate] };
    const visible = ROUTES.filter(
      (route) => route.navLabelKey && !route.navHidden && canSeeRoute(route, supervisor),
    ).map((route) => route.path);

    expect(visible).toEqual([
      "/commerce/affiliate",
      "/commerce/affiliate/campaigns",
      "/commerce/affiliate/team",
      "/commerce/affiliate/attention",
      "/commerce/affiliate/manual-workbench",
      "/commerce/affiliate/creators",
      "/commerce/affiliate/history",
      "/commerce/affiliate/analytics",
      "/commerce/affiliate/intelligence",
      "/commerce/product-knowledge",
      "/connections/channels",
      "/automation/crons",
      "/automation/skills",
      "/connections/extensions",
      "/account/usage",
      "/account/settings",
      "/account/profile",
    ]);
  });

  it("gives a business developer only the BD workspace pages plus the base pages", () => {
    const bd = {
      isOwner: false,
      permissionScopes: [GQL.PermissionScope.AffiliateBusinessDeveloper],
    };
    const navEligible = (route: (typeof ROUTES)[number]) =>
      Boolean(route.navLabelKey) && !route.navHidden;
    const permitted = ROUTES.filter((route) => navEligible(route) && canSeeRoute(route, bd)).map(
      (route) => route.path,
    );
    const affiliateWorkspace = [
      // Creator-list Campaigns (ADR-118): the page narrows itself to that strategy for a BD.
      "/commerce/affiliate/campaigns",
      "/commerce/affiliate/attention",
      "/commerce/affiliate/manual-workbench",
      "/commerce/affiliate/creators",
      "/commerce/affiliate/history",
      "/commerce/affiliate/analytics",
      "/commerce/product-knowledge",
    ];
    const basePages = [
      "/connections/channels",
      "/automation/crons",
      "/automation/skills",
      "/connections/extensions",
      "/account/usage",
      "/account/settings",
      "/account/profile",
    ];

    // The Overview page itself stays reserved for full Affiliate control...
    expect(permitted).toEqual([...affiliateWorkspace, ...basePages]);
    // ...but its sidebar group still opens, since it holds the workspace pages.
    expect(
      selectSidebarRoutes(ROUTES, (route) => navEligible(route) && canSeeRoute(route, bd)).map(
        (route) => route.path,
      ),
    ).toEqual(["/commerce/affiliate", ...affiliateWorkspace, ...basePages]);
  });

  it("gives a team lead the four BD workbench pages and no supervision, analytics or product knowledge", () => {
    const lead = { isOwner: false, permissionScopes: [GQL.PermissionScope.AffiliateTeamLead] };
    const permitted = ROUTES.filter(
      (route) => route.navLabelKey && !route.navHidden && canSeeRoute(route, lead),
    ).map((route) => route.path);

    expect(permitted.filter((path) => path.startsWith("/commerce/"))).toEqual([
      "/commerce/affiliate/attention",
      "/commerce/affiliate/manual-workbench",
      "/commerce/affiliate/creators",
      "/commerce/affiliate/history",
    ]);
    // The Affiliate group opens for them, as it does for a BD, though its own overview page does not.
    expect(
      selectSidebarRoutes(
        ROUTES,
        (route) => Boolean(route.navLabelKey) && !route.navHidden && canSeeRoute(route, lead),
      )
        .map((route) => route.path)
        .filter((path) => path.startsWith("/commerce/")),
    ).toEqual([
      "/commerce/affiliate",
      ...permitted.filter((path) => path.startsWith("/commerce/")),
    ]);
  });

  it("gives a region admin the four pages plus Campaigns; the gate decides by permission", () => {
    const admin = { isOwner: false, permissionScopes: [GQL.PermissionScope.AffiliateRegionAdmin] };
    const permitted = ROUTES.filter(
      (route) => route.navLabelKey && !route.navHidden && canSeeRoute(route, admin),
    ).map((route) => route.path);

    expect(permitted.filter((path) => path.startsWith("/commerce/"))).toEqual([
      "/commerce/affiliate/campaigns",
      "/commerce/affiliate/attention",
      "/commerce/affiliate/manual-workbench",
      "/commerce/affiliate/creators",
      "/commerce/affiliate/history",
    ]);
  });

  it("gives a login holding both staff scopes the union of their pages", () => {
    const both = {
      isOwner: false,
      permissionScopes: [
        GQL.PermissionScope.AffiliateTeamLead,
        GQL.PermissionScope.AffiliateRegionAdmin,
      ],
    };
    const permitted = ROUTES.filter(
      (route) => route.navLabelKey && !route.navHidden && canSeeRoute(route, both),
    ).map((route) => route.path);

    expect(permitted.filter((path) => path.startsWith("/commerce/"))).toEqual([
      "/commerce/affiliate/campaigns",
      "/commerce/affiliate/attention",
      "/commerce/affiliate/manual-workbench",
      "/commerce/affiliate/creators",
      "/commerce/affiliate/history",
    ]);
  });

  it("keeps staff scopes out of every supervision route", () => {
    const staff = {
      isOwner: false,
      permissionScopes: [
        GQL.PermissionScope.AffiliateTeamLead,
        GQL.PermissionScope.AffiliateRegionAdmin,
      ],
    };
    for (const path of [
      "/commerce/affiliate",
      "/commerce/affiliate/team",
      "/commerce/affiliate/analytics",
      "/commerce/affiliate/intelligence",
      "/commerce/product-knowledge",
    ]) {
      expect(canSeeRoute(ROUTES.find((route) => route.path === path)!, staff), path).toBe(false);
    }
  });

  it("keeps Campaigns away from a team lead and offers them to a region admin and a BD (ADR-118)", () => {
    const campaigns = ROUTES.find((route) => route.path === "/commerce/affiliate/campaigns")!;
    const login = (...permissionScopes: GQL.PermissionScope[]) => ({
      isOwner: false,
      permissionScopes,
    });
    expect(canSeeRoute(campaigns, login(GQL.PermissionScope.AffiliateTeamLead))).toBe(false);
    expect(canSeeRoute(campaigns, login(GQL.PermissionScope.AffiliateRegionAdmin))).toBe(true);
    expect(canSeeRoute(campaigns, login(GQL.PermissionScope.AffiliateBusinessDeveloper))).toBe(
      true,
    );
    expect(canSeeRoute(campaigns, login(GQL.PermissionScope.Affiliate))).toBe(true);
  });

  it("lands a team lead on Needs Attention and a region admin on the Creator list", () => {
    expect(resolveLandingPath([GQL.PermissionScope.AffiliateTeamLead])).toBe(
      "/commerce/affiliate/attention",
    );
    expect(resolveLandingPath([GQL.PermissionScope.AffiliateRegionAdmin])).toBe(
      "/commerce/affiliate/creators",
    );
    expect(
      resolveLandingPath([
        GQL.PermissionScope.AffiliateRegionAdmin,
        GQL.PermissionScope.AffiliateTeamLead,
      ]),
    ).toBe("/commerce/affiliate/attention");
  });

  it("lands a business developer on Needs Attention", () => {
    expect(resolveLandingPath([GQL.PermissionScope.AffiliateBusinessDeveloper])).toBe(
      "/commerce/affiliate/attention",
    );
  });

  it("lands an AFFILIATE-only member on the campaigns page", () => {
    expect(resolveLandingPath([GQL.PermissionScope.Affiliate])).toBe(
      "/commerce/affiliate/campaigns",
    );
  });

  it("keeps the chat page for anyone holding CHAT", () => {
    expect(resolveLandingPath([GQL.PermissionScope.Chat, GQL.PermissionScope.Affiliate])).toBe("/");
  });

  it("points every scope landing path at a real route", () => {
    const paths = new Set(ROUTES.map((route) => route.path));
    for (const scope of Object.values(GQL.PermissionScope)) {
      expect(paths.has(resolveLandingPath([scope])), scope).toBe(true);
    }
    expect(resolveLandingPath([])).toBe(FALLBACK_LANDING_PATH);
    expect(paths.has(FALLBACK_LANDING_PATH)).toBe(true);
  });
});

describe("host requirements", () => {
  it("names only known capabilities", () => {
    for (const route of ROUTES) {
      for (const capability of route.requires) expect(HOST_CAPABILITIES).toContain(capability);
    }
  });

  it("keeps every route available on the Desktop host", () => {
    for (const route of ROUTES) expect(isRouteAvailableOnHost(route)).toBe(true);
    expect(isRoutableOnHost("/commerce/affiliate/campaigns")).toBe(true);
  });

  it("hides a route from a host that lacks its capability, and refuses its URL", () => {
    const desktop = getHost();
    try {
      installHost({ ...desktop, capabilities: new Set() } as HostAdapter);
      expect(isRoutableOnHost("/connections/channels")).toBe(false);
      expect(isRoutableOnHost("/")).toBe(false);
      expect(isRoutableOnHost("/commerce/affiliate/campaigns")).toBe(true);
      // Internal and unknown paths are never routable.
      expect(isRoutableOnHost("/welcome")).toBe(false);
      expect(isRoutableOnHost("/nope")).toBe(false);
    } finally {
      installHost(desktop);
    }
  });
});

describe("routes on a host with no Desktop capability (the web host)", () => {
  function withHost<T>(capabilities: HostCapability[], run: () => T): T {
    const desktop = getHost();
    installHost({ ...desktop, kind: "web", capabilities: new Set(capabilities) } as HostAdapter);
    try {
      return run();
    } finally {
      installHost(desktop);
    }
  }

  it("serves exactly the routes that need no capability, and no chat without a chat capability", () => {
    const served = withHost([], () => ROUTES.filter((r) => isRouteAvailableOnHost(r)).map((r) => r.path));
    expect(served).toEqual(
      ROUTES.filter((r) => r.requires.length === 0 && !r.requiresOneOf).map((r) => r.path),
    );
    expect(served).toContain("/commerce/shops");
    expect(served).toContain("/commerce/affiliate/campaigns");
    expect(served).toContain("/account/profile");
    expect(served).not.toContain("/");
    expect(served).not.toContain("/connections/channels");
  });

  it("behaves exactly as before the chat page existed when the build leaves the backend chat off", () => {
    // The default web host (no VITE_AGENT_CHAT) has no capability: `/` is neither listed nor routable.
    withHost([], () => {
      expect(isRouteAvailableOnHost(ROUTES.find((r) => r.path === "/")!)).toBe(false);
      expect(isRoutableOnHost("/")).toBe(false);
      expect(resolveLandingPath([GQL.PermissionScope.Chat])).toBe("/account/profile");
      expect(resolveLandingPath([])).toBe("/account/profile");
    });
  });

  it("serves the chat page on the nav item Desktop uses, when the host runs chat on the backend", () => {
    const served = withHost(["backendChat"], () => ROUTES.filter((r) => isRouteAvailableOnHost(r)).map((r) => r.path));
    expect(served).toContain("/");
    expect(served).not.toContain("/connections/channels");
    expect(ROUTES.filter((r) => r.path === "/")).toHaveLength(1);
  });

  it("serves the channels page on the nav item Desktop uses, when the host runs channels on the backend", () => {
    const channels = ROUTES.filter((r) => r.path === "/connections/channels");
    expect(channels).toHaveLength(1);
    expect(withHost([], () => isRouteAvailableOnHost(channels[0]))).toBe(false);
    expect(withHost(["backendChannels"], () => isRouteAvailableOnHost(channels[0]))).toBe(true);
    expect(withHost(["channels"], () => isRouteAvailableOnHost(channels[0]))).toBe(true);
  });

  it("serves one scheduled tasks nav item, on Desktop (local cron) and on a web build that turns it on", () => {
    expect(ROUTES.filter((r) => r.path === "/automation/crons")).toHaveLength(1);
    const crons = ROUTES.find((r) => r.path === "/automation/crons")!;
    // Desktop (every capability but the backend ones) keeps its page.
    expect(isRouteAvailableOnHost(crons)).toBe(true);
    withHost([], () => {
      expect(isRouteAvailableOnHost(crons)).toBe(false);
      expect(isRoutableOnHost("/automation/crons")).toBe(false);
    });
    // Chat alone does not bring scheduled tasks along.
    withHost(["backendChat"], () => expect(isRouteAvailableOnHost(crons)).toBe(false));
    withHost(["backendScheduledTasks"], () => {
      expect(isRouteAvailableOnHost(crons)).toBe(true);
      expect(isRoutableOnHost("/automation/crons")).toBe(true);
      // Still no chat page: the build decides each feature on its own.
      expect(isRouteAvailableOnHost(ROUTES.find((r) => r.path === "/")!)).toBe(false);
    });
  });

  it("lands on the chat page only when the host has one", () => {
    withHost([], () => {
      expect(resolveLandingPath([GQL.PermissionScope.Chat])).toBe("/account/profile");
      expect(resolveLandingPath([GQL.PermissionScope.Chat, GQL.PermissionScope.Ads])).toBe("/commerce/ads");
      expect(resolveLandingPath([])).toBe("/account/profile");
    });
    withHost(["backendChat"], () => {
      expect(resolveLandingPath([GQL.PermissionScope.Chat])).toBe("/");
    });
    expect(resolveLandingPath([GQL.PermissionScope.Chat])).toBe("/");
    expect(resolveLandingPath([])).toBe(FALLBACK_LANDING_PATH);
  });
});
