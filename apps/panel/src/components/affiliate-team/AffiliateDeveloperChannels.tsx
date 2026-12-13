import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { GQL } from "@rivonclaw/core";
import {
  TkBadge,
  TkButton,
  TkChoiceSelect,
  TkCluster,
  TkPanel,
  TkPanelBody,
  TkPanelHeader,
  TkTableFrame,
  TkText,
  type TkBadgeTone,
  TkVisuallyHidden,
} from "../design-system/index.js";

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

export type ChannelKind = "WHATSAPP" | "EMAIL";

type Translate = ReturnType<typeof useTranslation>["t"];

const channelLabel = (channel: ChannelKind) => (channel === "WHATSAPP" ? "WhatsApp" : "Outlook");

/** A count of accounts, with the number of unhealthy ones beside it when there are any. */
export function ChannelCount({ total, unhealthy }: { total: number; unhealthy: number }) {
  return (
    <TkCluster gap="sm" justify="end">
      <span>{total}</span>
      {unhealthy > 0 && <TkBadge tone="warning">{unhealthy}</TkBadge>}
    </TkCluster>
  );
}

function statusTone(status: string): TkBadgeTone {
  switch (status.toUpperCase()) {
    case GQL.WhatsAppAccountStatus.Connected:
      return "success";
    case GQL.WhatsAppAccountStatus.Error:
      return "danger";
    default:
      return "neutral";
  }
}

function statusLabel(channel: ChannelKind, status: string, t: Translate): string {
  return channel === "WHATSAPP"
    ? t(`ecommerce.affiliateWorkspace.whatsapp.status.${status}`, { defaultValue: status })
    : t(`ecommerce.affiliateWorkspace.email.status.${status.toLowerCase()}`, {
        defaultValue: status,
      });
}

/**
 * Outreach accounts as table rows: the account, its status, and what can be done with it. The BD
 * detail passes `onTransfer` (and the preferred-sender controls); the unassigned-accounts dialog
 * passes the owner picker instead and shows the channel column, since both channels share a table.
 */
export function ChannelAccountsTable({
  entries,
  showChannel = false,
  ownerOptions,
  onOwnerChange,
  onTransfer,
  onReconnect,
  preferredAccountIds,
  onSetPreferred,
  preferredBusy,
  t,
}: {
  entries: Array<{ channel: ChannelKind; account: ChannelAccount }>;
  /** A column naming the channel, for a table that mixes WhatsApp and Outlook accounts. */
  showChannel?: boolean;
  ownerOptions?: Array<{ value: string; label: string }>;
  onOwnerChange?: (channel: ChannelKind, accountId: string, ownerId: string) => void;
  onTransfer?: (channel: ChannelKind, account: ChannelAccount) => void;
  onReconnect?: (accountId: string) => void;
  /** The preferred account of each channel, by channel. */
  preferredAccountIds?: Partial<Record<ChannelKind, string | null>>;
  onSetPreferred?: (channel: ChannelKind, accountId: string) => void;
  preferredBusy?: boolean;
  t: Translate;
}) {
  const owners = Boolean(ownerOptions && onOwnerChange);
  const hasActions = Boolean(onTransfer || onReconnect);
  return (
    <TkTableFrame variant="embedded">
      <table>
        <thead>
          <tr>
            {showChannel && (
              <th className="tk-v1-table-cell-shrink">{t("ecommerce.affiliateTeam.channels")}</th>
            )}
            <th>{t("ecommerce.affiliateTeam.accountColumn")}</th>
            <th className="tk-v1-table-cell-shrink">{t("ecommerce.affiliateTeam.statusColumn")}</th>
            {onSetPreferred && (
              <th className="tk-v1-table-cell-shrink">
                {t("ecommerce.affiliateTeam.preferredAccount", { defaultValue: "Preferred" })}
              </th>
            )}
            {owners && <th>{t("ecommerce.affiliateTeam.assignDeveloper")}</th>}
            {hasActions && (
              <th className="tk-v1-table-cell-end">
                <TkVisuallyHidden>
                  {t("common.actions", { defaultValue: "Actions" })}
                </TkVisuallyHidden>
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {entries.map(({ channel, account }) => {
            const address = account.phoneNumber || account.emailAddress;
            const preferred = preferredAccountIds?.[channel] === account.id;
            const canReconnect =
              channel === "WHATSAPP" &&
              account.status !== GQL.WhatsAppAccountStatus.Connected &&
              account.status !== GQL.WhatsAppAccountStatus.Revoked &&
              onReconnect;
            return (
              <tr key={`${channel}-${account.id}`}>
                {showChannel && (
                  <td className="tk-v1-table-cell-shrink">{channelLabel(channel)}</td>
                )}
                <td>
                  <strong>
                    {account.displayName || address || t("ecommerce.affiliateTeam.unnamedAccount")}
                  </strong>
                  {address && account.displayName && (
                    <>
                      <br />
                      <TkText tone="muted" size="supporting">
                        {address}
                      </TkText>
                    </>
                  )}
                  {account.lastError && (
                    <>
                      <br />
                      <TkText tone="muted" size="supporting">
                        {account.lastError}
                      </TkText>
                    </>
                  )}
                </td>
                <td className="tk-v1-table-cell-shrink">
                  <TkBadge tone={statusTone(account.status)}>
                    {statusLabel(channel, account.status, t)}
                  </TkBadge>
                </td>
                {onSetPreferred && (
                  <td className="tk-v1-table-cell-shrink">
                    <TkButton
                      size="sm"
                      variant={preferred ? "primary" : "secondary"}
                      type="button"
                      onClick={() => onSetPreferred(channel, account.id)}
                      disabled={preferredBusy || preferred}
                      aria-pressed={preferred}
                    >
                      {preferred
                        ? t("ecommerce.affiliateTeam.preferredAccount", {
                            defaultValue: "Preferred",
                          })
                        : t("ecommerce.affiliateTeam.makePreferred", {
                            defaultValue: "Make preferred",
                          })}
                    </TkButton>
                  </td>
                )}
                {owners && ownerOptions && onOwnerChange && (
                  <td>
                    <TkChoiceSelect
                      label={t("ecommerce.affiliateTeam.assignDeveloper")}
                      hideLabel
                      width="md"
                      value={account.businessDeveloperId ?? UNASSIGNED_ID}
                      onChange={(value) => onOwnerChange(channel, account.id, value)}
                      options={ownerOptions}
                      searchable
                      searchPlaceholder={t("ecommerce.affiliateTeam.ownerSearchPlaceholder")}
                    />
                  </td>
                )}
                {hasActions && (
                  <td className="tk-v1-table-cell-end">
                    <TkCluster gap="sm" justify="end">
                      {canReconnect && (
                        <TkButton
                          variant="primary"
                          size="sm"
                          type="button"
                          onClick={() => onReconnect(account.id)}
                        >
                          {t("ecommerce.affiliateTeam.reconnectChannel", {
                            defaultValue: "Reconnect",
                          })}
                        </TkButton>
                      )}
                      {onTransfer && (
                        <TkButton
                          variant="secondary"
                          size="sm"
                          type="button"
                          onClick={() => onTransfer(channel, account)}
                        >
                          {t("ecommerce.affiliateTeam.transferAccount")}
                        </TkButton>
                      )}
                    </TkCluster>
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </TkTableFrame>
  );
}

/**
 * One channel of a BD (WhatsApp or Outlook) as a panel: the channel's name and health, its connect
 * action in the header, and its accounts as a table.
 */
export function ChannelAccountsPanel({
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
  channel: ChannelKind;
  accounts: ChannelAccount[];
  onTransfer: (channel: ChannelKind, account: ChannelAccount) => void;
  canConnect: boolean;
  connecting: boolean;
  onConnect: () => void;
  onReconnect?: (accountId: string) => void;
  preferredAccountId?: string | null;
  onSetPreferred?: (channel: ChannelKind, accountId: string) => void;
  preferredBusy?: boolean;
  t: Translate;
}) {
  const healthyCount = accounts.filter(
    (account) => account.status.toLowerCase() === "connected",
  ).length;
  const healthy = healthyCount === accounts.length && accounts.length > 0;
  let body: ReactNode;
  if (accounts.length > 0) {
    body = (
      <ChannelAccountsTable
        entries={accounts.map((account) => ({ channel, account }))}
        onTransfer={onTransfer}
        onReconnect={onReconnect}
        preferredAccountIds={{ [channel]: preferredAccountId ?? null }}
        onSetPreferred={onSetPreferred}
        preferredBusy={preferredBusy}
        t={t}
      />
    );
  } else {
    body = <TkPanelBody>{t("ecommerce.affiliateTeam.noChannels")}</TkPanelBody>;
  }
  return (
    <TkPanel padding="none" clip>
      <TkPanelHeader
        headingLevel={4}
        title={channelLabel(channel)}
        description={
          channel === "WHATSAPP"
            ? t("ecommerce.affiliateTeam.whatsappAccounts")
            : t("ecommerce.affiliateTeam.emailAccounts")
        }
        actions={
          <>
            <TkBadge dot tone={healthy ? "success" : "neutral"}>
              {healthyCount}/{accounts.length}
            </TkBadge>
            {canConnect && (
              <TkButton
                variant="secondary"
                type="button"
                onClick={onConnect}
                aria-expanded={connecting}
              >
                {connecting ? t("common.close") : t("ecommerce.affiliateTeam.connectChannel")}
              </TkButton>
            )}
          </>
        }
      />
      {body}
    </TkPanel>
  );
}
