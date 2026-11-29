import { useState } from "react";
import { useTranslation } from "react-i18next";
import { TkBadge, TkButton } from "../../../components/design-system/index.js";
import { formatShortDateTime } from "../../../lib/format-datetime.js";
import { peerTone } from "../backend-channels-format.js";
import { useBackendChannelsController } from "../BackendChannelsProvider.js";

/** The primitives one contact row shows; the row never holds the store node. */
export interface PeerView {
  id: string;
  peerId: string;
  displayName: string | null;
  status: string;
  source: string;
  requestPreview: string | null;
  requestedAt: string;
}

/** One contact with the decision buttons that fit its status. */
export function PeerRow({ peer }: { peer: PeerView }) {
  const { t, i18n } = useTranslation();
  const controller = useBackendChannelsController();
  const [busy, setBusy] = useState(false);
  const pending = peer.status === "PENDING";

  async function decide(action: "approve" | "reject") {
    setBusy(true);
    try {
      await (action === "approve" ? controller.approvePeer(peer.id) : controller.rejectPeer(peer.id));
    } finally {
      setBusy(false);
    }
  }

  return (
    <li className="backend-channels-peer" data-testid={`peer-${peer.id}`}>
      <div className="backend-channels-peer-copy">
        <strong>{peer.displayName || peer.peerId}</strong>
        <span className="backend-channels-meta">
          {t(`backendChannels.contacts.source.${peer.source}`)}
          {" · "}
          {t("backendChannels.contacts.requestedAt", { time: formatShortDateTime(peer.requestedAt, i18n.language) })}
        </span>
        {pending && (
          <span className="backend-channels-preview">
            {peer.requestPreview
              ? t("backendChannels.contacts.message", { text: peer.requestPreview })
              : t("backendChannels.contacts.noPreview")}
          </span>
        )}
      </div>
      <div className="backend-channels-peer-actions">
        <TkBadge tone={peerTone(peer.status)}>{t(`backendChannels.contacts.status.${peer.status}`)}</TkBadge>
        {peer.status !== "APPROVED" && (
          <TkButton size="sm" variant="primary" loading={busy} onClick={() => void decide("approve")}>
            {t("backendChannels.contacts.approve")}
          </TkButton>
        )}
        {peer.status !== "REJECTED" && (
          <TkButton size="sm" variant="secondary" disabled={busy} onClick={() => void decide("reject")}>
            {pending ? t("backendChannels.contacts.reject") : t("backendChannels.contacts.block")}
          </TkButton>
        )}
      </div>
    </li>
  );
}
