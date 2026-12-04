// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { GQL } from "@rivonclaw/core";
import { TestWorkspaceTab } from "../../test/workspace-tab.js";
import { DataPage, type DataPageSection } from "./DataPage.js";

const mocks = vi.hoisted(() => ({ user: null as unknown }));

vi.mock("../store/EntityStoreProvider.js", () => ({
  useEntityStore: () => ({ currentUser: mocks.user }),
}));
vi.mock("react-i18next", () => ({ useTranslation: () => ({ t: (key: string) => key }) }));

const SECTIONS: DataPageSection[] = [
  {
    id: "analytics",
    label: "Analytics",
    description: "analytics description",
    headerProps: { "data-tutorial-id": "analytics-header" },
    params: ["view"],
    scopes: [GQL.PermissionScope.Affiliate, GQL.PermissionScope.AffiliateBusinessDeveloper],
  },
  {
    id: "intelligence",
    label: "Intelligence",
    description: "intelligence description",
    headerProps: { "data-tutorial-id": "intelligence-header" },
    params: ["scope"],
    scopes: [GQL.PermissionScope.Affiliate],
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
  it("gives a person who may see both tabs the tab bar and the default tab", () => {
    renderPage({ user: supervisor });
    expect(screen.getAllByRole("tab").map((tab) => tab.textContent)).toEqual([
      "Analytics",
      "Intelligence",
    ]);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Data");
    expect(screen.getByText("analytics description")).toBeTruthy();
    expect(screen.getByText("content of analytics")).toBeTruthy();
    expect(screen.queryByText("Refresh models")).toBeNull();
  });

  it("has no tab the person's scopes do not unlock, and no tab bar for the one that is left", () => {
    renderPage({ user: businessDeveloper });
    expect(screen.queryByRole("tab")).toBeNull();
    expect(screen.queryByRole("tablist")).toBeNull();
    expect(screen.getByText("content of analytics")).toBeTruthy();
  });

  it("shows the default tab, not the hidden one, when the address names a tab the person cannot see", () => {
    renderPage({ user: businessDeveloper, initialView: { section: "intelligence" } });
    expect(screen.getByText("content of analytics")).toBeTruthy();
    expect(screen.queryByText("content of intelligence")).toBeNull();
  });

  it("opens the tab the address names and shows that tab's header", () => {
    renderPage({ user: supervisor, initialView: { section: "intelligence" } });
    expect(screen.getByText("content of intelligence")).toBeTruthy();
    expect(screen.getByText("intelligence description")).toBeTruthy();
    expect(screen.getByText("Refresh models")).toBeTruthy();
    expect(document.querySelector('[data-tutorial-id="intelligence-header"]')).not.toBeNull();
  });

  it("opens the route's default tab when the address names none", () => {
    renderPage({ user: supervisor, defaultSection: "intelligence" });
    expect(screen.getByText("content of intelligence")).toBeTruthy();
  });

  it("keeps the default tab out of the address and drops the other tab's parameters on a switch", () => {
    const views: Array<Record<string, string>> = [];
    renderPage({
      user: supervisor,
      initialView: { view: "DETAILS" },
      onView: (view) => views.push({ ...view }),
    });
    fireEvent.click(screen.getByRole("tab", { name: "Intelligence" }));
    expect(views.at(-1)).toEqual({ section: "intelligence" });
    expect(screen.getByText("content of intelligence")).toBeTruthy();
    fireEvent.click(screen.getByRole("tab", { name: "Analytics" }));
    expect(views.at(-1)).toEqual({});
  });
});
