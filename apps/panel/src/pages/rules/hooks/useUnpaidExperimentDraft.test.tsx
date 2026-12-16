// @vitest-environment jsdom

import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const hoisted = vi.hoisted(() => ({ store: { shops: [] as any[] } }));
vi.mock("../../../store/EntityStoreProvider.js", () => ({ useEntityStore: () => hoisted.store }));

import { useUnpaidExperimentDraft } from "./useUnpaidExperimentDraft.js";

beforeEach(() => {
  hoisted.store.shops = [];
});

describe("useUnpaidExperimentDraft", () => {
  it("seeds the draft from the shop's saved control group", () => {
    hoisted.store.shops = [
      {
        id: "a",
        services: {
          customerService: { unpaidOrderReachoutExperiment: { enabled: true, holdoutPercent: 10 } },
        },
      },
    ];
    const { result } = renderHook(() => useUnpaidExperimentDraft("a"));

    expect(result.current.evaluationEnabled).toBe(true);
    expect(result.current.holdoutPercent).toBe("10");
  });

  it("starts off with a 5% share for a shop that never set one, and follows edits", () => {
    hoisted.store.shops = [{ id: "a", services: { customerService: {} } }];
    const { result } = renderHook(() => useUnpaidExperimentDraft("a"));
    expect(result.current.evaluationEnabled).toBe(false);
    expect(result.current.holdoutPercent).toBe("5");

    act(() => result.current.onEvaluationEnabledChange(true));
    act(() => result.current.onHoldoutPercentChange("8"));
    expect(result.current.evaluationEnabled).toBe(true);
    expect(result.current.holdoutPercent).toBe("8");
  });
});
