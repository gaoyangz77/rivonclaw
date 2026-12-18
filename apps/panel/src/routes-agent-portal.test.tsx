import { describe, expect, it } from "vitest";
import { ROUTES, ROUTE_MAP, resolveLandingPath, AGENT_ONLY_LANDING_PATH } from "./routes.js";
import { getHost, installHost } from "./host/index.js";
import type { HostAdapter, HostCapability } from "./host/index.js";
import { agentAccountKind, canSeeRoute, type AgentAccountKind } from "./lib/permission-scope.js";
import { readAgentAccountKind, type AgentAccountSource } from "./lib/agent-account.js";
import i18n from "./i18n/index.js";
import {
  buildSidebarNavigationItems,
  placeRoutesForAgentOnlyAccount,
  selectSidebarRoutes,
  splitSidebarRoutes,
} from "./layout/sidebar-navigation.js";
import { isRouteAvailableOnHost } from "./routes.js";

/** The agent portal's sidebar and landing (ADR-153): the same selection Layout applies. */
describe("agent portal navigation (ADR-153)", () => {
  const t = i18n.getFixedT("zh");
  const owner = { isOwner: true, permissionScopes: [] as string[] };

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

  function sidebarFor(agentAccount: AgentAccountKind) {
    const user = { ...owner, agentAccount };
    const routes = placeRoutesForAgentOnlyAccount(
      selectSidebarRoutes(
        ROUTES,
        (route) =>
          Boolean(route.navLabelKey) &&
          !route.navHidden &&
          isRouteAvailableOnHost(route) &&
          canSeeRoute(route, user),
      ),
      agentAccount === "agentOnly",
    );
    const { main, bottom } = splitSidebarRoutes(routes);
    const options = { translate: (key: string) => t(key) };
    return {
      main: buildSidebarNavigationItems(main, options),
      bottom: buildSidebarNavigationItems(bottom, options),
    };
  }

  const childIds = (items: ReturnType<typeof sidebarFor>["bottom"], id: string) =>
    items.find((item) => item.id === id)?.children?.map((child) => child.id);

  it("registers the page for agents only, behind sign-in, on every host", () => {
    const route = ROUTE_MAP.get("/partner/customers")!;
    expect(route).toMatchObject({
      pageKey: "partner-customers",
      agentOnly: true,
      authRequired: true,
      navAuthOnly: true,
      requires: [],
    });
    expect(route.navLabelKey).toBe("nav.partnerCustomers");
    expect(t("nav.partnerCustomers")).toBe("邀请的客户");
  });

  it("hides the page from an account that is not an agent, owner or not", () => {
    const route = ROUTE_MAP.get("/partner/customers")!;
    expect(canSeeRoute(route, owner)).toBe(false);
    expect(canSeeRoute(route, { isOwner: false, permissionScopes: [] })).toBe(false);
    expect(canSeeRoute(route, { ...owner, agentAccount: "agent" })).toBe(true);
    // Signed out is unchanged: the route is `navAuthOnly`, so the sidebar leaves it out anyway.
    expect(canSeeRoute(route, null)).toBe(true);
  });

  it("gives a non-agent owner no customers entry", () => {
    const { main, bottom } = withWebHost(() => sidebarFor("none"));
    expect(JSON.stringify([main, bottom])).not.toContain("/partner/customers");
  });

  it("puts the customers page first in the account group of an agent who has shops, and changes nothing else", () => {
    const { main, bottom } = withWebHost(() => sidebarFor("agent"));
    expect(childIds(bottom, "nav-group:nav.group.account")).toEqual([
      "/partner/customers",
      "/account/billing",
      "/account/members",
      "/connections/channels",
      "/account/settings",
      "/account/profile",
    ]);
    expect(main.map((item) => item.id)).toEqual(
      withWebHost(() => sidebarFor("none")).main.map((item) => item.id),
    );
  });

  it("gives an agent-only account the customers page as its one first-level entry, and settings and account", () => {
    const { main, bottom } = withWebHost(() => sidebarFor("agentOnly"));
    expect(main.map((item) => [item.id, item.label])).toEqual([["/partner/customers", "邀请的客户"]]);
    expect(bottom.map((item) => item.id)).toEqual(["nav-group:nav.group.account"]);
    expect(childIds(bottom, "nav-group:nav.group.account")).toEqual([
      "/account/settings",
      "/account/profile",
    ]);
  });

  it("shows an agent-only account no seller page, not even the chat", () => {
    const user = { ...owner, agentAccount: "agentOnly" as const };
    const visible = ROUTES.filter((route) => canSeeRoute(route, user)).map((route) => route.path);
    expect(visible.sort()).toEqual(
      // The changelog (ADR-182) is an account page too: the account menu offers it to everyone.
      ["/account/changelog", "/account/profile", "/account/settings", "/partner/customers"].sort(),
    );
    expect(canSeeRoute(ROUTE_MAP.get("/")!, user)).toBe(false);
  });

  it("lands an agent-only account on the customers page, and every other account where it landed before", () => {
    withWebHost(() => {
      expect(resolveLandingPath([], { isOwner: true, agentAccount: "agentOnly" })).toBe(
        AGENT_ONLY_LANDING_PATH,
      );
      expect(resolveLandingPath([], { isOwner: true, agentAccount: "agent" })).toBe("/");
      expect(resolveLandingPath([], { isOwner: true })).toBe("/");
    });
  });
});

describe("what kind of agent account is signed in", () => {
  it("is an agent only when the agent profile is active and the account has no shops", () => {
    const facts = { agentActive: true, shopsKnown: true, shopCount: 0 };
    expect(agentAccountKind(facts)).toBe("agentOnly");
    expect(agentAccountKind({ ...facts, shopCount: 2 })).toBe("agent");
    expect(agentAccountKind({ ...facts, agentActive: false })).toBe("none");
  });

  it("never reads an account as agent only before its shops are known", () => {
    expect(agentAccountKind({ agentActive: true, shopsKnown: false, shopCount: 0 })).toBe("agent");
  });

  function store(over: {
    agent?: boolean;
    modules?: string[];
    bootstrap?: string;
    lifecycle?: string;
    shops?: number;
  }): AgentAccountSource {
    return {
      currentUser: {
        agent: over.agent === undefined ? null : { active: over.agent },
        enrolledModules: over.modules ?? [],
      },
      authBootstrap: { status: over.bootstrap ?? "ready" },
      shopLifecycle: { status: over.lifecycle ?? "empty" },
      shops: { length: over.shops ?? 0 },
    };
  }

  it("reads an account without an agent profile as no agent, without looking at its shops", () => {
    expect(readAgentAccountKind({ ...store({}), currentUser: null })).toBe("none");
    expect(readAgentAccountKind(store({ agent: false }))).toBe("none");
  });

  it("waits for the sign-in bootstrap to finish before it says agent only", () => {
    expect(readAgentAccountKind(store({ agent: true, bootstrap: "loading" }))).toBe("agent");
    expect(readAgentAccountKind(store({ agent: true, bootstrap: "ready" }))).toBe("agentOnly");
  });

  it("needs the shop list to have been read for an account that sells, so a failed shop query is not 'no shops'", () => {
    const seller = ["GLOBAL_ECOMMERCE_SELLER"];
    expect(readAgentAccountKind(store({ agent: true, modules: seller, lifecycle: "error" }))).toBe("agent");
    expect(readAgentAccountKind(store({ agent: true, modules: seller, lifecycle: "empty" }))).toBe("agent");
    expect(readAgentAccountKind(store({ agent: true, modules: seller, lifecycle: "ready" }))).toBe("agentOnly");
  });

  it("keeps the full Panel for an agent who has a shop", () => {
    expect(
      readAgentAccountKind(
        store({ agent: true, modules: ["GLOBAL_ECOMMERCE_SELLER"], lifecycle: "ready", shops: 1 }),
      ),
    ).toBe("agent");
  });
});
