import { useState } from "react";
import { useTranslation } from "react-i18next";
import { TkBadge, TkButton } from "../../../components/design-system/index.js";
import { formatShortDateTime } from "../../../lib/format-datetime.js";
import { peerTone } from "../backend-channels-format.js";
import { useBackendChannelsController } from "../BackendChannelsProvider.js";
import { AssigneeControl } from "./AssigneeControl.js";
import { NameEditor } from "./NameEditor.js";

/** The primitives one contact row shows; the row never holds the store node. */
export interface PeerView {
  id: string;
  platform: "FEISHU" | "WECHAT";
  peerId: string;
  displayName: string | null;
  status: string;
  source: string;
  requestPreview: string | null;
  requestedAt: string;
  assignedUserId: string | null;
  assigneeName: string | null;
  assignedExplicitly: boolean;
}

/** What this viewer may do with the row. */
export interface PeerPermissions {
  /** Approve, reject or block: the account's manager and the owner. */
  canDecide: boolean;
  canRename: boolean;
  /** Choose who the contact belongs to: the owner. */
  canAssign: boolean;
}

/** One contact with its name, who it belongs to, and the decision buttons that fit its status. */
export function PeerRow({
  peer,
  permissions,
  accountName,
}: {
  peer: PeerView;
  permissions: PeerPermissions;
  /** Set where the row is shown away from its account (a member's list). */
  accountName?: string;
}) {
  const { t, i18n } = useTranslation();
  const controller = useBackendChannelsController();
  const [busy, setBusy] = useState(false);
  const pending = peer.status === "PENDING";
  const name = peer.displayName || peer.peerId;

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
        <NameEditor
          name={name}
          initial={peer.displayName ?? ""}
          label={t("backendChannels.edit.contactName")}
          canRename={permissions.canRename}
          onSave={(next) => controller.renamePeer(peer.id, next)}
        />
        <span className="backend-channels-meta">
          {accountName && (
            <>
              {accountName}
              {" · "}
            </>
          )}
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
        {peer.status === "APPROVED" && !permissions.canAssign && (
          <span className="backend-channels-meta" data-testid={`assignee-text-${peer.id}`}>
            {assigneeText(peer, t)}
          </span>
        )}
      </div>
      <div className="backend-channels-peer-actions">
        {peer.status === "APPROVED" && permissions.canAssign && (
          <AssigneeControl
            peer={{
              id: peer.id,
              contactName: name,
              platform: peer.platform,
              assignedUserId: peer.assignedUserId,
              assigneeName: peer.assigneeName,
            }}
          />
        )}
        <TkBadge tone={peerTone(peer.status)}>{t(`backendChannels.contacts.status.${peer.status}`)}</TkBadge>
        {permissions.canDecide && peer.status !== "APPROVED" && (
          <TkButton size="sm" variant="primary" loading={busy} onClick={() => void decide("approve")}>
            {t("backendChannels.contacts.approve")}
          </TkButton>
        )}
        {permissions.canDecide && peer.status !== "REJECTED" && (
          <TkButton size="sm" variant="secondary" disabled={busy} onClick={() => void decide("reject")}>
            {pending ? t("backendChannels.contacts.reject") : t("backendChannels.contacts.block")}
          </TkButton>
        )}
      </div>
    </li>
  );
}

function assigneeText(peer: PeerView, t: (key: string, options?: Record<string, unknown>) => string): string {
  if (!peer.assignedUserId) return t("backendChannels.assign.unassigned");
  const name = peer.assigneeName ?? peer.assignedUserId;
  return peer.assignedExplicitly
    ? t("backendChannels.assign.assignedTo", { name })
    : t("backendChannels.assign.assignedByDefault", { name });
}
