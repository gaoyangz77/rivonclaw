import { useTranslation } from "react-i18next";
import { observer } from "mobx-react-lite";
import { TkSection, TkText } from "../../../components/design-system/index.js";
import { useBackendChannelsStore } from "../BackendChannelsProvider.js";
import { PeerRow } from "./PeerRow.js";

/**
 * A member's own contacts: the ones assigned to them, with the account each one writes to. Contacts
 * under an account the member manages are already listed on that account's card, so they are left out.
 */
export const AssignedPeersSection = observer(function AssignedPeersSection() {
  const { t } = useTranslation();
  const store = useBackendChannelsStore();

  const shownAccountIds = new Set(store.groups.flatMap((group) => group.accounts.map((account) => account.id)));
  const peers = store.assignedPeers
    .filter((peer) => !shownAccountIds.has(peer.channelAccountId))
    .map((peer) => ({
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
      accountName: peer.channelAccountName || t(`backendChannels.platform.${peer.platform}.name`),
    }));

  return (
    <TkSection
      className="backend-channels-contacts"
      aria-label={t("backendChannels.assign.mine")}
      data-testid="assigned-to-me"
      title={t("backendChannels.assign.mine")}
    >
      {peers.length === 0 ? (
        <TkText as="p" tone="secondary">
          {t("backendChannels.assign.mineEmpty")}
        </TkText>
      ) : (
        <ul>
          {peers.map(({ accountName, ...peer }) => (
            <PeerRow
              key={peer.id}
              peer={peer}
              accountName={accountName}
              permissions={{ canDecide: false, canRename: false, canAssign: false }}
            />
          ))}
        </ul>
      )}
    </TkSection>
  );
});
