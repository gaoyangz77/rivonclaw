import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import { TkBadge, TkInboxRow, TkInboxRowButton, TkPrivate } from "../../../components/design-system/index.js";
import type { ShopDisplayLabel } from "../../../lib/shop-display.js";
import { conversationPreviewText } from "./conversation-preview.js";

type Conversation = GQL.CustomerServiceConversationInboxItem;

/**
 * One row of the customer-service inbox list: shop + time, buyer name,
 * latest message preview, and a separate left-aligned badge strip below
 * so interactive badge buttons never nest inside the row selection button.
 */
export function CustomerServiceConversationRow({
  item,
  active,
  buyerName,
  shopLabel,
  timeLabel,
  onSelect,
  onOpenBadReviews,
  onOpenAfterSales,
}: {
  item: Conversation;
  active: boolean;
  buyerName: string;
  shopLabel: ShopDisplayLabel;
  timeLabel: string;
  onSelect: () => void;
  onOpenBadReviews: () => void;
  /** Opens the after-sale workspace at this order's requests. */
  onOpenAfterSales: (orderId: string) => void;
}) {
  const { t } = useTranslation();
  return (
    <TkInboxRow
      active={active}
      onSelect={onSelect}
      meta={
        <TkPrivate as="span" sensitive={shopLabel.sensitive} title={shopLabel.text}>
          {shopLabel.text}
        </TkPrivate>
      }
      time={timeLabel}
      dateTime={
        typeof item.latestMessageTime === "number" && Number.isFinite(item.latestMessageTime)
          ? new Date(item.latestMessageTime * 1000).toISOString()
          : undefined
      }
      title={buyerName}
      preview={conversationPreviewText(item.latestMessageType, item.latestMessagePreview, t)}
      badges={
        <>
          {item.openEscalationCount > 0 && <EscalationStateBadge conversation={item} />}
          <BadReviewBadge conversation={item} onClick={onOpenBadReviews} />
          <AfterSaleBadge conversation={item} onClick={onOpenAfterSales} />
          {/* Only a conversation still waiting for a reply is marked; handled is the normal state. */}
          {item.status === GQL.CustomerServiceConversationStatus.Pending && (
            <TkBadge tone="danger">
              {t("ecommerce.customerServiceWorkspace.conversationStatusPending")}
            </TkBadge>
          )}
        </>
      }
    />
  );
}

/**
 * An order-search hit whose buyer has no conversation yet. It reads like a conversation row
 * (same classes); opening it creates the conversation, then the page shows the normal view.
 */
export function CustomerServiceOrderDraftRow({
  active,
  orderId,
  shopLabel,
  timeLabel,
  statusLabel,
  amountLabel,
  pending,
  error,
  onSelect,
}: {
  active: boolean;
  pending: boolean;
  error: string | null;
  orderId: string;
  shopLabel: ShopDisplayLabel;
  timeLabel: string;
  statusLabel: string;
  amountLabel: string;
  onSelect: () => void;
}) {
  const { t } = useTranslation();
  return (
    <TkInboxRowButton
      active={active}
      busy={pending}
      onSelect={onSelect}
      meta={
        <TkPrivate as="span" sensitive={shopLabel.sensitive} title={shopLabel.text}>
          {shopLabel.text}
        </TkPrivate>
      }
      time={timeLabel}
      title={orderId}
      titleBadges={statusLabel ? <TkBadge tone="info">{statusLabel}</TkBadge> : undefined}
      preview={
        pending
          ? t("common.loading")
          : [t("ecommerce.customerServiceWorkspace.noMessagesYet"), amountLabel]
              .filter(Boolean)
              .join(" · ")
      }
      error={error}
    />
  );
}

export function EscalationStateBadge({
  conversation,
  onClick,
  variant = "list",
}: {
  conversation: Conversation;
  onClick?: () => void;
  variant?: "list" | "detail";
}) {
  const { t } = useTranslation();
  if (!(conversation.openEscalationCount > 0)) return null;
  const label = t("ecommerce.customerServiceWorkspace.escalationBadge");
  if (!onClick) return <TkBadge tone="warning">{label}</TkBadge>;
  return (
    <TkBadge
      tone="warning"
      size={variant === "detail" ? "lg" : "md"}
      aside={variant === "detail" ? t("ecommerce.customerServiceWorkspace.viewEscalationDetails") : undefined}
      aria-label={t("ecommerce.customerServiceWorkspace.openEscalationDetails")}
      title={t("ecommerce.customerServiceWorkspace.openEscalationDetails")}
      onClick={(event) => {
        event.stopPropagation();
        onClick();
      }}
    >
      {label}
    </TkBadge>
  );
}

export function BadReviewBadge({
  conversation,
  onClick,
  variant = "list",
}: {
  conversation: Conversation;
  onClick: () => void;
  variant?: "list" | "detail";
}) {
  const { t } = useTranslation();
  const count = conversation.recentBadReviews?.length ?? 0;
  if (count <= 0) return null;
  return (
    <TkBadge
      tone="danger"
      size={variant === "detail" ? "lg" : "md"}
      count={variant === "detail" && count > 1 ? count : undefined}
      aria-label={t("ecommerce.customerServiceWorkspace.openBadReviewDetails")}
      title={t("ecommerce.customerServiceWorkspace.openBadReviewDetails")}
      onClick={(event) => {
        event.stopPropagation();
        onClick();
      }}
    >
      {t("ecommerce.customerServiceWorkspace.badReviewBadge")}
    </TkBadge>
  );
}

/**
 * The buyer has an after-sale request in progress in this shop (ADR-099 amendment 2026-12-11):
 * warning while one waits for the seller's decision, info otherwise. It opens the after-sale
 * workspace at the order of the newest request, the one waiting for a decision first.
 */
export function AfterSaleBadge({
  conversation,
  onClick,
}: {
  conversation: Conversation;
  onClick: (orderId: string) => void;
}) {
  const { t } = useTranslation();
  const requests = conversation.openAfterSaleRequests ?? [];
  if (requests.length === 0) return null;
  const target = requests.find((request) => request.needsReview) ?? requests[0];
  return (
    <TkBadge
      tone={target.needsReview ? "warning" : "info"}
      title={t("ecommerce.customerServiceWorkspace.openAfterSaleRequests")}
      onClick={(event) => {
        event.stopPropagation();
        onClick(target.orderId);
      }}
    >
      {t("ecommerce.customerServiceWorkspace.afterSaleBadge")}
    </TkBadge>
  );
}
