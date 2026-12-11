// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { types } from "mobx-state-tree";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GQL } from "@rivonclaw/core";
import { CustomerServiceWorkspaceModel } from "../../store/models/CustomerServiceWorkspaceModel.js";
import { CS_CONVERSATION_INBOX_COUNTS_QUERY } from "../../api/shops-queries.js";
import { CustomerServiceConversationsPage } from "./CustomerServiceConversationsPage.js";
import { TestWorkspaceTab } from "../../../test/workspace-tab.js";

const mocks = vi.hoisted(() => ({ store: {} as Record<string, unknown> }));
vi.mock("../../api/client.js", () => ({
  fetchJson: vi.fn().mockResolvedValue({}),
  fetchVoid: vi.fn().mockResolvedValue(undefined),
}));
vi.mock("../../store/EntityStoreProvider.js", () => ({ useEntityStore: () => mocks.store }));
vi.mock("../../components/Toast.js", () => ({ useToast: () => ({ showToast: vi.fn() }) }));
vi.mock("react-i18next", async (importOriginal) => ({
  ...(await importOriginal<typeof import("react-i18next")>()),
  useTranslation: () => ({ t: (key: string) => key, i18n: { language: "en" } }),
}));

const key = (name: string) => `ecommerce.customerServiceWorkspace.${name}`;

function setup(counts: unknown) {
  const query = vi.fn(async ({ query: document }: { query: unknown }) => {
    if (document === CS_CONVERSATION_INBOX_COUNTS_QUERY) {
      return { data: { ecommerceGetCustomerServiceInboxCounts: counts } };
    }
    return { data: { ecommerceGetCustomerServiceInbox: { items: [], totalCount: 0 } } };
  });
  const Root = types
    .model({
      shops: types.frozen<unknown[]>([]),
      customerServiceWorkspace: CustomerServiceWorkspaceModel,
    })
    .volatile(() => ({
      currentUser: { id: "user-1" },
      providerKeys: [] as unknown[],
      fetchShops: vi.fn().mockResolvedValue(undefined),
      ensureShopsLoaded: vi.fn().mockResolvedValue(undefined),
    }));
  const root = Root.create(
    { shops: [], customerServiceWorkspace: {} },
    { apolloClient: { query, mutate: vi.fn() } as any },
  );
  mocks.store = root as unknown as Record<string, unknown>;
  return { root, query };
}

beforeEach(() => vi.clearAllMocks());
afterEach(cleanup);

describe("CS conversation category tabs", () => {
  it("shows the four tabs with their counts", async () => {
    setup({ all: 9, escalated: 2, pending: 4, resolved: 5 });
    render(<TestWorkspaceTab><CustomerServiceConversationsPage /></TestWorkspaceTab>);
    const tabs = await screen.findAllByRole("tab");
    expect(tabs.map((tab) => tab.textContent)).toEqual([
      `${key("conversationTabAll")}`,
      `${key("conversationTabEscalated")}`,
      `${key("conversationTabPending")}`,
      `${key("conversationTabResolved")}`,
    ].map((label, index) => `${label}${[9, 2, 4, 5][index]}`));
  });

  it("dims the list with a spinner while it reloads", async () => {
    const { query } = setup({ all: 9, escalated: 2, pending: 4, resolved: 5 });
    query.mockImplementation(() => new Promise(() => {}));
    const { container } = render(<TestWorkspaceTab><CustomerServiceConversationsPage /></TestWorkspaceTab>);
    // The first-run banner is also a status region, so pick the loading one by its text.
    expect((await screen.findByText("common.loading")).closest('[role="status"]')).not.toBeNull();
    expect(container.querySelector(".cs-conversation-list")?.getAttribute("aria-busy")).toBe("true");
  });

  it("says so when the counts fail to load", async () => {
    setup(null);
    render(<TestWorkspaceTab><CustomerServiceConversationsPage /></TestWorkspaceTab>);
    expect(await screen.findByText(key("conversationCountsLoadFailed"))).toBeTruthy();
  });

  it("switches the category and refetches the list when a tab is clicked", async () => {
    const { root, query } = setup({ all: 9, escalated: 2, pending: 4, resolved: 5 });
    render(<TestWorkspaceTab><CustomerServiceConversationsPage /></TestWorkspaceTab>);
    fireEvent.click(await screen.findByRole("tab", { name: new RegExp(key("conversationTabPending")) }));
    await waitFor(() =>
      expect((root as any).customerServiceWorkspace.conversationCategory).toBe("pending"),
    );
    await waitFor(() =>
      expect(
        query.mock.calls.some(
          ([options]) =>
            (options as any).variables?.status === GQL.CustomerServiceConversationStatus.Pending,
        ),
      ).toBe(true),
    );
  });

  it("opens on the category the address names and asks for that list first", async () => {
    const { root, query } = setup({ all: 9, escalated: 2, pending: 4, resolved: 5 });
    const seen: Array<Record<string, string>> = [];
    render(
      <TestWorkspaceTab
        initialView={{ view: "pending", shop: "shop-1", conversation: "conv-9" }}
        onView={(view) => seen.push(view)}
      >
        <CustomerServiceConversationsPage />
      </TestWorkspaceTab>,
    );
    const workspace = (root as any).customerServiceWorkspace;
    expect(workspace.conversationCategory).toBe("pending");
    const firstInbox = query.mock.calls.find(
      ([options]) => (options as any).query !== CS_CONVERSATION_INBOX_COUNTS_QUERY,
    )!;
    expect((firstInbox[0] as any).variables.status).toBe(GQL.CustomerServiceConversationStatus.Pending);
    // The linked conversation is not in the list that came back: it is not kept, and the address
    // says what is on screen.
    await waitFor(() => expect(workspace.conversationsLoading).toBe(false));
    expect(workspace.selectedConversationId).toBeNull();
    await waitFor(() => expect(seen[seen.length - 1]).toEqual({ view: "pending" }));
  });

  it("leaves an order another page just asked for alone, whatever the address says", async () => {
    const { root } = setup({ all: 9, escalated: 2, pending: 4, resolved: 5 });
    const workspace = (root as any).customerServiceWorkspace;
    workspace.focusConversationOrder("order-1");
    render(
      <TestWorkspaceTab initialView={{ view: "resolved" }}>
        <CustomerServiceConversationsPage />
      </TestWorkspaceTab>,
    );
    expect(workspace.conversationCategory).toBe("all");
    expect(workspace.conversationSearch).toBe("order-1");
  });

  it("opens on the escalated tab when the address names none", async () => {
    const { root, query } = setup({ all: 9, escalated: 2, pending: 4, resolved: 5 });
    render(<TestWorkspaceTab><CustomerServiceConversationsPage /></TestWorkspaceTab>);
    expect((root as any).customerServiceWorkspace.conversationCategory).toBe("escalated");
    const firstInbox = query.mock.calls.find(
      ([options]) => (options as any).query !== CS_CONVERSATION_INBOX_COUNTS_QUERY,
    )!;
    expect((firstInbox[0] as any).variables.escalation).toBe(
      GQL.CustomerServiceConversationEscalationFilter.Open,
    );
  });

  it("opens on the all tab when the address says view=all", async () => {
    const { root } = setup({ all: 9, escalated: 2, pending: 4, resolved: 5 });
    render(
      <TestWorkspaceTab initialView={{ view: "all" }}>
        <CustomerServiceConversationsPage />
      </TestWorkspaceTab>,
    );
    expect((root as any).customerServiceWorkspace.conversationCategory).toBe("all");
  });

  it("puts the category the person picks into the address", async () => {
    setup({ all: 9, escalated: 2, pending: 4, resolved: 5 });
    const seen: Array<Record<string, string>> = [];
    render(
      <TestWorkspaceTab onView={(view) => seen.push(view)}>
        <CustomerServiceConversationsPage />
      </TestWorkspaceTab>,
    );
    expect(seen[seen.length - 1]).toEqual({});
    fireEvent.click(await screen.findByRole("tab", { name: new RegExp(key("conversationTabPending")) }));
    await waitFor(() => expect(seen[seen.length - 1]).toEqual({ view: "pending" }));
    fireEvent.click(await screen.findByRole("tab", { name: new RegExp(key("conversationTabAll")) }));
    await waitFor(() => expect(seen[seen.length - 1]).toEqual({ view: "all" }));
    fireEvent.click(await screen.findByRole("tab", { name: new RegExp(key("conversationTabEscalated")) }));
    await waitFor(() => expect(seen[seen.length - 1]).toEqual({}));
  });
});
