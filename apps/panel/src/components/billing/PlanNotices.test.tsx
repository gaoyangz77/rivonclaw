// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GQL } from "@rivonclaw/core";
import i18n from "../../i18n/index.js";
import { entityStore } from "../../store/entity-store.js";
import { featureRefusal, limitRefusal, seedPlan, signOut } from "../../../test/plan-notice-fixtures.js";
import {
  PlanFeatureNotice,
  PlanRefusalAlert,
  PlanSubAccountCounter,
  PlanSubAccountLimitNotice,
  isPlanRefusal,
} from "./PlanNotices.js";

const openPanelRoute = vi.hoisted(() => vi.fn());
vi.mock("../../lib/open-route.js", () => ({ openPanelRoute }));

beforeEach(async () => {
  await i18n.changeLanguage("en");
  openPanelRoute.mockReset();
  // An unknown switch makes a notice read the status; there is no backend here, and the failed read is logged.
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  vi.restoreAllMocks();
  cleanup();
  signOut(entityStore);
});

const STARTER_MISSING = "Starter doesn't include this feature. Upgrade to Growth or higher to unlock it.";

describe("PlanFeatureNotice", () => {
  it("names the group the feature needs and opens the plan page for a person who can", () => {
    seedPlan(entityStore, { enabled: true, group: "STARTER", catalog: true });
    render(<PlanFeatureNotice feature={GQL.PlanFeature.WmsInventory} />);
    expect(screen.getByText("Not included in your plan")).toBeTruthy();
    expect(screen.getByText(STARTER_MISSING)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "View plans" }));
    expect(openPanelRoute).toHaveBeenCalledWith("/account/billing");
  });

  it("tells a person without the billing entry to ask the account owner, with no button", () => {
    seedPlan(entityStore, { enabled: true, group: "STARTER", catalog: true, isOwner: false });
    render(<PlanFeatureNotice feature={GQL.PlanFeature.WmsInventory} />);
    expect(
      screen.getByText(`${STARTER_MISSING} Ask the account owner to upgrade the plan.`),
    ).toBeTruthy();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("gives a whole-page notice the page's name", () => {
    seedPlan(entityStore, { enabled: true, group: "STARTER", catalog: true });
    render(<PlanFeatureNotice feature={GQL.PlanFeature.WmsInventory} subject="Inventory" />);
    expect(screen.getByText("Inventory: Not included in your plan")).toBeTruthy();
  });

  it("renders nothing when the plan includes the feature, credit plans are off, or the switch is unknown", () => {
    for (const options of [
      { enabled: true as boolean | null, group: "BUSINESS" as const },
      { enabled: false as boolean | null, group: "STARTER" as const },
      { enabled: null as boolean | null },
    ]) {
      seedPlan(entityStore, { ...options, catalog: true });
      const { container } = render(<PlanFeatureNotice feature={GQL.PlanFeature.GmvMaxAds} />);
      expect(container.firstChild).toBeNull();
      cleanup();
    }
  });
});

describe("sub-account notices", () => {
  it("shows the counter only while credit plans are on", () => {
    seedPlan(entityStore, { enabled: true, group: "PROFESSIONAL", subAccounts: { active: 2, limit: 3 } });
    render(<PlanSubAccountCounter />);
    expect(screen.getByText("Team members 2 / 3")).toBeTruthy();
    cleanup();
    seedPlan(entityStore, { enabled: false, subAccounts: { active: 2, limit: 3 } });
    const { container } = render(<PlanSubAccountCounter />);
    expect(container.firstChild).toBeNull();
  });

  it("states the limit once it is reached, from the start on a limit of 0", () => {
    seedPlan(entityStore, { enabled: true, group: "PROFESSIONAL", subAccounts: { active: 3, limit: 3 } });
    render(<PlanSubAccountLimitNotice />);
    expect(screen.getByText("Plan limit reached")).toBeTruthy();
    expect(screen.getByText("Your plan includes 3 team members, and 3 are currently in use.")).toBeTruthy();
    cleanup();
    seedPlan(entityStore, { enabled: true, group: "STARTER", subAccounts: { active: 0, limit: 0 } });
    render(<PlanSubAccountLimitNotice />);
    expect(screen.getByText("Your plan includes 0 team members, and 0 are currently in use.")).toBeTruthy();
  });

  it("says nothing while a slot is free or credit plans are off", () => {
    seedPlan(entityStore, { enabled: true, group: "PROFESSIONAL", subAccounts: { active: 1, limit: 3 } });
    expect(render(<PlanSubAccountLimitNotice />).container.firstChild).toBeNull();
    cleanup();
    seedPlan(entityStore, { enabled: false, subAccounts: { active: 9, limit: 3 } });
    expect(render(<PlanSubAccountLimitNotice />).container.firstChild).toBeNull();
  });
});

describe("PlanRefusalAlert", () => {
  it("renders the backend's refusal as the plan notice, naming the groups it carries", () => {
    seedPlan(entityStore, { enabled: true, group: "STARTER" });
    render(<PlanRefusalAlert error={featureRefusal("WMS_INVENTORY")} />);
    expect(screen.getByText(STARTER_MISSING)).toBeTruthy();
    expect(screen.getByRole("button", { name: "View plans" })).toBeTruthy();
  });

  it("renders a limit refusal, and nothing for another error", () => {
    seedPlan(entityStore, { enabled: true, group: "STARTER", isOwner: false });
    render(<PlanRefusalAlert error={limitRefusal(3, 3)} />);
    expect(
      screen.getByText("Your plan includes 3 team members, and 3 are currently in use. Ask the account owner to upgrade the plan."),
    ).toBeTruthy();
    cleanup();
    expect(render(<PlanRefusalAlert error={new Error("boom")} />).container.firstChild).toBeNull();
    expect(isPlanRefusal(new Error("boom"))).toBe(false);
    expect(isPlanRefusal(limitRefusal(3, 3))).toBe(true);
  });
});
