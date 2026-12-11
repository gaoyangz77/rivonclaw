import { useTranslation } from "react-i18next";
import { observer } from "mobx-react-lite";
import {
  TkBadge,
  TkButton,
  TkCluster,
  TkEmptyState,
  TkFormStack,
  TkItemList,
  TkItemListRow,
  TkKeyValueList,
  TkSection,
  TkText,
  type TkKeyValueItem,
} from "../../../components/design-system/index.js";
import { formatShortDateTime } from "../../../lib/format-datetime.js";
import { connectionTone, feishuConsoleUrl } from "../backend-channels-format.js";
import {
  useBackendChannelsController,
  useBackendChannelsStore,
} from "../BackendChannelsProvider.js";
import { FeishuSetupSection } from "./FeishuSetupSection.js";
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

  const name =
    account.displayName ||
    account.feishuSetup?.appName ||
    t("backendChannels.account.fallbackName", { id: account.platformAccountId });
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

  const facts: TkKeyValueItem[] = [];
  if (account.platform === "FEISHU") {
    facts.push({
      id: "feishuApp",
      label: t("backendChannels.account.facts.feishuApp"),
      value: (
        <a
          href={feishuConsoleUrl(account.feishuDomain, account.platformAccountId)}
          target="_blank"
          rel="noopener noreferrer"
          data-testid={`console-${account.id}`}
        >
          {t("backendChannels.account.manageInConsole")}
        </a>
      ),
    });
  }
  facts.push(
    {
      id: "lastInbound",
      label: t("backendChannels.account.facts.lastInbound"),
      value: account.lastInboundAt
        ? formatShortDateTime(account.lastInboundAt, i18n.language)
        : t("backendChannels.account.noInbound"),
    },
  );
  if (account.pausedUntil) {
    facts.push({
      id: "pausedUntil",
      label: t("backendChannels.account.facts.pausedUntil"),
      value: formatShortDateTime(account.pausedUntil, i18n.language),
    });
  }
  if (account.managerName) {
    facts.push({
      id: "manager",
      label: t("backendChannels.account.facts.manager"),
      value: <span data-testid={`manager-${account.id}`}>{account.managerName}</span>,
    });
  }
  if (account.statusMessage) {
    facts.push({
      id: "status",
      label: t("backendChannels.account.facts.status"),
      value: account.statusMessage,
    });
  }

  return (
    <TkFormStack gap="md" data-testid={`account-${account.id}`}>
      <TkItemList>
        <TkItemListRow
          title={
            <TkCluster gap="sm">
              <NameEditor
                name={name}
                initial={account.displayName ?? ""}
                label={t("backendChannels.edit.accountName")}
                canRename={permissions.canRename}
                onSave={(next) => controller.renameAccount(account.id, next)}
              />
              <TkBadge tone={connectionTone(account.status)} dot>
                {t(`backendChannels.status.${account.status}`)}
              </TkBadge>
            </TkCluster>
          }
          action={
            <TkButton
              size="sm"
              variant="ghost"
              onClick={() => onDisconnect({ id: account.id, name })}
            >
              {t("backendChannels.account.disconnect")}
            </TkButton>
          }
        />
      </TkItemList>

      <TkKeyValueList items={facts} labelWidth="sm" />

      {account.platform === "FEISHU" && <FeishuSetupSection accountId={account.id} />}

      {account.contactPolicy === "OPEN" && (
        <TkText as="p" tone="secondary" data-testid={`open-policy-${account.id}`}>
          {t("backendChannels.contacts.openPolicy")}
        </TkText>
      )}

      {pending.length > 0 && (
        <TkSection
          aria-label={t("backendChannels.contacts.pending")}
          title={t("backendChannels.contacts.pending")}
          description={
            account.contactPolicy === "APPROVAL"
              ? t("backendChannels.contacts.pendingHint")
              : undefined
          }
        >
          <TkItemList divided>
            {pending.map((peer) => (
              <PeerRow key={peer.id} peer={peer} permissions={permissions} />
            ))}
          </TkItemList>
        </TkSection>
      )}

      <TkSection
        aria-label={t("backendChannels.contacts.approvedTitle")}
        title={t("backendChannels.contacts.approvedTitle")}
      >
        {decided.length === 0 ? (
          <TkEmptyState title={t("backendChannels.contacts.empty")} />
        ) : (
          <TkItemList divided>
            {decided.map((peer) => (
              <PeerRow key={peer.id} peer={peer} permissions={permissions} />
            ))}
          </TkItemList>
        )}
      </TkSection>
    </TkFormStack>
  );
});
