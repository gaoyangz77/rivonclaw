import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { RefreshIcon } from "../../../components/icons.js";
import {
  TkAnchoredPopoverAccordionItem,
  TkAnchoredPopoverBody,
  TkAnchoredPopoverHead,
  TkAnchoredPopoverState,
  TkButton,
  TkIconButton,
} from "../../../components/design-system/index.js";

export function ConversationOrderList({
  orderIds,
  expandedOrderId,
  loadingIds,
  idsError,
  loadingDetail,
  detailError,
  onToggle,
  onRetryIds,
  onRefresh,
  headerActions,
  children,
}: {
  orderIds: string[];
  expandedOrderId: string | null;
  loadingIds: boolean;
  idsError: string | null;
  loadingDetail: boolean;
  detailError: string | null;
  onToggle: (orderId: string) => void;
  onRetryIds: () => void;
  onRefresh: () => void;
  /** Rendered beside the refresh button of the expanded order. */
  headerActions?: ReactNode;
  children: ReactNode;
}) {
  const { t } = useTranslation();
  return (
    <>
      <TkAnchoredPopoverHead
        title={t("ecommerce.customerServiceWorkspace.orderListTitle", { count: orderIds.length })}
      />
      <TkAnchoredPopoverBody>
        {loadingIds && (
          <TkAnchoredPopoverState>{t("common.loading")}</TkAnchoredPopoverState>
        )}
        {idsError && (
          <TkAnchoredPopoverState tone="error">
            <span>{t("ecommerce.customerServiceWorkspace.ordersLoadFailed")}</span>
            <TkButton variant="secondary" size="sm" type="button" onClick={onRetryIds}>
              {t("ecommerce.customerServiceWorkspace.orderRetry")}
            </TkButton>
          </TkAnchoredPopoverState>
        )}
        {!loadingIds && !idsError && orderIds.length === 0 && (
          <TkAnchoredPopoverState>
            {t("ecommerce.customerServiceWorkspace.ordersEmpty")}
          </TkAnchoredPopoverState>
        )}
        {orderIds.map((orderId) => {
          const expanded = orderId === expandedOrderId;
          return (
            <TkAnchoredPopoverAccordionItem
              key={orderId}
              expanded={expanded}
              regionId={`cs-order-${orderId}`}
              label={<code>{orderId}</code>}
              onToggle={() => onToggle(orderId)}
              actions={
                expanded ? (
                  <>
                    {headerActions}
                    <TkIconButton
                      size="sm"
                      label={t("common.refresh")}
                      onClick={onRefresh}
                      disabled={loadingDetail}
                    >
                      <RefreshIcon size={14} />
                    </TkIconButton>
                  </>
                ) : undefined
              }
            >
              {expanded &&
                (loadingDetail && !children ? (
                  <TkAnchoredPopoverState>{t("common.loading")}</TkAnchoredPopoverState>
                ) : detailError ? (
                  <TkAnchoredPopoverState tone="error">
                    <span>{t("ecommerce.customerServiceWorkspace.orderLoadFailed")}</span>
                    <TkButton
                      variant="secondary"
                      size="sm"
                      type="button"
                      onClick={onRefresh}
                      disabled={loadingDetail}
                    >
                      {t("ecommerce.customerServiceWorkspace.orderRetry")}
                    </TkButton>
                  </TkAnchoredPopoverState>
                ) : (
                  children
                ))}
            </TkAnchoredPopoverAccordionItem>
          );
        })}
      </TkAnchoredPopoverBody>
    </>
  );
}
