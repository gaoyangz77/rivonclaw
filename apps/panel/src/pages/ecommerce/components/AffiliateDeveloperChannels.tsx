import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import { UserIcon } from "../../../components/icons.js";
import { Select } from "../../../components/inputs/Select.js";
import { TkButton } from "../../../components/design-system/index.js";

/** The select value that stands for "no BD" in an account owner picker. */
export const UNASSIGNED_ID = "__UNASSIGNED__";

export type ChannelAccount = {
  id: string;
  businessDeveloperId?: string | null;
  status: string;
  displayName?: string | null;
  phoneNumber?: string | null;
  emailAddress?: string | null;
  lastError?: string | null;
};

export function ChannelCount({ total, unhealthy }: { total: number; unhealthy: number }) {
  return (
    <span className={`affiliate-bd-channel-count ${unhealthy > 0 ? "has-warning" : ""}`}>
      <strong>{total}</strong>
      {unhealthy > 0 && <small>{unhealthy}</small>}
    </span>
  );
}

export function ChannelAccountRows({
  channel,
  accounts,
  ownerOptions,
  onOwnerChange,
  onTransfer,
  onReconnect,
  preferredAccountId,
  onSetPreferred,
  preferredBusy,
  t,
}: {
  channel: "WHATSAPP" | "EMAIL";
  accounts: ChannelAccount[];
  ownerOptions?: Array<{ value: string; label: string }>;
  onOwnerChange?: (channel: "WHATSAPP" | "EMAIL", accountId: string, ownerId: string) => void;
  onTransfer?: (channel: "WHATSAPP" | "EMAIL", account: ChannelAccount) => void;
  onReconnect?: (accountId: string) => void;
  preferredAccountId?: string | null;
  onSetPreferred?: (channel: "WHATSAPP" | "EMAIL", accountId: string) => void;
  preferredBusy?: boolean;
  t: ReturnType<typeof useTranslation>["t"];
}) {
  return (
    <>
      {accounts.map((account) => {
        const address = account.phoneNumber || account.emailAddress;
        const statusLabel =
          channel === "WHATSAPP"
            ? t(`ecommerce.affiliateWorkspace.whatsapp.status.${account.status}`, {
                defaultValue: account.status,
              })
            : t(`ecommerce.affiliateWorkspace.email.status.${account.status.toLowerCase()}`, {
                defaultValue: account.status,
              });
        const preferred = preferredAccountId === account.id;
        return (
          <div className="affiliate-channel-row" key={account.id}>
            <span className="affiliate-channel-kind">
              {channel === "WHATSAPP" ? "WhatsApp" : "Outlook"}
            </span>
            <div className="affiliate-channel-account-identity">
              <span className="affiliate-channel-account-avatar">
                <UserIcon />
              </span>
              <div>
                <strong>
                  {account.displayName || address || t("ecommerce.affiliateTeam.unnamedAccount")}
                </strong>
                {address && account.displayName && <small>{address}</small>}
                {account.lastError && (
                  <small className="affiliate-channel-error-reason">{account.lastError}</small>
                )}
              </div>
            </div>
            <span className={`affiliate-channel-health ${account.status.toLowerCase()}`}>
              {statusLabel}
            </span>
            {onSetPreferred && (
              <button
                className={`affiliate-channel-preferred ${preferred ? "is-preferred" : ""}`}
                type="button"
                onClick={() => onSetPreferred(channel, account.id)}
                disabled={preferredBusy || preferred}
                aria-pressed={preferred}
              >
                <span aria-hidden="true">★</span>
                {preferred
                  ? t("ecommerce.affiliateTeam.preferredAccount", { defaultValue: "Preferred" })
                  : t("ecommerce.affiliateTeam.makePreferred", { defaultValue: "Make preferred" })}
              </button>
            )}
            {(onTransfer ||
              (channel === "WHATSAPP" &&
                account.status !== GQL.WhatsAppAccountStatus.Connected &&
                account.status !== GQL.WhatsAppAccountStatus.Revoked &&
                onReconnect)) && (
              <div className="affiliate-channel-row-actions">
                {channel === "WHATSAPP" &&
                  account.status !== GQL.WhatsAppAccountStatus.Connected &&
                  account.status !== GQL.WhatsAppAccountStatus.Revoked &&
                  onReconnect && (
                    <TkButton
                      variant="primary"
                      size="sm"
                      type="button"
                      onClick={() => onReconnect(account.id)}
                    >
                      {t("ecommerce.affiliateTeam.reconnectChannel", { defaultValue: "Reconnect" })}
                    </TkButton>
                  )}
                {onTransfer && (
                  <button
                    className="affiliate-channel-transfer-button"
                    type="button"
                    onClick={() => onTransfer(channel, account)}
                  >
                    {t("ecommerce.affiliateTeam.transferAccount")}
                  </button>
                )}
              </div>
            )}
            {ownerOptions && onOwnerChange && (
              <label className="affiliate-channel-owner-field">
                <span>{t("ecommerce.affiliateTeam.assignDeveloper")}</span>
                <Select
                  value={account.businessDeveloperId ?? UNASSIGNED_ID}
                  onChange={(value) => onOwnerChange(channel, account.id, value)}
                  options={ownerOptions}
                  ariaLabel={t("ecommerce.affiliateTeam.assignDeveloper")}
                  searchable
                  searchPlaceholder={t("ecommerce.affiliateTeam.ownerSearchPlaceholder")}
                />
              </label>
            )}
          </div>
        );
      })}
    </>
  );
}

export function ChannelWorkspaceCard({
  channel,
  accounts,
  onTransfer,
  canConnect,
  connecting,
  onConnect,
  onReconnect,
  preferredAccountId,
  onSetPreferred,
  preferredBusy,
  t,
}: {
  channel: "WHATSAPP" | "EMAIL";
  accounts: ChannelAccount[];
  onTransfer: (channel: "WHATSAPP" | "EMAIL", account: ChannelAccount) => void;
  canConnect: boolean;
  connecting: boolean;
  onConnect: () => void;
  onReconnect?: (accountId: string) => void;
  preferredAccountId?: string | null;
  onSetPreferred?: (channel: "WHATSAPP" | "EMAIL", accountId: string) => void;
  preferredBusy?: boolean;
  t: ReturnType<typeof useTranslation>["t"];
}) {
  const label = channel === "WHATSAPP" ? "WhatsApp" : "Outlook";
  const healthyCount = accounts.filter(
    (account) => account.status.toLowerCase() === "connected",
  ).length;
  return (
    <section
      className={`affiliate-bd-channel-card is-${channel.toLowerCase()} ${connecting ? "is-expanded" : ""}`}
    >
      <header className="affiliate-bd-channel-card-head">
        <div className="affiliate-bd-channel-brand">
          <span aria-hidden="true">{channel === "WHATSAPP" ? "W" : "O"}</span>
          <div>
            <strong>{label}</strong>
            <small>
              {channel === "WHATSAPP"
                ? t("ecommerce.affiliateTeam.whatsappAccounts")
                : t("ecommerce.affiliateTeam.emailAccounts")}
            </small>
          </div>
        </div>
        <div className="affiliate-bd-channel-card-actions">
          <span
            className={`affiliate-bd-channel-signal ${healthyCount === accounts.length && accounts.length > 0 ? "is-healthy" : ""}`}
          >
            <i aria-hidden="true" />
            {healthyCount}/{accounts.length}
          </span>
          {canConnect && (
            <TkButton
              variant="secondary"
              size="sm"
              className={`affiliate-channel-connect-button ${connecting ? "is-expanded" : ""}`}
              type="button"
              onClick={onConnect}
              aria-expanded={connecting}
            >
              {connecting ? t("common.close") : t("ecommerce.affiliateTeam.connectChannel")}
            </TkButton>
          )}
        </div>
      </header>
      <div className="affiliate-bd-channel-card-body">
        {accounts.length > 0 ? (
          <ChannelAccountRows
            channel={channel}
            accounts={accounts}
            onTransfer={onTransfer}
            onReconnect={onReconnect}
            preferredAccountId={preferredAccountId}
            onSetPreferred={onSetPreferred}
            preferredBusy={preferredBusy}
            t={t}
          />
        ) : (
          <div className="affiliate-bd-channel-card-empty">
            {t("ecommerce.affiliateTeam.noChannels")}
          </div>
        )}
      </div>
    </section>
  );
}
