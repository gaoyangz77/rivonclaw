// @vitest-environment jsdom

import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const hoisted = vi.hoisted(() => ({ store: { shops: [] as any[] } }));
vi.mock("../../../store/EntityStoreProvider.js", () => ({ useEntityStore: () => hoisted.store }));

import {
  defaultUnpaidReachoutTemplate,
  firstUnpaidReachoutStage,
  useUnpaidReachoutDraft,
} from "./useUnpaidReachoutDraft.js";

beforeEach(() => {
  hoisted.store.shops = [];
});

describe("firstUnpaidReachoutStage", () => {
  it("waits a day in Mexico and three minutes elsewhere, worded for the market", () => {
    expect(firstUnpaidReachoutStage("MX").delayMinutes).toBe("1440");
    expect(firstUnpaidReachoutStage("DE")).toMatchObject({
      enabled: true,
      delayMinutes: "3",
      messageTemplate: defaultUnpaidReachoutTemplate("DE"),
    });
    expect(defaultUnpaidReachoutTemplate("DE")).toContain("Hallo");
    expect(defaultUnpaidReachoutTemplate("US")).toContain("Hi, I noticed");
  });
});

describe("useUnpaidReachoutDraft", () => {
  it("seeds the draft from the shop's saved reminders", () => {
    const stages = [{ id: "s1", enabled: true, delayMinutes: 30, messageTemplate: "Hello" }];
    hoisted.store.shops = [
      {
        id: "a",
        region: "US",
        services: {
          customerService: {
            unpaidOrderReachoutEnabled: true,
            unpaidOrderReachoutStages: stages,
            unpaidOrderReachoutExperiment: { enabled: true, holdoutPercent: 10 },
          },
        },
      },
    ];
    const { result } = renderHook(() => useUnpaidReachoutDraft("a"));

    expect(result.current.enabled).toBe(true);
    expect(result.current.stages).toEqual([
      { id: "s1", enabled: true, delayMinutes: "30", messageTemplate: "Hello" },
    ]);
    expect(result.current.evaluationEnabled).toBe(true);
    expect(result.current.holdoutPercent).toBe("10");
  });

  it("starts from one stage when turned on with none, and keeps existing stages otherwise", () => {
    hoisted.store.shops = [{ id: "a", region: "MX", services: { customerService: {} } }];
    const { result } = renderHook(() => useUnpaidReachoutDraft("a"));
    expect(result.current.enabled).toBe(false);
    expect(result.current.stages).toEqual([]);
    expect(result.current.holdoutPercent).toBe("5");

    act(() => result.current.onEnabledChange(true));
    expect(result.current.enabled).toBe(true);
    expect(result.current.stages).toEqual([firstUnpaidReachoutStage("MX")]);

    act(() => result.current.onStagesChange([{ enabled: true, delayMinutes: "9", messageTemplate: "x" }]));
    act(() => result.current.onEnabledChange(false));
    act(() => result.current.onEnabledChange(true));
    expect(result.current.stages).toEqual([{ enabled: true, delayMinutes: "9", messageTemplate: "x" }]);
  });
});
