import { useTranslation } from "react-i18next";
import { observer } from "mobx-react-lite";
import { TkBadge, TkButton, TkPanel } from "../../../components/design-system/index.js";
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
        <p className="backend-channels-note" data-testid={`open-policy-${account.id}`}>
          {t("backendChannels.contacts.openPolicy")}
        </p>
      )}

      {pending.length > 0 && (
        <section className="backend-channels-contacts" aria-label={t("backendChannels.contacts.pending")}>
          <h4>{t("backendChannels.contacts.pending")}</h4>
          {account.contactPolicy === "APPROVAL" && (
            <p className="backend-channels-note">{t("backendChannels.contacts.pendingHint")}</p>
          )}
          <ul>
            {pending.map((peer) => (
              <PeerRow key={peer.id} peer={peer} permissions={permissions} />
            ))}
          </ul>
        </section>
      )}

      <section className="backend-channels-contacts" aria-label={t("backendChannels.contacts.approvedTitle")}>
        <h4>{t("backendChannels.contacts.approvedTitle")}</h4>
        {decided.length === 0 ? (
          <p className="backend-channels-note">{t("backendChannels.contacts.empty")}</p>
        ) : (
          <ul>
            {decided.map((peer) => (
              <PeerRow key={peer.id} peer={peer} permissions={permissions} />
            ))}
          </ul>
        )}
      </section>
    </TkPanel>
  );
});
