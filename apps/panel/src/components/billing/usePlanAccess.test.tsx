// @vitest-environment jsdom

import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GQL } from "@rivonclaw/core";
import { entityStore } from "../../store/entity-store.js";
import { seedPlan, signOut, TEST_PLAN_CATALOG } from "../../../test/plan-notice-fixtures.js";
import { usePlanFeature, usePlanSubAccounts } from "./usePlanAccess.js";

const client = vi.hoisted(() => ({ query: vi.fn() }));
vi.mock("../../api/apollo-client.js", () => ({ getClient: () => client }));

beforeEach(() => {
  client.query.mockReset();
  client.query.mockImplementation(async ({ query }: { query: { definitions: Array<{ name?: { value: string } }> } }) => {
    const name = query.definitions[0]?.name?.value;
    if (name === "CopilotPlanCatalog") return { data: { copilotPlanCatalog: TEST_PLAN_CATALOG } };
    throw new Error(`unexpected operation ${name}`);
  });
});

afterEach(() => {
  cleanup();
  signOut(entityStore);
});

describe("usePlanFeature", () => {
  it("includes every feature while credit plans are off", () => {
    seedPlan(entityStore, { enabled: false, group: "STARTER" });
    const { result } = renderHook(() => usePlanFeature(GQL.PlanFeature.GmvMaxAds));
    expect(result.current).toEqual({ state: "included" });
    expect(client.query).not.toHaveBeenCalled();
  });

  it("is unknown, and reads the status once, while the switch is not loaded", async () => {
    seedPlan(entityStore, { enabled: null });
    client.query.mockRejectedValue(new Error("status unavailable"));
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const { result } = renderHook(() => usePlanFeature(GQL.PlanFeature.GmvMaxAds));
    expect(result.current).toEqual({ state: "unknown" });
    await waitFor(() => expect(error).toHaveBeenCalled());
    expect(client.query).toHaveBeenCalledTimes(1);
    error.mockRestore();
  });

  it("includes a feature of the plan", () => {
    seedPlan(entityStore, { enabled: true, group: "GROWTH", catalog: true });
    const { result } = renderHook(() => usePlanFeature(GQL.PlanFeature.WmsInventory));
    expect(result.current).toEqual({ state: "included" });
  });

  it("names the smallest group that has a missing feature, from the loaded catalog", () => {
    seedPlan(entityStore, { enabled: true, group: "STARTER", catalog: true });
    const { result } = renderHook(() => usePlanFeature(GQL.PlanFeature.FeishuConnection));
    expect(result.current).toEqual({
      state: "missing",
      currentFeatureGroup: "STARTER",
      requiredFeatureGroup: "PROFESSIONAL",
    });
    expect(client.query).not.toHaveBeenCalled();
  });

  it("loads the catalog once when a missing feature needs it, then names the group", async () => {
    seedPlan(entityStore, { enabled: true, group: "STARTER", catalog: false });
    const first = renderHook(() => usePlanFeature(GQL.PlanFeature.GmvMaxAds));
    const second = renderHook(() => usePlanFeature(GQL.PlanFeature.WmsInventory));
    expect(first.result.current).toMatchObject({ state: "missing", requiredFeatureGroup: null });
    await waitFor(() => expect(first.result.current).toMatchObject({ requiredFeatureGroup: "BUSINESS" }));
    expect(second.result.current).toMatchObject({ requiredFeatureGroup: "GROWTH" });
    expect(client.query).toHaveBeenCalledTimes(1);
  });

  it("follows the status when it is refreshed", () => {
    seedPlan(entityStore, { enabled: true, group: "STARTER", catalog: true });
    const { result } = renderHook(() => usePlanFeature(GQL.PlanFeature.WmsInventory));
    expect(result.current.state).toBe("missing");
    act(() => seedPlan(entityStore, { enabled: true, group: "GROWTH", catalog: true }));
    expect(result.current).toEqual({ state: "included" });
  });
});

describe("usePlanSubAccounts", () => {
  it("does not apply while credit plans are off", () => {
    seedPlan(entityStore, { enabled: false, subAccounts: { active: 5, limit: 0 } });
    const { result } = renderHook(() => usePlanSubAccounts());
    expect(result.current).toMatchObject({ applies: false, reached: false });
  });

  it("counts the slots and reports a reached limit", () => {
    seedPlan(entityStore, { enabled: true, group: "PROFESSIONAL", subAccounts: { active: 2, limit: 3 } });
    const { result } = renderHook(() => usePlanSubAccounts());
    expect(result.current).toEqual({ applies: true, active: 2, limit: 3, reached: false });
    act(() => seedPlan(entityStore, { enabled: true, group: "PROFESSIONAL", subAccounts: { active: 3, limit: 3 } }));
    expect(result.current.reached).toBe(true);
  });
});
