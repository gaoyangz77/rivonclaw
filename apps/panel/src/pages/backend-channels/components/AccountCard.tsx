import { useTranslation } from "react-i18next";
import { observer } from "mobx-react-lite";
import { TkBadge, TkButton, TkPanel } from "../../../components/design-system/index.js";
import { formatShortDateTime } from "../../../lib/format-datetime.js";
import { connectionTone } from "../backend-channels-format.js";
import { useBackendChannelsStore } from "../BackendChannelsProvider.js";
import { PeerRow } from "./PeerRow.js";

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
  const account = store.accountById(accountId);
  if (!account) return null;

  const name = account.displayName || t("backendChannels.account.fallbackName", { id: account.platformAccountId });
  const toView = (peer: (typeof account.peers)[number]) => ({
    id: peer.id,
    peerId: peer.peerId,
    displayName: peer.displayName,
    status: peer.status,
    source: peer.source,
    requestPreview: peer.requestPreview,
    requestedAt: peer.requestedAt,
  });
  const pending = account.pendingPeers.map(toView);
  const decided = account.decidedPeers.map(toView);

  return (
    <TkPanel variant="subtle" className="backend-channels-account" data-testid={`account-${account.id}`}>
      <div className="backend-channels-account-head">
        <div className="backend-channels-account-copy">
          <strong>{name}</strong>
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
              <PeerRow key={peer.id} peer={peer} />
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
              <PeerRow key={peer.id} peer={peer} />
            ))}
          </ul>
        )}
      </section>
    </TkPanel>
  );
});
