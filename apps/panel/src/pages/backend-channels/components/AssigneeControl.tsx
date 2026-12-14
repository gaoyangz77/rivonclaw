import { useState } from "react";
import { useTranslation } from "react-i18next";
import { observer } from "mobx-react-lite";
import { TkChoiceSelect, TkConfirmDialog } from "../../../components/design-system/index.js";
import {
  useBackendChannelsController,
  useBackendChannelsStore,
} from "../BackendChannelsProvider.js";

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
    ...(store.viewer
      ? [{ id: store.viewer.userId, label: t("backendChannels.assign.mainAccount") }]
      : []),
    ...store.assignees.map((member) => ({ id: member.id, label: member.name || member.email })),
  ];
  const labelOf = (userId: string) =>
    options.find((option) => option.id === userId)?.label ?? userId;
  const current = peer.assignedUserId ?? UNASSIGNED;

  const assigneeLabel = pending && pending !== UNASSIGNED ? labelOf(pending) : "";
  const messageKey =
    pending === UNASSIGNED
      ? "backendChannels.assign.confirm.messageClear"
      : peer.platform === "WECHAT"
        ? "backendChannels.assign.confirm.messageAssignWechat"
        : "backendChannels.assign.confirm.messageAssign";

  /**
   * What the AI may do for this contact: an unassigned one only reads non-personal shop data, an
   * assigned one gets its person's permissions (`runIdentityOf`, ADR-168 §7). On WeChat the
   * bot-manager note follows.
   */
  function assignmentHint(): string {
    if (current === UNASSIGNED) return t("backendChannels.assign.unassignedHint");
    const permissions =
      current === store.viewer?.userId
        ? t("backendChannels.assign.assignedToMeHint")
        : t("backendChannels.assign.assignedHint", {
            name:
              options.find((option) => option.id === current)?.label ??
              peer.assigneeName ??
              current,
          });
    return peer.platform === "WECHAT"
      ? t("backendChannels.assign.hintWithWechat", {
          permissions,
          wechat: t("backendChannels.assign.wechatHint"),
        })
      : permissions;
  }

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
      <TkChoiceSelect
        width="md"
        label={t("backendChannels.assign.label")}
        hint={assignmentHint()}
        value={current}
        disabled={busy}
        searchable
        searchPlaceholder={t("backendChannels.assign.searchPlaceholder")}
        options={[
          { value: UNASSIGNED, label: t("backendChannels.assign.unassigned") },
          ...options.map((option) => ({ value: option.id, label: option.label })),
          ...(current !== UNASSIGNED && !options.some((option) => option.id === current)
            ? [{ value: current, label: peer.assigneeName ?? current }]
            : []),
        ]}
        onChange={(value) => {
          if (value !== current) setPending(value);
        }}
      />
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
