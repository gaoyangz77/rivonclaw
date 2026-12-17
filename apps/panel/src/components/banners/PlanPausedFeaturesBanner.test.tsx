// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import i18n from "../../i18n/index.js";
import { entityStore } from "../../store/entity-store.js";
import { seedPlan, signOut } from "../../../test/plan-notice-fixtures.js";
import { PlanPausedFeaturesBanner } from "./PlanPausedFeaturesBanner.js";

beforeEach(async () => {
  await i18n.changeLanguage("zh");
});
afterEach(() => {
  cleanup();
  signOut(entityStore);
});

describe("PlanPausedFeaturesBanner", () => {
  it("names the paused features and opens the plan page", () => {
    seedPlan(entityStore, {
      enabled: true,
      group: "STARTER",
      pausedFeatures: ["DELIVERY_REMINDER", "BAD_REVIEW_FOLLOW_UP"],
    });
    const onNavigate = vi.fn();
    render(<PlanPausedFeaturesBanner onNavigate={onNavigate} />);
    expect(screen.getByText("物流提醒、差评跟进已暂停：")).toBeTruthy();
    expect(screen.getByText("当前套餐不包含这些功能。升级后自动恢复。")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "查看套餐" }));
    expect(onNavigate).toHaveBeenCalledWith("/account/billing");
  });

  it("says the plan expired and offers renewal when a plan lapsed", () => {
    seedPlan(entityStore, {
      enabled: true,
      group: "STARTER",
      pausedFeatures: ["ABANDONED_CART_FOLLOW_UP"],
      lapsedPlanId: "COPILOT_L3",
    });
    const onNavigate = vi.fn();
    render(<PlanPausedFeaturesBanner onNavigate={onNavigate} />);
    expect(screen.getByText("催付已暂停：")).toBeTruthy();
    expect(screen.getByText("套餐已到期。续费后自动恢复。")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "续费" }));
    expect(onNavigate).toHaveBeenCalledWith("/account/billing");
  });

  it("says the Enterprise trial ended and offers the plan table, not renewal", () => {
    seedPlan(entityStore, {
      enabled: true,
      group: "STARTER",
      pausedFeatures: ["ABANDONED_CART_FOLLOW_UP"],
      lapsedPlanId: "COPILOT_ENTERPRISE_TRIAL",
    });
    const onNavigate = vi.fn();
    render(<PlanPausedFeaturesBanner onNavigate={onNavigate} />);
    expect(screen.getByText("催付已暂停：")).toBeTruthy();
    expect(screen.getByText("企业试用已结束。升级后自动恢复。")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "续费" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "查看套餐" }));
    expect(onNavigate).toHaveBeenCalledWith("/account/billing");
  });

  it("tells a member without billing access to ask the owner after a trial ended", () => {
    seedPlan(entityStore, {
      enabled: true,
      group: "STARTER",
      pausedFeatures: ["DELIVERY_REMINDER", "BAD_REVIEW_FOLLOW_UP"],
      lapsedPlanId: "COPILOT_ENTERPRISE_TRIAL",
      isOwner: false,
    });
    render(<PlanPausedFeaturesBanner onNavigate={vi.fn()} />);
    expect(screen.getByText("企业试用已结束。请联系账号所有者升级。")).toBeTruthy();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("tells a member without the plan page to ask the account owner, with no button", () => {
    seedPlan(entityStore, {
      enabled: true,
      group: "STARTER",
      pausedFeatures: ["DELIVERY_REMINDER", "BAD_REVIEW_FOLLOW_UP"],
      isOwner: false,
    });
    render(<PlanPausedFeaturesBanner onNavigate={vi.fn()} />);
    expect(screen.getByText("当前套餐不包含这些功能。请联系账号所有者升级。")).toBeTruthy();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("says \"this feature\" when exactly one feature is paused", () => {
    seedPlan(entityStore, { enabled: true, group: "STARTER", pausedFeatures: ["DELIVERY_REMINDER"] });
    render(<PlanPausedFeaturesBanner onNavigate={vi.fn()} />);
    expect(screen.getByText("当前套餐不包含此功能。升级后自动恢复。")).toBeTruthy();
    expect(screen.queryByText(/这些功能/)).toBeNull();
  });

  it("is hidden with nothing paused, with credit plans off, and before the status is loaded", () => {
    for (const options of [
      { enabled: true as const, group: "GROWTH" as const, pausedFeatures: [] },
      { enabled: false as const, group: "STARTER" as const, pausedFeatures: ["DELIVERY_REMINDER"] },
      { enabled: null, pausedFeatures: ["DELIVERY_REMINDER"] },
    ]) {
      seedPlan(entityStore, options);
      const { container } = render(<PlanPausedFeaturesBanner onNavigate={vi.fn()} />);
      expect(container.textContent).toBe("");
      cleanup();
    }
  });
});
