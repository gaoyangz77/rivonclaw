// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { GQL } from "@rivonclaw/core";
import {
  CustomerServiceConversationRow,
  CustomerServiceOrderDraftRow,
} from "./CustomerServiceConversationRow.js";
import { tooltipTextOf } from "../../../../test/tooltip-text.js";

vi.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

const ESCALATION_BADGE = "ecommerce.customerServiceWorkspace.escalationBadge";
const BAD_REVIEW_BADGE = "ecommerce.customerServiceWorkspace.badReviewBadge";
const STATUS_PENDING = "ecommerce.customerServiceWorkspace.conversationStatusPending";
const AFTER_SALE_BADGE = "ecommerce.customerServiceWorkspace.afterSaleBadge";

/**
 * jsdom does not lay out, so the guard verifies the DOM/CSS contract:
 * `.tk-v1-inbox-row-select` never nests interactive `<button>` badges,
 * `.tk-v1-inbox-row-badges` stays left-aligned and wraps without squeezing
 * the buyer name, and `.tk-v1-inbox-row-time` does not shrink.
 */
const WORKSPACE_STYLESHEET = readFileSync(
  resolve(process.cwd(), "src/components/design-system/styles/inbox-row.css"),
  "utf8",
);

let styleElement: HTMLStyleElement;

beforeAll(() => {
  styleElement = document.createElement("style");
  styleElement.textContent = WORKSPACE_STYLESHEET;
  document.head.append(styleElement);
});

afterAll(() => {
  styleElement.remove();
});

afterEach(cleanup);

function conversation(
  overrides: Partial<GQL.CustomerServiceConversationInboxItem> = {},
): GQL.CustomerServiceConversationInboxItem {
  return {
    aiEnabled: true,
    conversationId: "conversation-1",
    shopId: "shop-1",
    isOpen: true,
    openEscalationCount: 0,
    status: GQL.CustomerServiceConversationStatus.Pending,
    buyerNickname: "Alexandra Featherstonehaugh-Worthington",
    latestMessagePreview: "Where is my order?",
    ...overrides,
  };
}

function conversationWithThreeBadges(): GQL.CustomerServiceConversationInboxItem {
  return conversation({
    openEscalationCount: 2,
    recentBadReviews: [
      { reviewId: "review-1" } as unknown as GQL.CustomerServiceProductReviewSummary,
    ],
  });
}

function renderRow(
  item: GQL.CustomerServiceConversationInboxItem,
  handlers: {
    onSelect?: () => void;
    onOpenBadReviews?: () => void;
    onOpenAfterSales?: (orderId: string) => void;
  } = {},
) {
  return render(
    <CustomerServiceConversationRow
      item={item}
      active={false}
      buyerName={item.buyerNickname ?? item.conversationId}
      shopLabel={{ text: "Holylegend", sensitive: true }}
      timeLabel="Sep 5, 10:15"
      onSelect={handlers.onSelect ?? (() => {})}
      onOpenBadReviews={handlers.onOpenBadReviews ?? (() => {})}
      onOpenAfterSales={handlers.onOpenAfterSales ?? (() => {})}
    />,
  );
}

function afterSale(
  overrides: Partial<GQL.CustomerServiceAfterSaleRequestSummary> = {},
): GQL.CustomerServiceAfterSaleRequestSummary {
  return {
    kind: GQL.EcomAfterSaleRequestKind.Refund,
    requestId: "R1",
    orderId: "576000000000000001",
    status: "AWAITING_BUYER_SHIP",
    needsReview: false,
    createTime: 1_796_083_200,
    ...overrides,
  };
}

describe("CustomerServiceConversationRow", () => {
  it("shows no after-sale badge when the buyer has no request in progress", () => {
    renderRow(conversation({ openAfterSaleRequests: [] }));
    expect(screen.queryByText(AFTER_SALE_BADGE)).toBeNull();
  });

  it("opens the order waiting for a decision from the after-sale badge, without selecting", () => {
    const onSelect = vi.fn();
    const onOpenAfterSales = vi.fn();
    const { container } = renderRow(
      conversation({
        openAfterSaleRequests: [
          afterSale({ requestId: "R-new", orderId: "576000000000000002" }),
          afterSale({ requestId: "R-review", orderId: "576000000000000003", needsReview: true }),
        ],
      }),
      { onSelect, onOpenAfterSales },
    );

    const badge = screen.getByText(AFTER_SALE_BADGE);
    expect(badge.tagName).toBe("BUTTON");
    expect(badge.classList.contains("tk-v1-badge-warning")).toBe(true);
    expect(container.querySelector(".tk-v1-inbox-row-select button")).toBeNull();
    fireEvent.click(badge);
    expect(onOpenAfterSales).toHaveBeenCalledWith("576000000000000003");
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("uses the info tone and the newest order when nothing waits for a decision", () => {
    const onOpenAfterSales = vi.fn();
    renderRow(
      conversation({
        openAfterSaleRequests: [
          afterSale({ orderId: "576000000000000004" }),
          afterSale({ requestId: "R2", orderId: "576000000000000005" }),
        ],
      }),
      { onOpenAfterSales },
    );
    const badge = screen.getByText(AFTER_SALE_BADGE);
    expect(badge.classList.contains("tk-v1-badge-info")).toBe(true);
    fireEvent.click(badge);
    expect(onOpenAfterSales).toHaveBeenCalledWith("576000000000000004");
  });

  it("keeps the buyer name legible beside escalation, bad review and status badges", () => {
    const item = conversationWithThreeBadges();
    const { container } = renderRow(item);

    const selectBtn = container.querySelector<HTMLButtonElement>(".tk-v1-inbox-row-select");
    const head = container.querySelector<HTMLElement>(".tk-v1-inbox-row-head");
    const name = head?.querySelector<HTMLElement>("strong");
    const badges = container.querySelector<HTMLElement>(".tk-v1-inbox-row-badges");
    const time = container.querySelector<HTMLElement>(".tk-v1-inbox-row-time");
    expect(selectBtn).not.toBeNull();
    expect(selectBtn?.querySelector("button")).toBeNull();
    expect(head).not.toBeNull();
    expect(name).not.toBeNull();
    expect(badges).not.toBeNull();
    expect(time).not.toBeNull();

    // All three badges are on the row at once without nesting inside the row button.
    expect(badges?.querySelectorAll(".tk-v1-badge")).toHaveLength(3);
    expect(screen.getByText(ESCALATION_BADGE).classList.contains("tk-v1-badge-warning")).toBe(true);
    expect(screen.getByText(BAD_REVIEW_BADGE).classList.contains("tk-v1-badge-danger")).toBe(true);
    expect(screen.getByText(STATUS_PENDING).classList.contains("tk-v1-badge-danger")).toBe(true);

    // The name renders in full and keeps a tooltip for the day it does truncate.
    expect(name?.textContent).toBe(item.buyerNickname);
    expect(tooltipTextOf(name as HTMLElement, { clipped: true })).toBe(item.buyerNickname);
    expect(getComputedStyle(name as HTMLElement).textOverflow).toBe("ellipsis");
    expect(getComputedStyle(time as HTMLElement).flexShrink).toBe("0");

    // The badge group sits consistently left-aligned and wraps cleanly.
    const badgeStyle = getComputedStyle(badges as HTMLElement);
    expect(badgeStyle.display).toBe("flex");
    expect(badgeStyle.flexWrap).toBe("wrap");
    expect(badgeStyle.justifyContent).toBe("flex-start");
  });

  it("renders only the status badge when the conversation has no escalation or bad review", () => {
    const { container } = renderRow(conversation());

    const badges = container.querySelector(".tk-v1-inbox-row-badges");
    expect(badges?.querySelectorAll(".tk-v1-badge")).toHaveLength(1);
    expect(screen.queryByText(ESCALATION_BADGE)).toBeNull();
    expect(screen.queryByText(BAD_REVIEW_BADGE)).toBeNull();
    expect(screen.getByText(STATUS_PENDING)).not.toBeNull();
  });

  it("marks no status on a handled conversation", () => {
    const { container } = renderRow(
      conversation({ status: GQL.CustomerServiceConversationStatus.Resolved }),
    );

    expect(container.querySelectorAll(".tk-v1-inbox-row-badges .tk-v1-badge")).toHaveLength(0);
    expect(screen.queryByText(STATUS_PENDING)).toBeNull();
  });

  it("selects the conversation on click, but opens bad reviews without selecting", () => {
    const onSelect = vi.fn();
    const onOpenBadReviews = vi.fn();
    renderRow(conversationWithThreeBadges(), { onSelect, onOpenBadReviews });

    fireEvent.click(screen.getByText(conversation().buyerNickname!));
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onOpenBadReviews).not.toHaveBeenCalled();

    fireEvent.click(screen.getByText(BAD_REVIEW_BADGE));
    expect(onOpenBadReviews).toHaveBeenCalledTimes(1);
    expect(onSelect).toHaveBeenCalledTimes(1);
  });
});

describe("CustomerServiceOrderDraftRow", () => {
  it("renders like a conversation row with the order details and selects on click", () => {
    const onSelect = vi.fn();
    const { container } = render(
      <CustomerServiceOrderDraftRow
        active
        orderId="order-9"
        shopLabel={{ text: "Shop One", sensitive: false }}
        timeLabel="Nov 4, 10:00"
        statusLabel="Awaiting Shipment"
        amountLabel="$12.50"
        pending={false}
        error={null}
        onSelect={onSelect}
      />,
    );
    const row = container.querySelector('button.tk-v1-inbox-row[data-active="true"]');
    expect(row).toBeTruthy();
    expect(screen.getByText("order-9")).toBeTruthy();
    expect(screen.getByText("Awaiting Shipment")).toBeTruthy();
    expect(
      screen.getByText("ecommerce.customerServiceWorkspace.noMessagesYet · $12.50"),
    ).toBeTruthy();
    fireEvent.click(row!);
    expect(onSelect).toHaveBeenCalledOnce();
  });
});

describe("CustomerServiceOrderDraftRow states", () => {
  const props = {
    active: false,
    orderId: "order-9",
    shopLabel: { text: "Shop One", sensitive: false },
    timeLabel: "-",
    statusLabel: "",
    amountLabel: "",
    onSelect: () => {},
  };
  it("shows the loading text while the conversation is being created", () => {
    render(<CustomerServiceOrderDraftRow {...props} pending error={null} />);
    expect(screen.getByText("common.loading")).toBeTruthy();
  });
  it("shows the backend error on the row", () => {
    render(<CustomerServiceOrderDraftRow {...props} pending={false} error="CS_ORDER_NOT_FOUND" />);
    expect(screen.getByRole("alert").textContent).toBe("CS_ORDER_NOT_FOUND");
  });
});
