// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GQL } from "@rivonclaw/core";
import { ChangelogPage } from "./ChangelogPage.js";

const mocks = vi.hoisted(() => ({
  query: vi.fn(),
  setLastSeen: vi.fn(() => Promise.resolve()),
  settings: { changelogLastSeenAt: "" },
}));

vi.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: "en", resolvedLanguage: "en" },
  }),
}));
// One client for the whole test, as the provider gives one: the hooks depend on its identity.
vi.mock("@apollo/client/react", () => {
  const client = { query: mocks.query };
  return { useApolloClient: () => client };
});
// The store root is one object for the whole app; the hooks depend on its identity.
vi.mock("../../store/RuntimeStatusProvider.js", () => {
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

function entry(id: string, releasedAt: string, extra: Record<string, unknown> = {}) {
  return {
    id,
    kind: GQL.ChangelogEntryKind.Feature,
    area: GQL.ChangelogArea.Affiliate,
    title: `Title ${id}`,
    body: `Body ${id}`,
    releasedAt,
    reportedByViewer: false,
    ...extra,
  };
}

function answer(entries: unknown[]) {
  mocks.query.mockResolvedValueOnce({ data: { changelogEntries: entries } });
}

beforeEach(() => {
  mocks.settings.changelogLastSeenAt = "";
});
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("ChangelogPage (ADR-182)", () => {
  it("lists the entries by day, marks those newer than what was seen, and records the newest as seen", async () => {
    mocks.settings.changelogLastSeenAt = new Date(2026, 11, 17, 12).toISOString();
    answer([
      entry("2026-12-18-b", new Date(2026, 11, 18, 12).toISOString(), { reportedByViewer: true }),
      entry("2026-12-17-a", new Date(2026, 11, 17, 12).toISOString(), { kind: GQL.ChangelogEntryKind.Fix }),
    ]);
    render(<ChangelogPage />);

    expect(await screen.findByText("Title 2026-12-18-b")).toBeTruthy();
    const days = screen.getAllByRole("region");
    expect(days).toHaveLength(2);
    // Only the entry newer than the last-seen mark is new; the day heading counts it.
    expect(screen.getAllByText("changelog.badgeNew")).toHaveLength(1);
    expect(within(days[0]).getByText("changelog.badgeNew")).toBeTruthy();
    expect(within(days[0]).getByText("changelog.badgeReported")).toBeTruthy();
    expect(within(days[0]).getByText("changelog.dayUnread")).toBeTruthy();
    expect(within(days[1]).queryByText("changelog.badgeNew")).toBeNull();
    expect(within(days[1]).getByText("changelog.kind.FIX")).toBeTruthy();
    expect(within(days[0]).getByText("nav.affiliateManagement")).toBeTruthy();

    expect(mocks.query.mock.calls[0][0].variables).toMatchObject({
      channel: GQL.PanelReleaseChannel.Production,
      locale: GQL.AppLocale.En,
      first: 50,
    });
    expect(mocks.setLastSeen).toHaveBeenCalledWith(new Date(2026, 11, 18, 12).toISOString());
  });

  it("marks nothing on a browser that has seen nothing yet, but still records the newest as seen", async () => {
    answer([entry("2026-12-18-b", new Date(2026, 11, 18, 12).toISOString())]);
    render(<ChangelogPage />);
    await screen.findByText("Title 2026-12-18-b");
    expect(screen.queryByText("changelog.badgeNew")).toBeNull();
    expect(mocks.setLastSeen).toHaveBeenCalledTimes(1);
  });

  it("appends the next page after the last entry read, and hides the button after a short page", async () => {
    const page = Array.from({ length: 50 }, (_, index) =>
      entry(`2026-12-18-e${String(index).padStart(2, "0")}`, new Date(2026, 11, 18, 12, 59 - index).toISOString()),
    );
    answer(page);
    answer([entry("2026-12-10-old", new Date(2026, 11, 10, 12).toISOString())]);
    render(<ChangelogPage />);

    fireEvent.click(await screen.findByRole("button", { name: "changelog.loadEarlier" }));
    expect(await screen.findByText("Title 2026-12-10-old")).toBeTruthy();
    expect(mocks.query.mock.calls[1][0].variables).toMatchObject({
      before: page[49].releasedAt,
      beforeId: page[49].id,
      first: 50,
    });
    expect(screen.getAllByRole("listitem")).toHaveLength(51);
    await waitFor(() => expect(screen.queryByRole("button", { name: "changelog.loadEarlier" })).toBeNull());
  });

  it("shows only the empty state, without filters or paging, when nothing was released", async () => {
    answer([]);
    render(<ChangelogPage />);
    expect(await screen.findByText("changelog.emptyTitle")).toBeTruthy();
    expect(screen.queryByRole("search")).toBeNull();
    expect(screen.queryByRole("button", { name: "changelog.loadEarlier" })).toBeNull();
    expect(mocks.setLastSeen).not.toHaveBeenCalled();
  });

  it("says so when the filters match none of the entries read", async () => {
    answer([entry("2026-12-18-b", new Date(2026, 11, 18, 12).toISOString())]);
    render(<ChangelogPage />);
    await screen.findByText("Title 2026-12-18-b");
    // The "reported by you" source filter is the only way to narrow down to nothing here.
    fireEvent.click(screen.getByRole("button", { name: "changelog.sourceLabel" }));
    fireEvent.click(await screen.findByRole("option", { name: "changelog.sourceReported" }));
    expect(await screen.findByText("changelog.noMatchTitle")).toBeTruthy();
  });

  it("offers a retry when the first read fails", async () => {
    mocks.query.mockRejectedValueOnce(new Error("offline"));
    answer([entry("2026-12-18-b", new Date(2026, 11, 18, 12).toISOString())]);
    render(<ChangelogPage />);
    fireEvent.click(await screen.findByRole("button", { name: "changelog.retry" }));
    expect(await screen.findByText("Title 2026-12-18-b")).toBeTruthy();
  });
});
