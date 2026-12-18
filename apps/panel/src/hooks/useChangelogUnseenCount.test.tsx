// @vitest-environment jsdom

import { cleanup, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useChangelogUnseenCount } from "./useChangelogUnseenCount.js";

const mocks = vi.hoisted(() => ({
  query: vi.fn(),
  setLastSeen: vi.fn(() => Promise.resolve()),
  settings: { changelogLastSeenAt: "" },
}));

vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string) => key, i18n: { language: "zh" } }),
}));
// One client for the whole test, as the provider gives one: the hooks depend on its identity.
vi.mock("@apollo/client/react", () => {
  const client = { query: mocks.query };
  return { useApolloClient: () => client };
});
// The store root is one object for the whole app; the hooks depend on its identity.
vi.mock("../store/RuntimeStatusProvider.js", () => {
  const runtimeStatus = {
    appSettings: {
      get changelogLastSeenAt() {
        return mocks.settings.changelogLastSeenAt;
      },
      setChangelogLastSeenAt: mocks.setLastSeen,
    },
  };
  return { useRuntimeStatus: () => runtimeStatus };
});

const NEWEST = "2026-12-18T10:00:00.000Z";
const OLDER = "2026-12-17T10:00:00.000Z";

function answer(...releasedAts: string[]) {
  mocks.query.mockResolvedValueOnce({ data: { changelogEntries: releasedAts.map((releasedAt) => ({ releasedAt })) } });
}

beforeEach(() => {
  mocks.settings.changelogLastSeenAt = "";
});
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("useChangelogUnseenCount (ADR-182)", () => {
  it("reads nothing while signed out", () => {
    const { result } = renderHook(() => useChangelogUnseenCount(null));
    expect(result.current).toBe(0);
    expect(mocks.query).not.toHaveBeenCalled();
  });

  it("counts the entries newer than the last-seen mark", async () => {
    mocks.settings.changelogLastSeenAt = OLDER;
    answer(NEWEST, OLDER, "2026-12-01T00:00:00.000Z");
    const { result } = renderHook(() => useChangelogUnseenCount("u1"));
    await waitFor(() => expect(result.current).toBe(1));
    expect(mocks.query.mock.calls[0][0].variables).toMatchObject({ first: 100, locale: "ZH" });
    expect(mocks.setLastSeen).not.toHaveBeenCalled();
  });

  it("shows no count to a first-time visitor and marks everything released so far as seen", async () => {
    answer(NEWEST, OLDER);
    const { result } = renderHook(() => useChangelogUnseenCount("u1"));
    await waitFor(() => expect(mocks.setLastSeen).toHaveBeenCalledWith(NEWEST));
    expect(result.current).toBe(0);
  });

  it("logs a failed read and shows no count", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    mocks.query.mockRejectedValueOnce(new Error("offline"));
    const { result } = renderHook(() => useChangelogUnseenCount("u1"));
    await waitFor(() => expect(log).toHaveBeenCalled());
    expect(result.current).toBe(0);
    log.mockRestore();
  });
});
