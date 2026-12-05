import { useTranslation } from "react-i18next";
import { observer } from "mobx-react-lite";
import { TkBadge, TkButton, TkPanel, TkSection, TkText } from "../../../components/design-system/index.js";
import { formatShortDateTime } from "../../../lib/format-datetime.js";
import { connectionTone } from "../backend-channels-format.js";
import { useBackendChannelsController, useBackendChannelsStore } from "../BackendChannelsProvider.js";
import { NameEditor } from "./NameEditor.js";
import { PeerRow, type PeerPermissions } from "./PeerRow.js";

/** One connected Feishu app or WeChat bot: live status, pending contacts first, then the decided ones. */
export const AccountCard = observer(function AccountCard({
  accountId,
  onDisconnect,
}: {
  accountId: string;
  onDisconnect: (target: { id: string; name: string }) => void;
}) {
  const { t, i18n } = useTranslation();
  const store = useBackendChannelsStore();
  const controller = useBackendChannelsController();
  const account = store.accountById(accountId);
  if (!account) return null;

  const name = account.displayName || t("backendChannels.account.fallbackName", { id: account.platformAccountId });
  const permissions: PeerPermissions = {
    canDecide: true,
    canRename: store.canManageAccount(account.id),
    canAssign: store.isOwner,
  };
  const toView = (peer: (typeof account.peers)[number]) => ({
    id: peer.id,
    platform: peer.platform,
    peerId: peer.peerId,
    displayName: peer.displayName,
    status: peer.status,
    source: peer.source,
    requestPreview: peer.requestPreview,
    requestedAt: peer.requestedAt,
    assignedUserId: peer.assignedUserId,
    assigneeName: peer.assigneeName,
    assignedExplicitly: peer.assignedExplicitly,
  });
  const pending = account.pendingPeers.map(toView);
  const decided = account.decidedPeers.map(toView);

  return (
    <TkPanel variant="subtle" className="backend-channels-account" data-testid={`account-${account.id}`}>
      <div className="backend-channels-account-head">
        <div className="backend-channels-account-copy">
          <NameEditor
            name={name}
            initial={account.displayName ?? ""}
            label={t("backendChannels.edit.accountName")}
            canRename={permissions.canRename}
            onSave={(next) => controller.renameAccount(account.id, next)}
          />
          <span className="backend-channels-meta">
            {account.lastInboundAt
              ? t("backendChannels.account.lastInbound", { time: formatShortDateTime(account.lastInboundAt, i18n.language) })
              : t("backendChannels.account.noInbound")}
            {account.pausedUntil && (
              <>
                {" · "}
                {t("backendChannels.account.pausedUntil", { time: formatShortDateTime(account.pausedUntil, i18n.language) })}
              </>
            )}
          </span>
          {account.managerName && (
            <span className="backend-channels-meta" data-testid={`manager-${account.id}`}>
              {t("backendChannels.assign.manager", { name: account.managerName })}
            </span>
          )}
          {account.statusMessage && <span className="backend-channels-meta">{account.statusMessage}</span>}
        </div>
        <div className="backend-channels-account-actions">
          <TkBadge tone={connectionTone(account.status)} dot>
            {t(`backendChannels.status.${account.status}`)}
          </TkBadge>
          <TkButton size="sm" variant="ghost" onClick={() => onDisconnect({ id: account.id, name })}>
            {t("backendChannels.account.disconnect")}
          </TkButton>
        </div>
      </div>

      {account.contactPolicy === "OPEN" && (
        <TkText as="p" tone="secondary" data-testid={`open-policy-${account.id}`}>
          {t("backendChannels.contacts.openPolicy")}
        </TkText>
      )}

      {pending.length > 0 && (
        <TkSection
          className="backend-channels-contacts"
          aria-label={t("backendChannels.contacts.pending")}
          title={t("backendChannels.contacts.pending")}
          description={
            account.contactPolicy === "APPROVAL" ? t("backendChannels.contacts.pendingHint") : undefined
          }
        >
          <ul>
            {pending.map((peer) => (
              <PeerRow key={peer.id} peer={peer} permissions={permissions} />
            ))}
          </ul>
        </TkSection>
      )}

      <TkSection
        className="backend-channels-contacts"
        aria-label={t("backendChannels.contacts.approvedTitle")}
        title={t("backendChannels.contacts.approvedTitle")}
      >
        {decided.length === 0 ? (
          <TkText as="p" tone="secondary">
            {t("backendChannels.contacts.empty")}
          </TkText>
        ) : (
          <ul>
            {decided.map((peer) => (
              <PeerRow key={peer.id} peer={peer} permissions={permissions} />
            ))}
          </ul>
        )}
      </TkSection>
    </TkPanel>
  );
});
