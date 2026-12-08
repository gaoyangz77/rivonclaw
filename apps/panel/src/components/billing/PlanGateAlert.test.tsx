// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import i18n from "../../i18n/index.js";
import { PlanGateAlert, openPlanBillingPage } from "./PlanGateAlert.js";

afterEach(cleanup);
beforeEach(async () => {
  await i18n.changeLanguage("en");
});

const failure = (exception: Record<string, unknown>) => ({
  errors: [{ extensions: { code: "INTERNAL_SERVER_ERROR", exception: { upgradeRequired: true, ...exception } } }],
});

describe("PlanGateAlert", () => {
  it("names the feature group a missing feature needs, with a way to the plans", () => {
    const onViewPlans = vi.fn();
    render(
      <PlanGateAlert
        error={failure({
          resource: "WMS_INVENTORY",
          resourceType: "planFeature",
          currentFeatureGroup: "STARTER",
          requiredFeatureGroup: "GROWTH",
        })}
        onViewPlans={onViewPlans}
      />,
    );
    expect(screen.getByText("Not included in your plan")).toBeTruthy();
    expect(screen.getByText("Starter doesn't include this feature. Upgrade to Growth or higher to unlock it.")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "View plans" }));
    expect(onViewPlans).toHaveBeenCalledTimes(1);
  });

  it("states a reached sub-account limit", () => {
    render(
      <PlanGateAlert
        error={failure({ resource: "SUB_ACCOUNT_LIMIT", resourceType: "planLimit", limit: 3, active: 3 })}
      />,
    );
    expect(screen.getByText("Plan limit reached")).toBeTruthy();
    expect(screen.getByText("Your plan includes 3 team members, and 3 are currently in use.")).toBeTruthy();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("renders nothing for an error that is not a plan refusal", () => {
    const { container } = render(<PlanGateAlert error={new Error("boom")} />);
    expect(container.firstChild).toBeNull();
  });

  it("opens the plan page through the Panel's route event", () => {
    const handler = vi.fn();
    window.addEventListener("rivonclaw:open-route", handler);
    openPlanBillingPage();
    window.removeEventListener("rivonclaw:open-route", handler);
    expect((handler.mock.calls[0][0] as CustomEvent).detail).toEqual({ path: "/account/billing", view: undefined });
  });
});
