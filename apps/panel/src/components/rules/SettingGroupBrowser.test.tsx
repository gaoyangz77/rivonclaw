// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import i18n from "../../i18n/index.js";
import { ROUTE_MAP } from "../../routes.js";
import { TestWorkspaceTab } from "../../../test/workspace-tab.js";
import type { SettingGroupRegistration } from "./setting-group-registration.js";

vi.mock("./RulesLoadGate.js", () => ({
  RulesLoadGate: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));

import { SettingGroupBrowser } from "./SettingGroupBrowser.js";

function fakeEntry(
  group: string,
  label: string,
  extra: Partial<Pick<SettingGroupRegistration, "accountOnly" | "perShop">> = {},
): SettingGroupRegistration {
  return {
    group,
    ...extra,
    ListItem: ({ selected, onSelect }) => (
      <button
        type="button"
        aria-current={selected ? "true" : undefined}
        onClick={onSelect}
      >
        {label}
      </button>
    ),
    Section: () => <div data-testid={`section-${group}`}>{label} Section</div>,
  };
}

const GROUPS: readonly SettingGroupRegistration[] = [
  fakeEntry("CS_AI_ENABLED", "AI Customer Service"),
  fakeEntry("CS_LOGISTICS_REMINDERS", "Logistics reminders"),
  fakeEntry("CS_UNPAID_ORDER_REACHOUT", "Unpaid-order reminders"),
  fakeEntry("CS_AFTER_SALE", "Refund and return"),
  fakeEntry("csUnpaidExperiment", "Unpaid experiments", { perShop: true }),
];

beforeEach(async () => {
  await i18n.changeLanguage("en");
});

afterEach(() => {
  cleanup();
});

describe("SettingGroupBrowser ?group= deep-linking", () => {
  it("declares viewParams: ['group'] on both CS rules and Affiliate rules routes", () => {
    expect(ROUTE_MAP.get("/commerce/customer-service/rules")?.viewParams).toEqual(["group"]);
    expect(ROUTE_MAP.get("/commerce/affiliate/rules")?.viewParams).toEqual(["group"]);
  });

  it("opens directly on the rule group named by the workspace view parameter", () => {
    render(
      <TestWorkspaceTab initialView={{ group: "CS_UNPAID_ORDER_REACHOUT" }}>
        <SettingGroupBrowser groups={GROUPS} />
      </TestWorkspaceTab>,
    );

    expect(screen.getByTestId("section-CS_UNPAID_ORDER_REACHOUT")).toBeTruthy();
    expect(
      screen.getByRole("button", { name: "Unpaid-order reminders" }).getAttribute("aria-current"),
    ).toBe("true");
  });

  it("falls back to the first group when ?group= names an unknown group", () => {
    render(
      <TestWorkspaceTab initialView={{ group: "NON_EXISTENT_GROUP" }}>
        <SettingGroupBrowser groups={GROUPS} />
      </TestWorkspaceTab>,
    );

    expect(screen.getByTestId("section-CS_AI_ENABLED")).toBeTruthy();
  });

  it("updates the workspace view parameter when the user clicks entries in the list", () => {
    let latestView: Record<string, string> = {};
    render(
      <TestWorkspaceTab
        initialView={{ group: "CS_LOGISTICS_REMINDERS" }}
        onView={(view) => {
          latestView = view;
        }}
      >
        <SettingGroupBrowser groups={GROUPS} />
      </TestWorkspaceTab>,
    );

    expect(screen.getByTestId("section-CS_LOGISTICS_REMINDERS")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Refund and return" }));
    expect(screen.getByTestId("section-CS_AFTER_SALE")).toBeTruthy();
    expect(latestView).toEqual({ group: "CS_AFTER_SALE" });

    // Returning to the default first entry clears `group` from the view address.
    fireEvent.click(screen.getByRole("button", { name: "AI Customer Service" }));
    expect(screen.getByTestId("section-CS_AI_ENABLED")).toBeTruthy();
    expect(latestView).toEqual({});
  });

  it("still switches groups cleanly when rendered standalone outside WorkspaceTabProvider", () => {
    render(<SettingGroupBrowser groups={GROUPS} />);
    expect(screen.getByTestId("section-CS_AI_ENABLED")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "Logistics reminders" }));
    expect(screen.getByTestId("section-CS_LOGISTICS_REMINDERS")).toBeTruthy();
  });
});
