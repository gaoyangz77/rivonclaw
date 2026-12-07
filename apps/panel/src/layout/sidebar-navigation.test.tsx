// @vitest-environment jsdom

import type { ComponentType } from "react";
import { describe, expect, it } from "vitest";
import type { RouteEntry } from "../routes.js";
import {
  buildSidebarNavigationItems,
  navGroupItemId,
  selectSidebarRoutes,
  splitSidebarRoutes,
} from "./sidebar-navigation.js";

const Page = (() => null) as ComponentType;

function route(overrides: Partial<RouteEntry> & Pick<RouteEntry, "path" | "pageKey">): RouteEntry {
  return {
    component: Page,
    requires: [],
    navLabelKey: `label.${overrides.pageKey}`,
    ...overrides,
  };
}

describe("buildSidebarNavigationItems", () => {
  it("keeps parentPath routes out of the default level and places them in the parent flyout", () => {
    const items = buildSidebarNavigationItems(
      [
        route({ path: "/", pageKey: "chat" }),
        route({
          path: "/customer-service",
          pageKey: "customer-service",
          navGroupOnly: true,
        }),
        route({
          path: "/customer-service/conversations",
          pageKey: "conversations",
          parentPath: "/customer-service",
        }),
        route({
          path: "/customer-service/escalations",
          pageKey: "escalations",
          parentPath: "/customer-service",
        }),
      ],
      {
        translate: (key) => key,
        getFlyoutLabel: (label) => `${label}.submenu`,
      },
    );

    expect(items.map((item) => item.id)).toEqual(["/", "/customer-service"]);
    expect(items[1]).toMatchObject({
      flyoutLabel: "label.customer-service.submenu",
      children: [
        { id: "/customer-service/conversations", label: "label.conversations" },
        { id: "/customer-service/escalations", label: "label.escalations" },
      ],
    });
    // Every destination is a link to its own address; a parent that only discloses is not.
    expect(items[0]!.href).toBe("/");
    expect(items[1]!.href).toBeUndefined();
    expect(items[1]!.children!.map((child) => ("href" in child ? child.href : undefined))).toEqual([
      "/customer-service/conversations",
      "/customer-service/escalations",
    ]);
  });

  it("turns each navGroupKey into one first-level disclosure in registry order", () => {
    const extensionIcon = "extension-icon";
    const items = buildSidebarNavigationItems(
      [
        route({
          path: "/automation/skills",
          pageKey: "skills",
          navGroupKey: "nav.group.automation",
          navGroupIcon: extensionIcon,
        }),
        route({
          path: "/automation/crons",
          pageKey: "crons",
          navGroupKey: "nav.group.automation",
        }),
        route({ path: "/inventory", pageKey: "inventory" }),
      ],
      { translate: (key) => key },
    );

    expect(items.map((item) => item.id)).toEqual(["nav-group:nav.group.automation", "/inventory"]);
    expect(items[0]?.children?.map((child) => child.id)).toEqual([
      "/automation/skills",
      "/automation/crons",
    ]);
    expect(items[0]?.icon).toBe(extensionIcon);
  });

  describe("counts", () => {
    const routes = [
      route({ path: "/", pageKey: "chat" }),
      route({ path: "/service", pageKey: "service", navGroupOnly: true }),
      route({
        path: "/service/conversations",
        pageKey: "conversations",
        parentPath: "/service",
        navCount: "csConversations",
      }),
      route({
        path: "/service/after-sales",
        pageKey: "after-sales",
        parentPath: "/service",
        navCount: "afterSales",
      }),
      route({ path: "/service/performance", pageKey: "performance", parentPath: "/service" }),
      route({ path: "/shops", pageKey: "shops", navCount: "shopAlerts" }),
      route({ path: "/ads", pageKey: "ads", navGroupKey: "nav.operations", navCount: "badReviews" }),
      route({ path: "/stock", pageKey: "stock", navGroupKey: "nav.operations", navCount: "affiliateWorkbenchEscalations" }),
    ];
    const options = {
      translate: (key: string) => key,
      getCountLabel: (count: number, tone: string) => `${tone}:${count}`,
    };

    it("puts each route's count on its entry and the sum of a group's entries on the group", () => {
      const items = buildSidebarNavigationItems(routes, {
        ...options,
        counts: { csConversations: 12, afterSales: 2, shopAlerts: 3, badReviews: 4 },
      });
      const service = items.find((item) => item.id === "/service")!;
      expect(service.badge).toEqual({ count: 14, tone: "attention", label: "attention:14" });
      expect(service.children).toMatchObject([
        // A routine queue is the calm accent; the group takes its most urgent part (after-sales, red).
        { id: "/service/conversations", badge: { count: 12, tone: "accent", label: "accent:12" } },
        { id: "/service/after-sales", badge: { count: 2 } },
        { id: "/service/performance", badge: undefined },
      ]);
      // A leaf with its own count; the shop alert is amber.
      expect(items.find((item) => item.id === "/shops")!.badge).toEqual({
        count: 3,
        tone: "warning",
        label: "warning:3",
      });
      // A generated group sums too; an entry that has no number yet adds nothing.
      expect(items.find((item) => item.id === "nav-group:nav.operations")!.badge?.count).toBe(4);
      expect(items.find((item) => item.id === "/")!.badge).toBeUndefined();
    });

    it("shows nothing for zero, for a count not read yet, or without counts at all", () => {
      const zero = buildSidebarNavigationItems(routes, {
        ...options,
        counts: { csConversations: 0, afterSales: 0, shopAlerts: 0 },
      });
      expect(zero.map((item) => item.badge)).toEqual(Array(zero.length).fill(undefined));
      expect(zero.find((item) => item.id === "/service")!.children!.every((c) => !("badge" in c) || !c.badge)).toBe(
        true,
      );
      const none = buildSidebarNavigationItems(routes, options);
      expect(none.map((item) => item.badge)).toEqual(Array(none.length).fill(undefined));
    });

    it("shows the sum of the several counts one route names, each read on its own", () => {
      const workbench = route({
        path: "/workbench",
        pageKey: "workbench",
        navCount: ["affiliateWorkbenchSamples", "affiliateWorkbenchMessages", "affiliateWorkbenchEscalations"],
      });
      const badgeOf = (counts: Record<string, number>) =>
        buildSidebarNavigationItems([workbench], { ...options, counts }).find((item) => item.id === "/workbench")!
          .badge;
      expect(
        badgeOf({ affiliateWorkbenchSamples: 6, affiliateWorkbenchMessages: 4, affiliateWorkbenchEscalations: 2 }),
      ).toEqual({ count: 12, tone: "attention", label: "attention:12" });
      // Without an escalation in it, the same badge is a routine queue.
      expect(badgeOf({ affiliateWorkbenchSamples: 6, affiliateWorkbenchMessages: 4, affiliateWorkbenchEscalations: 0 })).toEqual(
        { count: 10, tone: "accent", label: "accent:10" },
      );
      // A count that could not be read adds nothing; the others still show.
      expect(badgeOf({ affiliateWorkbenchSamples: 6, affiliateWorkbenchEscalations: 2 })?.count).toBe(8);
      expect(badgeOf({})).toBeUndefined();
    });

    it("sums only the entries the viewer can see", () => {
      const visible = routes.filter((candidate) => candidate.path !== "/service/conversations");
      const items = buildSidebarNavigationItems(visible, {
        ...options,
        counts: { csConversations: 12, afterSales: 2 },
      });
      expect(items.find((item) => item.id === "/service")!.badge?.count).toBe(2);
    });
  });
});

describe("selectSidebarRoutes", () => {
  const routes = [
    route({ path: "/", pageKey: "chat" }),
    route({ path: "/affiliate", pageKey: "affiliate", navGroupOnly: true }),
    route({ path: "/affiliate/team", pageKey: "team", parentPath: "/affiliate" }),
    route({ path: "/affiliate/attention", pageKey: "attention", parentPath: "/affiliate" }),
    route({ path: "/cs", pageKey: "cs", navGroupOnly: true }),
    route({ path: "/cs/conversations", pageKey: "conversations", parentPath: "/cs" }),
  ];

  it("keeps a group-only parent whose own page is hidden when one of its children is visible", () => {
    const visible = new Set(["/", "/affiliate/attention"]);
    const selected = selectSidebarRoutes(routes, (entry) => visible.has(entry.path)).map(
      (entry) => entry.path,
    );

    expect(selected).toEqual(["/", "/affiliate", "/affiliate/attention"]);
  });

  it("does not add a hidden group-only parent none of whose children are visible", () => {
    const selected = selectSidebarRoutes(routes, (entry) => entry.path === "/").map(
      (entry) => entry.path,
    );

    expect(selected).toEqual(["/"]);
  });
});

describe("placement (ADR-140)", () => {
  const routes = [
    route({ path: "/", pageKey: "chat" }),
    route({ path: "/shops", pageKey: "shops", navPlacement: "bottom" }),
    route({ path: "/ads", pageKey: "ads", navGroupKey: "nav.group.operations" }),
    route({ path: "/billing", pageKey: "billing", navGroupKey: "nav.group.account", navPlacement: "bottom" }),
    route({ path: "/profile", pageKey: "profile", navGroupKey: "nav.group.account", navPlacement: "bottom" }),
  ];

  it("splits the registry into the scrolling main list and the pinned bottom list, keeping registry order", () => {
    const { main, bottom } = splitSidebarRoutes(routes);
    expect(main.map((entry) => entry.path)).toEqual(["/", "/ads"]);
    expect(bottom.map((entry) => entry.path)).toEqual(["/shops", "/billing", "/profile"]);
  });

  it("builds each placement as its own list, a group staying whole inside the list it was placed in", () => {
    const { main, bottom } = splitSidebarRoutes(routes);
    const options = { translate: (key: string) => key };
    expect(buildSidebarNavigationItems(main, options).map((item) => item.id)).toEqual([
      "/",
      navGroupItemId("nav.group.operations"),
    ]);
    const pinned = buildSidebarNavigationItems(bottom, options);
    expect(pinned.map((item) => item.id)).toEqual(["/shops", navGroupItemId("nav.group.account")]);
    expect(pinned[1]!.children!.map((child) => child.id)).toEqual(["/billing", "/profile"]);
  });

  it("puts a group's footer entries after its pages, and only in the group they were meant for", () => {
    const footer = [
      { type: "separator" as const, id: "rule" },
      { type: "action" as const, id: "help", label: "help" },
    ];
    const items = buildSidebarNavigationItems(routes, {
      translate: (key) => key,
      groupFooters: { "nav.group.account": footer },
    });
    expect(items.find((item) => item.id === navGroupItemId("nav.group.account"))!.children!.map((c) => c.id)).toEqual([
      "/billing",
      "/profile",
      "rule",
      "help",
    ]);
    expect(items.find((item) => item.id === navGroupItemId("nav.group.operations"))!.children!.map((c) => c.id)).toEqual([
      "/ads",
    ]);
  });
});

describe("credit-plan labels", () => {
  const billing = route({
    path: "/account/billing",
    pageKey: "billing",
    navLabelKey: "nav.billing",
    navLabelKeyWithCreditPlans: "copilotPlan.title",
  });
  const grouped = route({
    path: "/account/billing",
    pageKey: "billing",
    navLabelKey: "nav.billing",
    navLabelKeyWithCreditPlans: "copilotPlan.title",
    navGroupKey: "nav.group.account",
  });
  const labels = (routes: RouteEntry[], creditPlans?: boolean) =>
    buildSidebarNavigationItems(routes, { translate: (key) => key, creditPlans }).map(
      (item) => item.label,
    );

  it("names a leaf by its credit-plan label only while credit plans are on", () => {
    expect(labels([billing], true)).toEqual(["copilotPlan.title"]);
    expect(labels([billing], false)).toEqual(["nav.billing"]);
    expect(labels([billing])).toEqual(["nav.billing"]);
  });

  it("names a page inside a group the same way", () => {
    const children = (creditPlans: boolean) =>
      buildSidebarNavigationItems([grouped], { translate: (key) => key, creditPlans })[0]!.children!.map(
        (child) => ("label" in child ? child.label : undefined),
      );
    expect(children(true)).toEqual(["copilotPlan.title"]);
    expect(children(false)).toEqual(["nav.billing"]);
  });

  it("attaches nuxHints onto matching child routes", () => {
    const items = buildSidebarNavigationItems(
      [
        route({ path: "/service", pageKey: "service", navGroupOnly: true }),
        route({ path: "/service/rules", pageKey: "csRules", parentPath: "/service" }),
      ],
      {
        translate: (key) => key,
        nuxHints: {
          "/service/rules": { label: "更多配置", tooltip: "点击查看详情" },
        },
      },
    );
    expect(items[0]!.children![0]).toMatchObject({
      id: "/service/rules",
      nuxHint: { label: "更多配置", tooltip: "点击查看详情" },
    });
  });
});
