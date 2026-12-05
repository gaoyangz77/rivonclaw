import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  TkBadge,
  TkButton,
  TkCluster,
  TkItemListRow,
} from "../../../components/design-system/index.js";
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
  const hasActions =
    (peer.status === "APPROVED" && permissions.canAssign) ||
    (permissions.canDecide && peer.status !== "APPROVED") ||
    (permissions.canDecide && peer.status !== "REJECTED");

  async function decide(action: "approve" | "reject") {
    setBusy(true);
    try {
      await (action === "approve"
        ? controller.approvePeer(peer.id)
        : controller.rejectPeer(peer.id));
    } finally {
      setBusy(false);
    }
  }

  const meta = [
    accountName,
    t(`backendChannels.contacts.source.${peer.source}`),
    t("backendChannels.contacts.requestedAt", {
      time: formatShortDateTime(peer.requestedAt, i18n.language),
    }),
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <TkItemListRow
      data-testid={`peer-${peer.id}`}
      title={
        <TkCluster gap="sm">
          <NameEditor
            name={name}
            initial={peer.displayName ?? ""}
            label={t("backendChannels.edit.contactName")}
            canRename={permissions.canRename}
            onSave={(next) => controller.renamePeer(peer.id, next)}
          />
          <TkBadge tone={peerTone(peer.status)}>
            {t(`backendChannels.contacts.status.${peer.status}`)}
          </TkBadge>
        </TkCluster>
      }
      description={
        <>
          <div>{meta}</div>
          {pending && (
            <div>
              {peer.requestPreview
                ? t("backendChannels.contacts.message", { text: peer.requestPreview })
                : t("backendChannels.contacts.noPreview")}
            </div>
          )}
          {peer.status === "APPROVED" && !permissions.canAssign && (
            <div data-testid={`assignee-text-${peer.id}`}>{assigneeText(peer, t)}</div>
          )}
        </>
      }
      action={
        hasActions ? (
          <TkCluster gap="sm" justify="end">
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
            {permissions.canDecide && peer.status !== "APPROVED" && (
              <TkButton
                size="sm"
                variant="primary"
                loading={busy}
                onClick={() => void decide("approve")}
              >
                {t("backendChannels.contacts.approve")}
              </TkButton>
            )}
            {permissions.canDecide && peer.status !== "REJECTED" && (
              <TkButton
                size="sm"
                variant="secondary"
                disabled={busy}
                onClick={() => void decide("reject")}
              >
                {pending
                  ? t("backendChannels.contacts.reject")
                  : t("backendChannels.contacts.block")}
              </TkButton>
            )}
          </TkCluster>
        ) : undefined
      }
    />
  );
}

function assigneeText(
  peer: PeerView,
  t: (key: string, options?: Record<string, unknown>) => string,
): string {
  if (!peer.assignedUserId) return t("backendChannels.assign.unassigned");
  return t("backendChannels.assign.assignedTo", { name: peer.assigneeName ?? peer.assignedUserId });
}
