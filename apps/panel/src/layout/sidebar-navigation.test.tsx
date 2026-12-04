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
