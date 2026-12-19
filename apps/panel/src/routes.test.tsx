import { describe, expect, it } from "vitest";
import { GQL } from "@rivonclaw/core";
import {
  ROUTES,
  resolveLandingPath,
  FALLBACK_LANDING_PATH,
  isRouteAvailableOnHost,
  isRoutableOnHost,
  ROUTE_MAP,
  shownPagePath,
} from "./routes.js";
import { DESKTOP_MISSING_CAPABILITIES, HOST_CAPABILITIES } from "./host/host-adapter.js";
import { getHost, installHost } from "./host/index.js";
import type { HostAdapter, HostCapability } from "./host/index.js";
import { canSeeRoute } from "./lib/permission-scope.js";
import i18n from "./i18n/index.js";
import {
  buildSidebarNavigationItems,
  selectSidebarRoutes,
  splitSidebarRoutes,
} from "./layout/sidebar-navigation.js";

/** Runs `run` on a web host that has the backend chat, channels and scheduled tasks. */
function withBackendFeatures<T>(run: () => T): T {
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

describe("commerce navigation (ADR-140)", () => {
  it("lists the Affiliate group as workbench, campaigns, creators, analytics, team and creator rules", () => {
    const affiliateChildren = ROUTES.filter((route) => route.parentPath === "/commerce/affiliate");

    expect(affiliateChildren.filter((route) => !route.navHidden).map((route) => route.path)).toEqual([
      "/commerce/affiliate/workbench",
      "/commerce/affiliate/campaigns",
      "/commerce/affiliate/creators",
      "/commerce/affiliate/analytics",
      "/commerce/affiliate/team",
      "/commerce/affiliate/rules",
    ]);
    // Kept so every former address still opens; the sidebar never lists them.
    expect(affiliateChildren.filter((route) => route.navHidden).map((route) => route.path)).toEqual([
      "/commerce/affiliate/manual-workbench",
      "/commerce/affiliate/attention",
      "/commerce/affiliate/history",
      "/commerce/affiliate/intelligence",
    ]);
  });

  it("names the Affiliate entries 工作台, 定邀计划, 合作达人, 数据分析, 团队管理 and 达人规则", async () => {
    await i18n.changeLanguage("zh");
    const labels = ROUTES.filter(
      (route) => route.parentPath === "/commerce/affiliate" && !route.navHidden,
    ).map((route) => i18n.t(route.navLabelKey!));
    expect(labels).toEqual(["工作台", "定邀计划", "合作达人", "数据分析", "团队管理", "达人规则"]);
    expect(i18n.t("nav.customerServiceData")).toBe("数据分析");
  });

  it("lists the Customer Service group as conversations, after-sales, bad reviews, data, rules", () => {
    expect(
      ROUTES.filter((route) => route.parentPath === "/commerce/customer-service").map(
        (route) => route.path,
      ),
    ).toEqual([
      "/commerce/customer-service/conversations",
      "/commerce/customer-service/after-sales",
      "/commerce/customer-service/bad-reviews",
      "/commerce/customer-service/performance",
      // Kept so the former Experiments address still opens; the sidebar never lists it.
      "/commerce/customer-service/experiments",
      "/commerce/customer-service/rules",
    ]);
  });
});

describe("data pages (ADR-140)", () => {
  const route = (path: string) => ROUTES.find((entry) => entry.path === path)!;
  const DATA_PAGES = [
    {
      shown: "/commerce/customer-service/performance",
      former: "/commerce/customer-service/experiments",
      sections: { performance: "/commerce/customer-service/performance", experiments: "/commerce/customer-service/experiments" },
      params: ["view", "experimentId", "metric", "range"],
    },
    {
      shown: "/commerce/affiliate/analytics",
      former: "/commerce/affiliate/intelligence",
      sections: { analytics: "/commerce/affiliate/analytics", intelligence: "/commerce/affiliate/intelligence" },
      params: ["view", "scope"],
    },
  ];

  it.each(DATA_PAGES)("shows $shown in the sidebar and keeps $former as a hidden address of the same page", ({ shown, former, sections, params }) => {
    expect(route(shown)).toMatchObject({ navLabelKey: expect.stringMatching(/Data$/), formerPages: { pages: sections } });
    expect(route(shown).navHidden).toBeUndefined();
    expect(route(former)).toMatchObject({
      navHidden: true,
      navAliasOf: shown,
      navLabelKey: route(shown).navLabelKey,
      parentPath: route(shown).parentPath,
    });
    // One component per address, but the same page: the pair differs only in which tab opens.
    expect(route(former).formerPages!.pages).toEqual(sections);
    expect(route(shown).formerPages!.defaultSection).toBe(
      Object.keys(sections)[0],
    );
    expect(route(former).formerPages!.defaultSection).toBe(Object.keys(sections)[1]);
    // Every view parameter of both former pages survives, plus the tab.
    for (const address of [shown, former]) {
      expect(route(address).viewParams).toEqual(expect.arrayContaining(["section", ...params]));
    }
  });

  it("reports the telemetry name of the former page on screen", () => {
    expect(shownPagePath("/commerce/customer-service/performance", {})).toBe(
      "/commerce/customer-service/performance",
    );
    expect(shownPagePath("/commerce/customer-service/performance", { section: "experiments" })).toBe(
      "/commerce/customer-service/experiments",
    );
    expect(shownPagePath("/commerce/customer-service/experiments", {})).toBe(
      "/commerce/customer-service/experiments",
    );
    expect(shownPagePath("/commerce/customer-service/experiments", { section: "performance" })).toBe(
      "/commerce/customer-service/performance",
    );
    expect(shownPagePath("/commerce/affiliate/analytics", { section: "intelligence" })).toBe(
      "/commerce/affiliate/intelligence",
    );
    // A tab the address does not know is the route's default.
    expect(shownPagePath("/commerce/affiliate/analytics", { section: "nope" })).toBe(
      "/commerce/affiliate/analytics",
    );
    // Any other page is itself.
    expect(shownPagePath("/commerce/affiliate/team", { section: "intelligence" })).toBe(
      "/commerce/affiliate/team",
    );
    expect(ROUTE_MAP.get("/commerce/customer-service/experiments")?.pageKey).toBe(
      "ecommerce-customer-service-experiments",
    );
  });

  it("keeps Intelligence reserved for Affiliate supervisors at its old address", () => {
    const bd = { isOwner: false, permissionScopes: [GQL.PermissionScope.AffiliateBusinessDeveloper] };
    expect(canSeeRoute(route("/commerce/affiliate/analytics"), bd)).toBe(true);
    expect(canSeeRoute(route("/commerce/affiliate/intelligence"), bd)).toBe(false);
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

describe("runtime navigation registry (ADR-140)", () => {
  const routeByPath = new Map(ROUTES.map((route) => [route.path, route]));
  const groupOf = (path: string) => routeByPath.get(path)?.navGroupKey;

  it("groups the three business pages under Operations", () => {
    for (const path of ["/commerce/shop-analytics", "/commerce/ads", "/commerce/inventory"]) {
      expect(groupOf(path), path).toBe("nav.group.operations");
    }
  });

  it("makes Chat, Scheduled tasks and Product knowledge first-level leaves, with no AI configuration group left", () => {
    for (const path of ["/", "/automation/crons", "/commerce/product-knowledge"]) {
      expect(groupOf(path), path).toBeUndefined();
      expect(routeByPath.get(path)?.parentPath, path).toBeUndefined();
      expect(routeByPath.get(path)?.navPlacement, path).toBeUndefined();
    }
    expect(ROUTES.some((route) => route.navGroupKey === "nav.group.aiConfig")).toBe(false);
  });

  it("has no page that only the Desktop host could show: skills, plugins, key usage, welcome", () => {
    for (const path of ["/automation/skills", "/connections/extensions", "/account/usage", "/welcome"]) {
      expect(routeByPath.has(path), path).toBe(false);
    }
    expect(ROUTES.some((route) => route.navGroupKey === "nav.extras")).toBe(false);
  });

  it("pins Shops and the account group at the bottom, in the order shops, invited customers, billing, members, channels, settings, profile", () => {
    const pinned = ROUTES.filter((route) => route.navLabelKey && route.navPlacement === "bottom");
    expect(pinned.map((route) => route.path)).toEqual([
      "/commerce/shops",
      "/partner/customers",
      "/account/billing",
      "/account/members",
      "/connections/channels",
      "/account/settings",
      "/account/profile",
    ]);
    expect(groupOf("/commerce/shops")).toBeUndefined();
    for (const route of pinned.slice(1)) expect(route.navGroupKey, route.path).toBe("nav.group.account");
    // Nothing else is pinned, and the pinned entries are the registry's tail among nav entries.
    expect(ROUTES.filter((route) => route.navPlacement === "bottom")).toEqual(pinned);
    const navEntries = ROUTES.filter((route) => route.navLabelKey && !route.navHidden);
    expect(navEntries.slice(-pinned.length)).toEqual(pinned);
  });

  it("keeps sub-account management out of the profile page and in its own owner-only page", () => {
    const members = routeByPath.get("/account/members")!;
    expect(members).toMatchObject({ pageKey: "account-members", ownerOnly: true });
    expect(canSeeRoute(members, { isOwner: true, permissionScopes: [] })).toBe(true);
    expect(
      canSeeRoute(members, { isOwner: false, permissionScopes: Object.values(GQL.PermissionScope) }),
    ).toBe(false);
  });

  it("keeps Account's icon off the registry so Layout renders the signed-in avatar", () => {
    const accountGroup = ROUTES.filter((route) => route.navGroupKey === "nav.group.account");
    expect(accountGroup.some((route) => route.navGroupIcon)).toBe(false);
  });

  it("keeps every path, page key and scope the earlier structure had", () => {
    // ADR-140 moves entries; telemetry keys on pageKey and saved tabs on path.
    expect(routeByPath.get("/automation/crons")).toMatchObject({ pageKey: "crons" });
    expect(routeByPath.get("/connections/channels")).toMatchObject({ pageKey: "channels" });
    expect(routeByPath.get("/commerce/product-knowledge")).toMatchObject({
      pageKey: "ecommerce-product-knowledge",
    });
    expect(routeByPath.get("/commerce/shops")).toMatchObject({ pageKey: "ecommerce-shops" });
    expect(routeByPath.get("/account/profile")).toMatchObject({ pageKey: "account" });
  });
});

describe("sidebar structure (ADR-140)", () => {
  const t = i18n.getFixedT("zh");

  function sidebarFor(user: { isOwner: boolean; permissionScopes: GQL.PermissionScope[] }) {
    // The same visibility rule and split Layout applies to the registry.
    const routes = selectSidebarRoutes(
      ROUTES,
      (route) =>
        Boolean(route.navLabelKey) &&
        !route.navHidden &&
        (!route.navAuthOnly || !!user) &&
        isRouteAvailableOnHost(route) &&
        canSeeRoute(route, user),
    );
    const { main, bottom } = splitSidebarRoutes(routes);
    const options = { translate: (key: string) => t(key) };
    return {
      main: buildSidebarNavigationItems(main, options),
      bottom: buildSidebarNavigationItems(bottom, options),
    };
  }

  /** `id` of every entry, then of every flyout entry, as the tests below state them. */
  const ids = (items: ReturnType<typeof sidebarFor>["main"]) => items.map((item) => item.id);
  const childIds = (item: ReturnType<typeof sidebarFor>["main"][number] | undefined) =>
    item?.children?.map((child) => child.id);
  const labels = (item: ReturnType<typeof sidebarFor>["main"][number] | undefined) =>
    item?.children?.map((child) => ("label" in child ? child.label : undefined));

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

  const CUSTOMER_SERVICE_PAGES = [
    "/commerce/customer-service/conversations",
    "/commerce/customer-service/after-sales",
    "/commerce/customer-service/bad-reviews",
    "/commerce/customer-service/performance",
  ];
  const AFFILIATE_WORKSPACE_PAGES = [
    "/commerce/affiliate/workbench",
    "/commerce/affiliate/campaigns",
    "/commerce/affiliate/creators",
    "/commerce/affiliate/analytics",
  ];

  it("gives an owner on the web host six entries in the main list and two pinned", () => {
    const { main, bottom } = withWebHost(() => sidebarFor(owner));
    expect(main.map((item) => [item.id, item.label])).toEqual([
      ["/", "AI 助手"],
      ["/automation/crons", "定时巡店"],
      ["/commerce/customer-service", "客服"],
      ["/commerce/affiliate", "达人"],
      ["nav-group:nav.group.operations", "经营"],
      ["/commerce/product-knowledge", "知识库"],
    ]);
    expect(bottom.map((item) => [item.id, item.label])).toEqual([
      ["/commerce/shops", "店铺"],
      ["nav-group:nav.group.account", "账号"],
    ]);
    expect(childIds(bottom[1])).toEqual([
      "/account/billing",
      "/account/members",
      "/connections/channels",
      "/account/settings",
      "/account/profile",
    ]);
  });

  it("lists Customer Service as conversations, after-sales, bad-review follow-up, data, rules", () => {
    const { main } = sidebarFor(owner);
    const group = main.find((item) => item.id === "/commerce/customer-service");
    expect(childIds(group)).toEqual([...CUSTOMER_SERVICE_PAGES, "/commerce/customer-service/rules"]);
    expect(labels(group)).toEqual(["买家会话", "售后审核", "差评跟进", "数据分析", "客服规则"]);
  });

  it("lists the Affiliate group as workbench, campaigns, creators, analytics, team management and creator rules", () => {
    const { main } = sidebarFor(owner);
    const group = main.find((item) => item.id === "/commerce/affiliate");
    expect(childIds(group)).toEqual([
      ...AFFILIATE_WORKSPACE_PAGES,
      "/commerce/affiliate/team",
      "/commerce/affiliate/rules",
    ]);
    const names = labels(group);
    expect(names).toEqual(["工作台", "定邀计划", "合作达人", "数据分析", "团队管理", "达人规则"]);
  });

  it("keeps Operations as shop analytics, ads, inventory", () => {
    const { main } = sidebarFor(owner);
    const group = main.find((item) => item.id === "nav-group:nav.group.operations");
    expect(childIds(group)).toEqual(["/commerce/shop-analytics", "/commerce/ads", "/commerce/inventory"]);
    expect(labels(group)).toEqual(["店铺健康 (SPS)", "广告", "库存"]);
  });

  it("uses value-oriented navigation labels across zh, en, and all 8 locales without ambiguity", async () => {
    await i18n.changeLanguage("zh");
    expect(i18n.t("nav.chat")).toBe("AI 助手");
    expect(i18n.t("nav.customerServiceConversations")).toBe("买家会话");
    expect(i18n.t("nav.crons")).toBe("定时巡店");
    expect(i18n.t("nav.channels")).toBe("飞书与微信");
    expect(i18n.t("nav.shopAnalytics")).toBe("店铺健康 (SPS)");

    await i18n.changeLanguage("en");
    expect(i18n.t("nav.chat")).toBe("AI Copilot");
    expect(i18n.t("nav.customerServiceConversations")).toBe("Buyer Inbox");
    expect(i18n.t("nav.crons")).toBe("Scheduled Patrols");
    expect(i18n.t("nav.channels")).toBe("Feishu & WeChat");
    expect(i18n.t("nav.shopAnalytics")).toBe("Shop Health (SPS)");

    for (const lng of ["de", "es", "fr", "id", "it", "th"] as const) {
      await i18n.changeLanguage(lng);
      expect(i18n.t("nav.chat")).not.toBe(i18n.t("nav.customerServiceConversations"));
      expect(i18n.t("nav.shopAnalytics")).toContain("SPS");
      expect(i18n.t("nav.channels")).toMatch(/Feishu.*WeChat/);
    }
    await i18n.changeLanguage("zh");
  });


  it("shows a Customer-Service-only sub-account Customer Service without its rules, and the pages everyone has", () => {
    const login = { isOwner: false, permissionScopes: [GQL.PermissionScope.CustomerService] };
    const { main, bottom } = withWebHost(() => sidebarFor(login));
    expect(ids(main)).toEqual([
      "/automation/crons",
      "/commerce/customer-service",
      "/commerce/product-knowledge",
    ]);
    expect(childIds(main[1])).toEqual(CUSTOMER_SERVICE_PAGES);
    // No Shops (shop management), no Billing: only the base pages in the account group.
    expect(ids(bottom)).toEqual(["nav-group:nav.group.account"]);
    expect(childIds(bottom[0])).toEqual([
      "/connections/channels",
      "/account/settings",
      "/account/profile",
    ]);
  });

  it("shows a business developer the Affiliate group without Team, Intelligence or any pinned business page", () => {
    const login = {
      isOwner: false,
      permissionScopes: [GQL.PermissionScope.AffiliateBusinessDeveloper],
    };
    const { main, bottom } = withWebHost(() => sidebarFor(login));
    expect(ids(main)).toEqual([
      "/automation/crons",
      "/commerce/affiliate",
      "/commerce/product-knowledge",
    ]);
    // The group opens although its own overview page is for full Affiliate control.
    expect(childIds(main[1])).toEqual(AFFILIATE_WORKSPACE_PAGES);
    expect(childIds(main[1])).not.toContain("/commerce/affiliate/team");
    expect(ids(bottom)).toEqual(["nav-group:nav.group.account"]);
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
      "/automation/crons",
      "/commerce/affiliate",
      "/commerce/affiliate/workbench",
      "/commerce/affiliate/campaigns",
      "/commerce/affiliate/creators",
      "/commerce/affiliate/analytics",
      "/commerce/affiliate/team",
      "/commerce/affiliate/rules",
      "/commerce/product-knowledge",
      "/connections/channels",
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
      "/commerce/affiliate/workbench",
      // Creator-list Campaigns (ADR-118): the page narrows itself to that strategy for a BD.
      "/commerce/affiliate/campaigns",
      "/commerce/affiliate/creators",
      "/commerce/affiliate/analytics",
    ];
    const registryOrder = [
      "/automation/crons",
      ...affiliateWorkspace,
      "/commerce/product-knowledge",
      "/connections/channels",
      "/account/settings",
      "/account/profile",
    ];

    // The Overview page itself stays reserved for full Affiliate control...
    expect(permitted).toEqual(registryOrder);
    // ...but its sidebar group still opens, since it holds the workspace pages.
    expect(
      selectSidebarRoutes(ROUTES, (route) => navEligible(route) && canSeeRoute(route, bd)).map(
        (route) => route.path,
      ),
    ).toEqual([
      "/automation/crons",
      "/commerce/affiliate",
      ...affiliateWorkspace,
      ...registryOrder.slice(1 + affiliateWorkspace.length),
    ]);
  });

  it("gives a team lead the four BD workbench pages and no supervision, analytics or product knowledge", () => {
    const lead = { isOwner: false, permissionScopes: [GQL.PermissionScope.AffiliateTeamLead] };
    const permitted = ROUTES.filter(
      (route) => route.navLabelKey && !route.navHidden && canSeeRoute(route, lead),
    ).map((route) => route.path);

    expect(permitted.filter((path) => path.startsWith("/commerce/"))).toEqual([
      "/commerce/affiliate/workbench",
      "/commerce/affiliate/creators",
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

  it("gives a region admin the four pages plus Campaigns and Data; the gate decides by permission", () => {
    const admin = { isOwner: false, permissionScopes: [GQL.PermissionScope.AffiliateRegionAdmin] };
    const permitted = ROUTES.filter(
      (route) => route.navLabelKey && !route.navHidden && canSeeRoute(route, admin),
    ).map((route) => route.path);

    expect(permitted.filter((path) => path.startsWith("/commerce/"))).toEqual([
      "/commerce/affiliate/workbench",
      "/commerce/affiliate/campaigns",
      "/commerce/affiliate/creators",
      "/commerce/affiliate/analytics",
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
      "/commerce/affiliate/workbench",
      "/commerce/affiliate/campaigns",
      "/commerce/affiliate/creators",
      "/commerce/affiliate/analytics",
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
      "/commerce/affiliate/rules",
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

  it("offers Data to a region admin and keeps it from a team lead (ADR-113, amendment 1)", () => {
    const analytics = ROUTES.find((route) => route.path === "/commerce/affiliate/analytics")!;
    const login = (...permissionScopes: GQL.PermissionScope[]) => ({
      isOwner: false,
      permissionScopes,
    });
    expect(canSeeRoute(analytics, login(GQL.PermissionScope.AffiliateTeamLead))).toBe(false);
    expect(canSeeRoute(analytics, login(GQL.PermissionScope.AffiliateRegionAdmin))).toBe(true);
    expect(canSeeRoute(analytics, login(GQL.PermissionScope.AffiliateBusinessDeveloper))).toBe(true);
    expect(canSeeRoute(analytics, login(GQL.PermissionScope.Affiliate))).toBe(true);
  });

  it("lands a team lead and a business developer on the workbench and a region admin on the Creator list", () => {
    expect(resolveLandingPath([GQL.PermissionScope.AffiliateTeamLead])).toBe(
      "/commerce/affiliate/workbench",
    );
    expect(resolveLandingPath([GQL.PermissionScope.AffiliateRegionAdmin])).toBe(
      "/commerce/affiliate/creators",
    );
    expect(
      resolveLandingPath([
        GQL.PermissionScope.AffiliateRegionAdmin,
        GQL.PermissionScope.AffiliateTeamLead,
      ]),
    ).toBe("/commerce/affiliate/workbench");
    expect(resolveLandingPath([GQL.PermissionScope.AffiliateBusinessDeveloper])).toBe(
      "/commerce/affiliate/workbench",
    );
  });

  it("lands an AFFILIATE-only member on the campaigns page", () => {
    expect(resolveLandingPath([GQL.PermissionScope.Affiliate])).toBe(
      "/commerce/affiliate/campaigns",
    );
  });

  it("keeps the chat page for anyone holding CHAT", () => {
    withBackendFeatures(() => {
      expect(resolveLandingPath([GQL.PermissionScope.Chat, GQL.PermissionScope.Affiliate])).toBe("/");
    });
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

  it("serves on the Desktop host every route that needs no backend agent feature", () => {
    for (const route of ROUTES) {
      const needsBackendFeature = route.requires.some((capability) =>
        DESKTOP_MISSING_CAPABILITIES.includes(capability),
      );
      expect(isRouteAvailableOnHost(route), route.path).toBe(!needsBackendFeature);
    }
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

  it("serves the chat page when the host runs chat on the backend", () => {
    const served = withHost(["backendChat"], () => ROUTES.filter((r) => isRouteAvailableOnHost(r)).map((r) => r.path));
    expect(served).toContain("/");
    expect(served).not.toContain("/connections/channels");
    expect(ROUTES.filter((r) => r.path === "/")).toHaveLength(1);
  });

  it("serves the channels page when the host runs channels on the backend", () => {
    const channels = ROUTES.filter((r) => r.path === "/connections/channels");
    expect(channels).toHaveLength(1);
    expect(withHost([], () => isRouteAvailableOnHost(channels[0]))).toBe(false);
    expect(withHost(["backendChannels"], () => isRouteAvailableOnHost(channels[0]))).toBe(true);
    expect(withHost(["channels"], () => isRouteAvailableOnHost(channels[0]))).toBe(false);
  });

  it("serves one scheduled tasks nav item, on a web build that turns it on", () => {
    expect(ROUTES.filter((r) => r.path === "/automation/crons")).toHaveLength(1);
    const crons = ROUTES.find((r) => r.path === "/automation/crons")!;
    // The Desktop host (every capability but the backend ones) has no scheduled tasks page.
    expect(isRouteAvailableOnHost(crons)).toBe(false);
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
      // Owners hold all scopes even when permissionScopes is empty on Web without chat.
      expect(resolveLandingPath([], { isOwner: true })).toBe("/commerce/affiliate/campaigns");
    });
    withHost(["backendChat"], () => {
      expect(resolveLandingPath([GQL.PermissionScope.Chat])).toBe("/");
    });
    expect(resolveLandingPath([])).toBe(FALLBACK_LANDING_PATH);
  });
});
