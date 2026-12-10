// @vitest-environment jsdom

import { cleanup, renderHook, waitFor } from "@testing-library/react";
import { applyPatch } from "mobx-state-tree";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { entityStore } from "../store/entity-store.js";
import { useShopDiagnosticSnapshot } from "./useShopDiagnosticSnapshot.js";

// One client for the whole run, as `ApolloProvider` gives.
const { query, client } = vi.hoisted(() => {
  const query = vi.fn();
  return { query, client: { query } };
});
vi.mock("@apollo/client/react", () => ({ useApolloClient: () => client }));

const SHOP = {
  __typename: "Shop",
  id: "shop-1",
  platform: "TIKTOK_SHOP",
  platformShopId: "p1",
  shopName: "Brightloom",
  authStatus: "AUTHORIZED",
};

beforeEach(() => {
  query.mockResolvedValue({ data: {} });
  entityStore.ingestGraphQLResponse({ shops: [SHOP] });
});
afterEach(() => {
  cleanup();
  query.mockReset();
  applyPatch(entityStore, { op: "replace", path: "/shops", value: [] });
});

describe("useShopDiagnosticSnapshot", () => {
  // The first-run dialog is mounted on every page and stays closed for nearly everyone.
  it("asks nothing while it is not enabled", async () => {
    const { result, rerender } = renderHook(({ enabled }) => useShopDiagnosticSnapshot({ enabled }), {
      initialProps: { enabled: false },
    });
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(query).not.toHaveBeenCalled();
    expect(result.current.snapshot).toBeNull();

    rerender({ enabled: true });
    await waitFor(() => expect(query).toHaveBeenCalledTimes(5));
  });

  it("reads the snapshot on mount by default", async () => {
    renderHook(() => useShopDiagnosticSnapshot());
    await waitFor(() => expect(query).toHaveBeenCalledTimes(5));
  });
});
