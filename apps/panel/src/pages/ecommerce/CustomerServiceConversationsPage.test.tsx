// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GQL } from "@rivonclaw/core";
import { MockedProvider } from "@apollo/client/testing/react";
import { CS_CONVERSATION_MESSAGES_QUERY, ECOMMERCE_GET_PRODUCT_QUERY } from "../../api/shops-queries.js";
import { CustomerServiceWorkspaceModel } from "../../store/models/CustomerServiceWorkspaceModel.js";
import { CustomerServiceConversationsPage } from "./CustomerServiceConversationsPage.js";
import { TestWorkspaceTab } from "../../../test/workspace-tab.js";
import { tooltipTextOf } from "../../../test/tooltip-text.js";

const mocks = vi.hoisted(() => ({ store: {} as Record<string, unknown> }));
vi.mock("../../store/EntityStoreProvider.js", () => ({ useEntityStore: () => mocks.store }));
vi.mock("../../components/Toast.js", () => ({ useToast: () => ({ showToast: vi.fn() }) }));
vi.mock("react-i18next", async (importOriginal) => ({
  ...(await importOriginal<typeof import("react-i18next")>()),
  useTranslation: () => ({ t: (key: string) => key, i18n: { language: "en" } }),
}));

const key = (name: string) => `ecommerce.customerServiceWorkspace.${name}`;
const badReviewConversation = {
  shopId: "shop-1",
  conversationId: "conversation-1",
  buyerNickname: "bad-review-buyer",
  buyerUserId: "buyer-1",
  status: GQL.CustomerServiceConversationStatus.Pending,
  isOpen: true,
  aiEnabled: true,
  openEscalationCount: 0,
  recentBadReviews: [{ id: "review-1", rating: 1 }],
};
const regularConversation = {
  ...badReviewConversation,
  conversationId: "conversation-2",
  buyerNickname: "regular-buyer",
  recentBadReviews: [],
};

function setup(
  filter: "all" | "hasBadReview" = "all",
  options?: {
    shops?: Record<string, unknown>[];
    items?: Record<string, unknown>[];
    messages?: Record<string, unknown>[];
  },
) {
  const query = vi.fn().mockImplementation(async ({ query: document, variables }) => {
    if (document === CS_CONVERSATION_MESSAGES_QUERY) {
      return { data: { ecommerceGetConversationMessages: { items: options?.messages ?? [], nextPageToken: null } } };
    }
    const baseItems = options?.items ?? [badReviewConversation, regularConversation];
    const items = variables?.hasBadReview ? [badReviewConversation] : baseItems;
    return {
      data: {
        ecommerceGetCustomerServiceInbox: { items, totalCount: items.length },
        ecommerceGetConversationOrderIds: [],
      },
    };
  });
  const workspace = CustomerServiceWorkspaceModel.create(
    { conversationBadReviewFilter: filter },
    { apolloClient: { query } as any },
  );
  mocks.store = {
    customerServiceWorkspace: workspace,
    currentUser: { id: "user-1" },
    shops: options?.shops ?? [],
    providerKeys: [],
    fetchShops: vi.fn().mockResolvedValue(undefined),
    ensureShopsLoaded: vi.fn().mockResolvedValue(undefined),
  };
  return { workspace, query };
}

beforeEach(() => vi.clearAllMocks());
afterEach(() => cleanup());

describe("CS conversation bad review filter", () => {
  it("queries and displays only bad-review conversations, and can return to all", async () => {
    const { workspace, query } = setup();
    render(<TestWorkspaceTab><CustomerServiceConversationsPage /></TestWorkspaceTab>);
    await screen.findByText("regular-buyer");
    fireEvent.click(screen.getByRole("button", { name: key("showAdvancedFilters") }));
    fireEvent.click(screen.getByRole("button", { name: key("filterBadReviewState") }));
    fireEvent.click(screen.getByText(key("hasBadReview")));

    await waitFor(() => expect(screen.queryByText("regular-buyer")).toBeNull());
    expect(screen.getByText("bad-review-buyer")).toBeTruthy();
    expect(workspace.conversationBadReviewFilter).toBe("hasBadReview");
    expect(query).toHaveBeenLastCalledWith(expect.objectContaining({
      variables: expect.objectContaining({ hasBadReview: true }),
    }));

    fireEvent.click(screen.getByRole("button", { name: key("filterBadReviewState") }));
    fireEvent.click(screen.getByText(key("badReviewAll")));
    await screen.findByText("regular-buyer");
    expect(workspace.conversationBadReviewFilter).toBe("all");
    expect(query).toHaveBeenLastCalledWith(expect.objectContaining({
      variables: expect.objectContaining({ hasBadReview: undefined }),
    }));
  });

  it("keeps advanced filters visible when returning with a saved bad-review filter", async () => {
    const { query } = setup("hasBadReview");
    render(<TestWorkspaceTab><CustomerServiceConversationsPage /></TestWorkspaceTab>);
    expect(screen.getByRole("button", { name: key("filterBadReviewState") })).toBeTruthy();
    await screen.findByText("bad-review-buyer");
    expect(screen.queryByText("regular-buyer")).toBeNull();
    expect(query).toHaveBeenLastCalledWith(expect.objectContaining({
      variables: expect.objectContaining({ hasBadReview: true }),
    }));
  });
});

describe("CS bulk order search", () => {
  it("pastes newline-separated orders without losing their boundaries and submits the full list", async () => {
    const { workspace, query } = setup();
    render(<TestWorkspaceTab><CustomerServiceConversationsPage /></TestWorkspaceTab>);
    await screen.findByText("regular-buyer");
    const input = screen.getByRole("textbox", { name: key("filterSearch") });
    fireEvent.paste(input, { clipboardData: { getData: () => "576833748427839658\r\n585467690218522028" } });
    expect(workspace.conversationSearchDraft).toBe("576833748427839658,585467690218522028");
    fireEvent.keyDown(input, { key: "Enter" });
    await waitFor(() => expect(query).toHaveBeenLastCalledWith(expect.objectContaining({
      variables: expect.objectContaining({ search: "576833748427839658,585467690218522028" }),
    })));
  });

  it.each([
    ["CS_ORDER_SEARCH_INVALID", "orderSearchInvalid"],
    ["CS_ORDER_SEARCH_LIMIT", "orderSearchTooMany"],
    ["CS_SEARCH_TOO_LONG", "conversationSearchTooLong"],
  ])("localizes the backend validation error %s", async (code, translationKey) => {
    const { query } = setup();
    const error = Object.assign(new Error("Backend validation message"), { errors: [{ extensions: { code } }] });
    query.mockRejectedValue(error);
    render(<TestWorkspaceTab><CustomerServiceConversationsPage /></TestWorkspaceTab>);
    expect((await screen.findByRole("alert")).textContent).toBe(key(translationKey));
    expect(screen.queryByText("Backend validation message")).toBeNull();
  });

  it("submits search when clicking the inline search button", async () => {
    const { query } = setup();
    render(<TestWorkspaceTab><CustomerServiceConversationsPage /></TestWorkspaceTab>);
    await screen.findByText("regular-buyer");
    const input = screen.getByRole("textbox", { name: key("filterSearch") });
    fireEvent.change(input, { target: { value: "order-99" } });
    fireEvent.click(screen.getByRole("button", { name: key("search") }));
    await waitFor(() => expect(query).toHaveBeenLastCalledWith(expect.objectContaining({
      variables: expect.objectContaining({ search: "order-99" }),
    })));
  });
});

describe("CS compact topbar and detail menu", () => {
  it("shows the compact live AI rules badge with full status tooltip and opens the quickstart wizard", async () => {
    setup("all", {
      shops: [{
        id: "shop-1",
        name: "Shop 1",
        authStatus: "AUTHORIZED",
        services: { customerService: { enabled: true, businessPrompt: "Be helpful" } },
      }],
    });
    render(<TestWorkspaceTab><CustomerServiceConversationsPage /></TestWorkspaceTab>);
    await screen.findByText("regular-buyer");
    const rulesBtn = screen.getByRole("button", { name: "onboardingCs.editRulesBtn" });
    expect(tooltipTextOf(rulesBtn as HTMLElement)).toBe("onboardingCs.liveStatusBar");
    fireEvent.click(rulesBtn);
    expect(await screen.findByRole("dialog")).toBeTruthy();
  });

  it("exposes details popover (Escape-closable) and end-session guard inside the detail more menu", async () => {
    const escalated = {
      ...regularConversation,
      conversationId: "conv-esc",
      buyerNickname: "escalated-buyer",
      openEscalationCount: 1,
    };
    setup("all", { items: [escalated, regularConversation] });
    render(<TestWorkspaceTab><CustomerServiceConversationsPage /></TestWorkspaceTab>);

    fireEvent.click(await screen.findByText("escalated-buyer"));
    fireEvent.click(await screen.findByRole("button", { name: "crons.moreActions" }));
    const endDisabledItem = screen.getByRole("menuitem", { name: new RegExp(key("endSession")) }) as HTMLButtonElement;
    expect(endDisabledItem.disabled).toBe(true);
    fireEvent.click(screen.getByRole("menuitem", { name: key("details") }));

    const detailsHeading = screen.getByText(key("conversationDetails"));
    const popover = detailsHeading.closest(".tk-v1-anchored-layer") as HTMLElement;
    expect(popover.hidden).toBe(false);
    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(() => expect(popover.hidden).toBe(true));

    fireEvent.click(screen.getByText("regular-buyer"));
    fireEvent.click(await screen.findByRole("button", { name: "crons.moreActions" }));
    const endEnabledItem = screen.getByRole("menuitem", { name: new RegExp(key("endSession")) }) as HTMLButtonElement;
    expect(endEnabledItem.disabled).toBe(false);
    fireEvent.click(endEnabledItem);
    expect(await screen.findByRole("dialog")).toBeTruthy();
  });
});

describe("CS conversation product card", () => {
  it("shows a buyer's product card as the product, loaded for the conversation's shop, with a View button", async () => {
    const productId = "1729904170688420379";
    setup("all", {
      items: [regularConversation],
      messages: [
        { messageId: "m1", type: "PRODUCT_CARD", text: `Product card shared:\n- Product ID: ${productId};`, createTime: 1, sender: { role: "BUYER", nickname: "buyer" } },
      ],
    });
    const productResult = vi.fn(() => ({ data: { ecommerceGetProduct: null } }));
    render(
      <MockedProvider mocks={[{ request: { query: ECOMMERCE_GET_PRODUCT_QUERY, variables: { shopId: "shop-1", productId } }, result: productResult }]}>
        <TestWorkspaceTab><CustomerServiceConversationsPage /></TestWorkspaceTab>
      </MockedProvider>,
    );
    fireEvent.click(await screen.findByText("regular-buyer"));
    expect(await screen.findByRole("button", { name: "ecommerce.productCard.openProductDetail" })).toBeTruthy();
    expect(screen.getByText(key("productCard"))).toBeTruthy();
    await waitFor(() => expect(productResult).toHaveBeenCalled());
  });
});
