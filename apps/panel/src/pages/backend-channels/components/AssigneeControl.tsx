import { useState } from "react";
import { useTranslation } from "react-i18next";
import { observer } from "mobx-react-lite";
import { TkConfirmDialog, TkSelect } from "../../../components/design-system/index.js";
import { useBackendChannelsController, useBackendChannelsStore } from "../BackendChannelsProvider.js";

const UNASSIGNED = "";

/** What the assignee select shows, as primitives: the row never holds the store node. */
export interface AssigneeView {
  id: string;
  contactName: string;
  platform: "FEISHU" | "WECHAT";
  assignedUserId: string | null;
  assigneeName: string | null;
}

/**
 * The owner's "who does this contact belong to" select. Picking someone opens a confirmation that
 * says a new chat starts (and, on WeChat, that the person also manages the bot); nothing changes
 * until it is confirmed.
 */
export const AssigneeControl = observer(function AssigneeControl({ peer }: { peer: AssigneeView }) {
  const { t } = useTranslation();
  const store = useBackendChannelsStore();
  const controller = useBackendChannelsController();
  // The pick waiting for confirmation: a user id (or UNASSIGNED), never a store node.
  const [pending, setPending] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const options = [
    ...(store.viewer ? [{ id: store.viewer.userId, label: t("backendChannels.assign.mainAccount") }] : []),
    ...store.assignees.map((member) => ({ id: member.id, label: member.name || member.email })),
  ];
  const labelOf = (userId: string) => options.find((option) => option.id === userId)?.label ?? userId;
  const current = peer.assignedUserId ?? UNASSIGNED;
  // WeChat has one contact per bot and the assignee manages the bot, so "nobody" is not offered there.
  const canLeaveUnassigned = peer.platform === "FEISHU" || current === UNASSIGNED;

  const assigneeLabel = pending && pending !== UNASSIGNED ? labelOf(pending) : "";
  const messageKey =
    pending === UNASSIGNED
      ? "backendChannels.assign.confirm.messageClear"
      : peer.platform === "WECHAT"
        ? "backendChannels.assign.confirm.messageAssignWechat"
        : "backendChannels.assign.confirm.messageAssign";

  async function confirm() {
    const target = pending;
    setPending(null);
    if (target === null) return;
    setBusy(true);
    try {
      await controller.assignPeer(peer.id, target === UNASSIGNED ? null : target);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <TkSelect
        className="backend-channels-assignee"
        label={t("backendChannels.assign.label")}
        hint={
          peer.platform === "WECHAT"
            ? t("backendChannels.assign.wechatHint")
            : current === UNASSIGNED
              ? t("backendChannels.assign.unassignedHint")
              : undefined
        }
        value={current}
        disabled={busy}
        data-testid={`assignee-${peer.id}`}
        onChange={(event) => {
          if (event.target.value !== current) setPending(event.target.value);
        }}
      >
        {canLeaveUnassigned && <option value={UNASSIGNED}>{t("backendChannels.assign.unassigned")}</option>}
        {options.map((option) => (
          <option key={option.id} value={option.id}>
            {option.label}
          </option>
        ))}
        {current !== UNASSIGNED && !options.some((option) => option.id === current) && (
          <option value={current}>{peer.assigneeName ?? current}</option>
        )}
      </TkSelect>
      <TkConfirmDialog
        isOpen={pending !== null}
        title={t("backendChannels.assign.confirm.title")}
        message={t(messageKey, { contact: peer.contactName, name: assigneeLabel })}
        confirmLabel={t("backendChannels.assign.confirm.confirm")}
        cancelLabel={t("backendChannels.assign.confirm.cancel")}
        confirmVariant="primary"
        onCancel={() => setPending(null)}
        onConfirm={() => void confirm()}
      />
    </>
  );
});
