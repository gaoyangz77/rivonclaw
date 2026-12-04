import { afterEach, describe, expect, it } from "vitest";
import { readCollapsedSidebarGroups, writeCollapsedSidebarGroups } from "./sidebar-collapsed-groups.js";

const KEY = "tkc.panel.sidebar.collapsedGroups.user-1";

afterEach(() => {
  window.localStorage.clear();
});

describe("sidebar collapsed groups", () => {
  it("reads back what was written, per account", () => {
    writeCollapsedSidebarGroups("user-1", ["/commerce/affiliate"]);
    expect(readCollapsedSidebarGroups("user-1")).toEqual(["/commerce/affiliate"]);
    expect(readCollapsedSidebarGroups("user-2")).toEqual([]);
    expect(readCollapsedSidebarGroups(null)).toEqual([]);
  });

  it("falls back to nothing collapsed when the stored value is not readable", () => {
    window.localStorage.setItem(KEY, "{not json");
    expect(readCollapsedSidebarGroups("user-1")).toEqual([]);
    window.localStorage.setItem(KEY, JSON.stringify({ a: 1 }));
    expect(readCollapsedSidebarGroups("user-1")).toEqual([]);
    window.localStorage.setItem(KEY, JSON.stringify(["/ok", 3, null]));
    expect(readCollapsedSidebarGroups("user-1")).toEqual(["/ok"]);
  });
});
