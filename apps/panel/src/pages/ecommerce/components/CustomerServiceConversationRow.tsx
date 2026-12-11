import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import { TkBadge, TkPrivate } from "../../../components/design-system/index.js";
import type { ShopDisplayLabel } from "../../../lib/shop-display.js";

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
    <div className={active ? "cs-conversation-row active" : "cs-conversation-row"}>
      <button
        className="cs-conversation-row-select"
        type="button"
        aria-pressed={active}
        onClick={onSelect}
      >
        <span className="cs-conversation-meta">
          <TkPrivate as="span" sensitive={shopLabel.sensitive} title={shopLabel.text}>
            {shopLabel.text}
          </TkPrivate>
          <time
            className="cs-conversation-time"
            dateTime={
              typeof item.latestMessageTime === "number" && Number.isFinite(item.latestMessageTime)
                ? new Date(item.latestMessageTime * 1000).toISOString()
                : undefined
            }
          >
            {timeLabel}
          </time>
        </span>
        <span className="cs-conversation-row-head">
          <strong title={buyerName}>{buyerName}</strong>
        </span>
        <span className="cs-conversation-preview">{conversationPreview(item, t)}</span>
      </button>
      <span className="cs-conversation-badges">
        {item.openEscalationCount > 0 && <EscalationStateBadge conversation={item} />}
        <BadReviewBadge conversation={item} onClick={onOpenBadReviews} />
        <AfterSaleBadge conversation={item} onClick={onOpenAfterSales} />
        <TkBadge
          tone={
            item.status === GQL.CustomerServiceConversationStatus.Pending ? "warning" : "info"
          }
        >
          {conversationStatusLabel(item.status, t)}
        </TkBadge>
      </span>
    </div>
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
    <button
      className={active ? "cs-conversation-row cs-conversation-row-draft active" : "cs-conversation-row cs-conversation-row-draft"}
      type="button"
      aria-busy={pending}
      onClick={onSelect}
    >
      <span className="cs-conversation-meta">
        <TkPrivate as="span" sensitive={shopLabel.sensitive} title={shopLabel.text}>
          {shopLabel.text}
        </TkPrivate>
        <time className="cs-conversation-time">{timeLabel}</time>
      </span>
      <span className="cs-conversation-row-head">
        <strong title={orderId}>{orderId}</strong>
        <span className="cs-conversation-badges">
          {statusLabel && <TkBadge tone="info">{statusLabel}</TkBadge>}
        </span>
      </span>
      <span className="cs-conversation-preview">
        {pending
          ? t("common.loading")
          : [t("ecommerce.customerServiceWorkspace.noMessagesYet"), amountLabel]
              .filter(Boolean)
              .join(" · ")}
      </span>
      {error && (
        <span className="form-error" role="alert">
          {error}
        </span>
      )}
    </button>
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
  if (!onClick) {
    return <span className="tk-v1-badge tk-v1-badge-warning cs-open-escalation-badge">{label}</span>;
  }
  const className =
    variant === "detail"
      ? "tk-v1-badge tk-v1-badge-warning tk-v1-badge-action cs-open-escalation-badge cs-open-escalation-button cs-open-escalation-button-detail"
      : "tk-v1-badge tk-v1-badge-warning tk-v1-badge-action cs-open-escalation-badge cs-open-escalation-button";
  return (
    <button
      className={className}
      type="button"
      aria-label={t("ecommerce.customerServiceWorkspace.openEscalationDetails")}
      title={t("ecommerce.customerServiceWorkspace.openEscalationDetails")}
      onClick={(event) => {
        event.stopPropagation();
        onClick();
      }}
    >
      {label}
      {variant === "detail" && (
        <span className="cs-open-escalation-action-label">
          {t("ecommerce.customerServiceWorkspace.viewEscalationDetails")}
        </span>
      )}
    </button>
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
  const className =
    variant === "detail"
      ? "tk-v1-badge tk-v1-badge-danger tk-v1-badge-action cs-bad-review-badge cs-bad-review-button cs-bad-review-button-detail"
      : "tk-v1-badge tk-v1-badge-danger tk-v1-badge-action cs-bad-review-badge cs-bad-review-button";
  return (
    <button
      className={className}
      type="button"
      aria-label={t("ecommerce.customerServiceWorkspace.openBadReviewDetails")}
      title={t("ecommerce.customerServiceWorkspace.openBadReviewDetails")}
      onClick={(event) => {
        event.stopPropagation();
        onClick();
      }}
    >
      {t("ecommerce.customerServiceWorkspace.badReviewBadge")}
      {variant === "detail" && count > 1 && <span className="cs-bad-review-count">{count}</span>}
    </button>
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

function conversationStatusLabel(
  status: GQL.CustomerServiceConversationStatus,
  t: (key: string) => string,
): string {
  if (status === GQL.CustomerServiceConversationStatus.Resolved)
    return t("ecommerce.customerServiceWorkspace.conversationStatusReplied");
  return t("ecommerce.customerServiceWorkspace.conversationStatusPending");
}

function conversationPreview(item: Conversation, t: (key: string) => string): string {
  if (item.latestMessageType === "ESCALATION")
    return t("ecommerce.customerServiceWorkspace.noPreview");
  return item.latestMessagePreview || t("ecommerce.customerServiceWorkspace.noPreview");
}
