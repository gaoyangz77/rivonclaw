// @vitest-environment jsdom

import { useEffect } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { GQL } from "@rivonclaw/core";
import { useWorkspaceTab } from "../lib/workspace-tab-context.js";
import { TestWorkspaceTab } from "../../test/workspace-tab.js";
import { DataPage, type DataPageSection } from "./DataPage.js";

const mocks = vi.hoisted(() => ({ user: null as unknown }));

vi.mock("../store/EntityStoreProvider.js", () => ({
  useEntityStore: () => ({ currentUser: mocks.user }),
}));
vi.mock("react-i18next", () => ({ useTranslation: () => ({ t: (key: string) => key }) }));

const WORKSPACE = [GQL.PermissionScope.Affiliate, GQL.PermissionScope.AffiliateBusinessDeveloper];
const SECTIONS: DataPageSection[] = [
  {
    id: "analytics",
    description: "analytics description",
    headerProps: { "data-tutorial-id": "analytics-header" },
    tabsProps: { "data-tutorial-id": "analytics-tabs" },
    viewParam: "view",
    defaultView: "OVERVIEW",
    params: ["view"],
    views: [
      { id: "OVERVIEW", view: "OVERVIEW", label: "Overview", scopes: [GQL.PermissionScope.Affiliate] },
      { id: "EXPLORE", view: "EXPLORE", label: "Explore", scopes: [GQL.PermissionScope.Affiliate] },
      { id: "DETAILS", view: "DETAILS", label: "Details", scopes: WORKSPACE },
    ],
  },
  {
    id: "intelligence",
    description: "intelligence description",
    headerProps: { "data-tutorial-id": "intelligence-header" },
    params: ["scope"],
    views: [{ id: "intelligence", label: "Intelligence", scopes: [GQL.PermissionScope.Affiliate] }],
    actions: <button type="button">Refresh models</button>,
  },
];

function renderPage({
  user,
  initialView = {},
  defaultSection = "analytics",
  onView,
}: {
  user: { isOwner: boolean; permissionScopes: string[] } | null;
  initialView?: Record<string, string>;
  defaultSection?: string;
  onView?: (view: Record<string, string>) => void;
}) {
  mocks.user = user;
  return render(
    <TestWorkspaceTab initialView={initialView} onView={onView}>
      <DataPage title="Data" defaultSection={defaultSection} sections={SECTIONS}>
        {(section) => <p>content of {section}</p>}
      </DataPage>
    </TestWorkspaceTab>,
  );
}

const supervisor = { isOwner: false, permissionScopes: [GQL.PermissionScope.Affiliate] };
const businessDeveloper = {
  isOwner: false,
  permissionScopes: [GQL.PermissionScope.AffiliateBusinessDeveloper],
};

afterEach(cleanup);

describe("DataPage", () => {
  it("draws one row with the views of every former page, on the route's default page", () => {
    renderPage({ user: supervisor });
    expect(screen.getAllByRole("tablist")).toHaveLength(1);
    expect(screen.getAllByRole("tab").map((tab) => tab.textContent)).toEqual([
      "Overview",
      "Explore",
      "Details",
      "Intelligence",
    ]);
    expect(screen.getByRole("tab", { name: "Overview" }).getAttribute("aria-selected")).toBe("true");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Data");
    expect(screen.getByText("analytics description")).toBeTruthy();
    expect(screen.getByText("content of analytics")).toBeTruthy();
    expect(screen.queryByText("Refresh models")).toBeNull();
  });

  it("leaves a person who only works Details with that one view and no tab row", () => {
    renderPage({ user: businessDeveloper });
    expect(screen.queryByRole("tablist")).toBeNull();
    expect(screen.getByText("content of analytics")).toBeTruthy();
  });

  it("shows the first view the person may see when the address names a page or view they cannot", () => {
    renderPage({ user: businessDeveloper, initialView: { section: "intelligence", view: "OVERVIEW" } });
    expect(screen.getByText("content of analytics")).toBeTruthy();
    expect(screen.queryByText("content of intelligence")).toBeNull();
    expect(screen.queryByText("Refresh models")).toBeNull();
  });

  it("selects the entry the former page's own view parameter names", () => {
    renderPage({ user: supervisor, initialView: { view: "DETAILS" } });
    expect(screen.getByRole("tab", { name: "Details" }).getAttribute("aria-selected")).toBe("true");
  });

  it("opens the other former page with its header and actions, and the route's default page when none is named", () => {
    renderPage({ user: supervisor, initialView: { section: "intelligence" } });
    expect(screen.getByText("content of intelligence")).toBeTruthy();
    expect(screen.getByText("intelligence description")).toBeTruthy();
    expect(screen.getByText("Refresh models")).toBeTruthy();
    expect(document.querySelector('[data-tutorial-id="intelligence-header"]')).not.toBeNull();
    cleanup();
    renderPage({ user: supervisor, defaultSection: "intelligence" });
    expect(screen.getByText("content of intelligence")).toBeTruthy();
  });

  it("writes the former page's own view parameter, leaving the default view out of the address", () => {
    const views: Array<Record<string, string>> = [];
    renderPage({ user: supervisor, onView: (view) => views.push({ ...view }) });
    fireEvent.click(screen.getByRole("tab", { name: "Details" }));
    expect(views.at(-1)).toEqual({ view: "DETAILS" });
    fireEvent.click(screen.getByRole("tab", { name: "Overview" }));
    expect(views.at(-1)).toEqual({});
  });

  it("drops the other page's parameters when the row moves to another former page and back", () => {
    const views: Array<Record<string, string>> = [];
    renderPage({ user: supervisor, initialView: { view: "DETAILS" }, onView: (view) => views.push({ ...view }) });
    fireEvent.click(screen.getByRole("tab", { name: "Intelligence" }));
    expect(views.at(-1)).toEqual({ section: "intelligence" });
    fireEvent.click(screen.getByRole("tab", { name: "Explore" }));
    expect(views.at(-1)).toEqual({ view: "EXPLORE" });
    expect(screen.getByText("content of analytics")).toBeTruthy();
  });

  it("names the page explicitly when the route's default is the other one", () => {
    const views: Array<Record<string, string>> = [];
    renderPage({ user: supervisor, defaultSection: "intelligence", onView: (view) => views.push({ ...view }) });
    fireEvent.click(screen.getByRole("tab", { name: "Overview" }));
    expect(views.at(-1)).toEqual({ section: "analytics" });
  });

  it("keeps the active section when a hosted page writes its own view directly with setView", () => {
    const views: Array<Record<string, string>> = [];
    function ChildWritingView() {
      const { setView } = useWorkspaceTab();
      useEffect(() => {
        setView({ view: "realtime" });
      }, [setView]);
      return <p>content of intelligence</p>;
    }
    mocks.user = supervisor;
    render(
      <TestWorkspaceTab onView={(view) => views.push({ ...view })}>
        <DataPage title="Data" defaultSection="analytics" sections={SECTIONS}>
          {(section) =>
            section === "intelligence" ? <ChildWritingView /> : <p>content of {section}</p>
          }
        </DataPage>
      </TestWorkspaceTab>,
    );
    fireEvent.click(screen.getByRole("tab", { name: "Intelligence" }));
    expect(screen.getByText("content of intelligence")).toBeTruthy();
    expect(views.at(-1)).toEqual({ view: "realtime", section: "intelligence" });
  });
});
